CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TYPE public.shipment_status AS ENUM ('Pending', 'Cleared', 'In Transit', 'Held by Customs', 'Seized by Law Enforcement', 'Delivered');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own role" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT _user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id AND role = _role
    )
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_email text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT lower(email) INTO caller_email FROM auth.users WHERE id = auth.uid();
  IF caller_email IS DISTINCT FROM 'admin@mi-express.com' THEN
    RAISE EXCEPTION 'This account is not eligible for initial administrator access' USING ERRCODE = '42501';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('mi-express'), hashtext('initial-admin'));
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Initial administrator access has already been claimed' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (auth.uid(), 'admin'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_first_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;

CREATE TABLE public.shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number text NOT NULL UNIQUE,
  sender_name text,
  receiver_name text,
  receiver_email text,
  origin text NOT NULL,
  current_location text NOT NULL,
  destination text NOT NULL,
  contents text NOT NULL,
  charge_amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (charge_amount >= 0),
  status public.shipment_status NOT NULL DEFAULT 'Pending',
  status_reason text,
  estimated_delivery date,
  additional_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT shipments_reason_required CHECK (
    status NOT IN ('Held by Customs'::public.shipment_status, 'Seized by Law Enforcement'::public.shipment_status)
    OR nullif(btrim(status_reason), '') IS NOT NULL
  )
);
GRANT SELECT ON public.shipments TO authenticated;
GRANT ALL ON public.shipments TO service_role;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators can read shipments" ON public.shipments
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE INDEX shipments_status_created_idx ON public.shipments (status, created_at DESC);
CREATE INDEX shipments_receiver_name_idx ON public.shipments (lower(receiver_name));

CREATE TABLE public.shipment_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  tracking_number text NOT NULL,
  location text NOT NULL,
  status public.shipment_status NOT NULL,
  remarks text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
GRANT SELECT ON public.shipment_history TO authenticated;
GRANT ALL ON public.shipment_history TO service_role;
ALTER TABLE public.shipment_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators can read shipment history" ON public.shipment_history
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE INDEX shipment_history_shipment_created_idx ON public.shipment_history (shipment_id, created_at DESC);
CREATE INDEX shipment_history_tracking_created_idx ON public.shipment_history (tracking_number, created_at DESC);

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
GRANT SELECT ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators can read contact messages" ON public.contact_messages
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE INDEX contact_messages_created_idx ON public.contact_messages (created_at DESC);

CREATE OR REPLACE FUNCTION public.set_shipment_tracking_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.tracking_number IS NULL OR btrim(NEW.tracking_number) = '' THEN
    LOOP
      NEW.tracking_number := 'MI-' || to_char(current_date, 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.shipments WHERE tracking_number = NEW.tracking_number);
    END LOOP;
  ELSE
    NEW.tracking_number := upper(btrim(NEW.tracking_number));
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER shipments_tracking_number_before_write
  BEFORE INSERT OR UPDATE OF tracking_number ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public.set_shipment_tracking_number();

CREATE OR REPLACE FUNCTION public.touch_shipment_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER shipments_updated_at_before_write
  BEFORE UPDATE ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public.touch_shipment_updated_at();

