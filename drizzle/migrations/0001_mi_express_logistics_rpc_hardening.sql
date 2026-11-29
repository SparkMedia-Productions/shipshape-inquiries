REVOKE ALL ON FUNCTION public.track_shipment(text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.track_shipment(text) TO anon, service_role;
REVOKE ALL ON FUNCTION public.submit_contact_message(text, text, text, text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(text, text, text, text) TO anon, service_role;

REVOKE ALL ON FUNCTION public.admin_create_shipment(text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, date, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_update_shipment(uuid, text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, date, text, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_create_shipment_v2(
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
  _estimated_delivery text,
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
    btrim(_contents), _charge_amount, _status, nullif(btrim(_status_reason), ''),
    nullif(btrim(_estimated_delivery), '')::date, nullif(btrim(_additional_notes), '')
  ) RETURNING * INTO created_shipment;

  INSERT INTO public.shipment_history (shipment_id, tracking_number, location, status, remarks, updated_by)
  VALUES (created_shipment.id, created_shipment.tracking_number, created_shipment.current_location,
    created_shipment.status, 'Shipment created', auth.uid());
  RETURN created_shipment;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_create_shipment_v2(text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_shipment_v2(text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_update_shipment_v2(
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
  _estimated_delivery text,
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
    estimated_delivery = nullif(btrim(_estimated_delivery), '')::date,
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
REVOKE ALL ON FUNCTION public.admin_update_shipment_v2(uuid, text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_shipment_v2(uuid, text, text, text, text, text, text, text, text, numeric, public.shipment_status, text, text, text, text) TO authenticated;