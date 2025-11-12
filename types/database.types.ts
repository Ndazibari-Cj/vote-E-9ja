export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      voters: {
        Row: {
          id: string
          created_at: string
          name: string | null
          pvc_number: string
          phone: string | null
          otp: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          name?: string | null
          pvc_number: string
          phone?: string | null
          otp?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          name?: string | null
          pvc_number?: string
          phone?: string | null
          otp?: string | null
        }
      }
      // Add other table types here as needed
    }
  }
}
