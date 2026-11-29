export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      contact_messages: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          message: string
          read_at: string | null
          subject: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          message: string
          read_at?: string | null
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          message?: string
          read_at?: string | null
          subject?: string
        }
        Relationships: []
      }
      shipment_history: {
        Row: {
          created_at: string
          id: string
          location: string
          remarks: string | null
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"]
          tracking_number: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          location: string
          remarks?: string | null
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"]
          tracking_number: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          location?: string
          remarks?: string | null
          shipment_id?: string
          status?: Database["public"]["Enums"]["shipment_status"]
          tracking_number?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipment_history_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          additional_notes: string | null
          charge_amount: number
          contents: string
          created_at: string
          current_location: string
          destination: string
          estimated_delivery: string | null
          id: string
          origin: string
          receiver_email: string | null
          receiver_name: string | null
          sender_name: string | null
          status: Database["public"]["Enums"]["shipment_status"]
          status_reason: string | null
          tracking_number: string
          updated_at: string
        }
        Insert: {
          additional_notes?: string | null
          charge_amount?: number
          contents: string
          created_at?: string
          current_location: string
          destination: string
          estimated_delivery?: string | null
          id?: string
          origin: string
          receiver_email?: string | null
          receiver_name?: string | null
          sender_name?: string | null
          status?: Database["public"]["Enums"]["shipment_status"]
          status_reason?: string | null
          tracking_number: string
          updated_at?: string
        }
        Update: {
          additional_notes?: string | null
          charge_amount?: number
          contents?: string
          created_at?: string
          current_location?: string
          destination?: string
          estimated_delivery?: string | null
          id?: string
          origin?: string
          receiver_email?: string | null
          receiver_name?: string | null
          sender_name?: string | null
          status?: Database["public"]["Enums"]["shipment_status"]
          status_reason?: string | null
          tracking_number?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_create_shipment: {
        Args: {
          _additional_notes: string
          _charge_amount: number
          _contents: string
          _current_location: string
          _destination: string
          _estimated_delivery: string
          _origin: string
          _receiver_email: string
          _receiver_name: string
          _sender_name: string
          _status: Database["public"]["Enums"]["shipment_status"]
          _status_reason: string
          _tracking_number: string
        }
        Returns: {
          additional_notes: string | null
          charge_amount: number
          contents: string
          created_at: string
          current_location: string
          destination: string
          estimated_delivery: string | null
          id: string
          origin: string
          receiver_email: string | null
          receiver_name: string | null
          sender_name: string | null
          status: Database["public"]["Enums"]["shipment_status"]
          status_reason: string | null
          tracking_number: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "shipments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_create_shipment_v2: {
        Args: {
          _additional_notes: string
          _charge_amount: number
          _contents: string
          _current_location: string
          _destination: string
          _estimated_delivery: string
          _origin: string
          _receiver_email: string
          _receiver_name: string
          _sender_name: string
          _status: Database["public"]["Enums"]["shipment_status"]
          _status_reason: string
          _tracking_number: string
        }
        Returns: {
          additional_notes: string | null
          charge_amount: number
          contents: string
          created_at: string
          current_location: string
          destination: string
          estimated_delivery: string | null
          id: string
          origin: string
          receiver_email: string | null
          receiver_name: string | null
          sender_name: string | null
          status: Database["public"]["Enums"]["shipment_status"]
          status_reason: string | null
          tracking_number: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "shipments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_delete_shipment: { Args: { _id: string }; Returns: boolean }
      admin_update_shipment: {
        Args: {
          _additional_notes: string
          _charge_amount: number
          _contents: string
          _current_location: string
          _destination: string
          _estimated_delivery: string
          _id: string
          _origin: string
          _receiver_email: string
          _receiver_name: string
          _remarks: string
          _sender_name: string
          _status: Database["public"]["Enums"]["shipment_status"]
          _status_reason: string
          _tracking_number: string
        }
        Returns: {
          additional_notes: string | null
          charge_amount: number
          contents: string
          created_at: string
          current_location: string
          destination: string
          estimated_delivery: string | null
          id: string
          origin: string
          receiver_email: string | null
          receiver_name: string | null
          sender_name: string | null
          status: Database["public"]["Enums"]["shipment_status"]
          status_reason: string | null
          tracking_number: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "shipments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_update_shipment_v2: {
        Args: {
          _additional_notes: string
          _charge_amount: number
          _contents: string
          _current_location: string
          _destination: string
          _estimated_delivery: string
          _id: string
          _origin: string
          _receiver_email: string
          _receiver_name: string
          _remarks: string
          _sender_name: string
          _status: Database["public"]["Enums"]["shipment_status"]
          _status_reason: string
          _tracking_number: string
        }
        Returns: {
          additional_notes: string | null
          charge_amount: number
          contents: string
          created_at: string
          current_location: string
          destination: string
          estimated_delivery: string | null
          id: string
          origin: string
          receiver_email: string | null
          receiver_name: string | null
          sender_name: string | null
          status: Database["public"]["Enums"]["shipment_status"]
          status_reason: string | null
          tracking_number: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "shipments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      claim_first_admin: { Args: never; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mark_contact_message_read: {
        Args: { _id: string; _read: boolean }
        Returns: boolean
      }
      submit_contact_message: {
        Args: {
          _email: string
          _full_name: string
          _message: string
          _subject: string
        }
        Returns: boolean
      }
      track_shipment: { Args: { _tracking_number: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      shipment_status:
        | "Pending"
        | "Cleared"
        | "In Transit"
        | "Held by Customs"
        | "Seized by Law Enforcement"
        | "Delivered"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      shipment_status: [
        "Pending",
        "Cleared",
        "In Transit",
        "Held by Customs",
        "Seized by Law Enforcement",
        "Delivered",
      ],
    },
  },
} as const