CREATE OR REPLACE FUNCTION public.track_shipment(_tracking_number text)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'trackingNumber', s.tracking_number,
    'senderName', s.sender_name,
    'receiverName', s.receiver_name,
    'contents', s.contents,
    'origin', s.origin,
    'currentLocation', s.current_location,
    'destination', s.destination,
    'chargeAmount', s.charge_amount,
    'status', s.status,
    'statusReason', s.status_reason,
    'estimatedDelivery', s.estimated_delivery,
    'createdAt', s.created_at,
    'updatedAt', s.updated_at,
    'history', COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'location', h.location,
            'status', h.status,
            'remarks', h.remarks,
            'createdAt', h.created_at
          ) ORDER BY h.created_at DESC
        )
        FROM public.shipment_history h
        WHERE h.shipment_id = s.id
      ),
      '[]'::jsonb
    )
  )
  FROM public.shipments s
  WHERE s.tracking_number = upper(btrim(_tracking_number))
  LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.track_shipment(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_shipment(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.submit_contact_message(_full_name text, _email text, _subject text, _message text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF length(btrim(_full_name)) < 2 OR length(btrim(_full_name)) > 120
    OR length(btrim(_subject)) < 3 OR length(btrim(_subject)) > 160
    OR length(btrim(_message)) < 10 OR length(btrim(_message)) > 5000
    OR length(btrim(_email)) > 254
    OR btrim(_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' THEN
    RAISE EXCEPTION 'Invalid contact message' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.contact_messages (full_name, email, subject, message)
  VALUES (btrim(_full_name), lower(btrim(_email)), btrim(_subject), btrim(_message));
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_contact_message(text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(text, text, text, text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_create_shipment(
  _tracking_number text,
  _sender_name text,
  _receiver_name text,
  _receiver_email text,
  _origin text,
  _current_location text,
  _destination text,
  _contents text,
  _charge_amount numeric,
  _status public.shipment_status,
  _status_reason text,
  _estimated_delivery date,
  _additional_notes text
)
RETURNS public.shipments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  created_shipment public.shipments;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  IF _status IN ('Held by Customs'::public.shipment_status, 'Seized by Law Enforcement'::public.shipment_status)
    AND nullif(btrim(_status_reason), '') IS NULL THEN
    RAISE EXCEPTION 'A reason is required for this shipment status' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.shipments (
    tracking_number, sender_name, receiver_name, receiver_email, origin, current_location,
    destination, contents, charge_amount, status, status_reason, estimated_delivery, additional_notes
  ) VALUES (
    nullif(btrim(_tracking_number), ''), nullif(btrim(_sender_name), ''), nullif(btrim(_receiver_name), ''),
    nullif(lower(btrim(_receiver_email)), ''), btrim(_origin), btrim(_current_location), btrim(_destination),
    btrim(_contents), _charge_amount, _status, nullif(btrim(_status_reason), ''), _estimated_delivery,
    nullif(btrim(_additional_notes), '')
  ) RETURNING * INTO created_shipment;

  INSERT INTO public.shipment_history (shipment_id, tracking_number, location, status, remarks, updated_by)
  VALUES (created_shipment.id, created_shipment.tracking_number, created_shipment.current_location,
    created_shipment.status, 'Shipment created', auth.uid());

  RETURN created_shipment;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_create_shipment(text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, date, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_shipment(text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, date, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_update_shipment(
  _id uuid,
  _tracking_number text,
  _sender_name text,
  _receiver_name text,
  _receiver_email text,
  _origin text,
  _current_location text,
  _destination text,
  _contents text,
  _charge_amount numeric,
  _status public.shipment_status,
  _status_reason text,
  _estimated_delivery date,
  _additional_notes text,
  _remarks text
)
RETURNS public.shipments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_shipment public.shipments;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  IF _status IN ('Held by Customs'::public.shipment_status, 'Seized by Law Enforcement'::public.shipment_status)
    AND nullif(btrim(_status_reason), '') IS NULL THEN
    RAISE EXCEPTION 'A reason is required for this shipment status' USING ERRCODE = '22023';
  END IF;

  UPDATE public.shipments SET
    tracking_number = nullif(btrim(_tracking_number), ''),
    sender_name = nullif(btrim(_sender_name), ''),
    receiver_name = nullif(btrim(_receiver_name), ''),
    receiver_email = nullif(lower(btrim(_receiver_email)), ''),
    origin = btrim(_origin),
    current_location = btrim(_current_location),
    destination = btrim(_destination),
    contents = btrim(_contents),
    charge_amount = _charge_amount,
    status = _status,
    status_reason = nullif(btrim(_status_reason), ''),
    estimated_delivery = _estimated_delivery,
    additional_notes = nullif(btrim(_additional_notes), '')
  WHERE id = _id
  RETURNING * INTO updated_shipment;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Shipment not found' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.shipment_history (shipment_id, tracking_number, location, status, remarks, updated_by)
  VALUES (updated_shipment.id, updated_shipment.tracking_number, updated_shipment.current_location,
    updated_shipment.status, nullif(btrim(_remarks), ''), auth.uid());

  RETURN updated_shipment;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_update_shipment(uuid, text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, date, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_shipment(uuid, text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, date, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_delete_shipment(_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.shipments WHERE id = _id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_delete_shipment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_shipment(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.mark_contact_message_read(_id uuid, _read boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  changed_count integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  UPDATE public.contact_messages SET read_at = CASE WHEN _read THEN now() ELSE NULL END WHERE id = _id;
  GET DIAGNOSTICS changed_count = ROW_COUNT;
  RETURN changed_count = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.mark_contact_message_read(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_contact_message_read(uuid, boolean) TO authenticated;