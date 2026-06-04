export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: 'patient' | 'nutritionist'
          full_name: string
          avatar_url: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          role: 'patient' | 'nutritionist'
          full_name: string
          avatar_url?: string | null
          phone?: string | null
        }
        Update: {
          role?: 'patient' | 'nutritionist'
          full_name?: string
          avatar_url?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      nutritionists: {
        Row: { id: string; license_number: string | null; bio: string | null; specialty: string | null }
        Insert: { id: string; license_number?: string | null; bio?: string | null; specialty?: string | null }
        Update: { license_number?: string | null; bio?: string | null; specialty?: string | null }
        Relationships: []
      }
      patients: {
        Row: {
          id: string
          nutritionist_id: string | null
          birth_date: string | null
          height_cm: number | null
          initial_weight_kg: number | null
          current_weight_kg: number | null
          goal: 'weight_loss' | 'weight_gain' | 'maintenance' | 'muscle_gain' | 'health' | null
          calorie_target: number | null
          protein_target_g: number | null
          carbs_target_g: number | null
          fat_target_g: number | null
          water_target_glasses: number
          restrictions: string[] | null
          allergies: string[] | null
          notes: string | null
          next_appointment: string | null
          is_active: boolean
        }
        Insert: {
          id: string
          nutritionist_id?: string | null
          birth_date?: string | null
          height_cm?: number | null
          initial_weight_kg?: number | null
          current_weight_kg?: number | null
          goal?: 'weight_loss' | 'weight_gain' | 'maintenance' | 'muscle_gain' | 'health' | null
          calorie_target?: number | null
          protein_target_g?: number | null
          carbs_target_g?: number | null
          fat_target_g?: number | null
          water_target_glasses?: number
          restrictions?: string[] | null
          allergies?: string[] | null
          notes?: string | null
          next_appointment?: string | null
          is_active?: boolean
        }
        Update: {
          nutritionist_id?: string | null
          birth_date?: string | null
          height_cm?: number | null
          current_weight_kg?: number | null
          goal?: 'weight_loss' | 'weight_gain' | 'maintenance' | 'muscle_gain' | 'health' | null
          calorie_target?: number | null
          protein_target_g?: number | null
          carbs_target_g?: number | null
          fat_target_g?: number | null
          water_target_glasses?: number
          restrictions?: string[] | null
          allergies?: string[] | null
          notes?: string | null
          next_appointment?: string | null
          is_active?: boolean
        }
        Relationships: []
      }
      patient_invitations: {
        Row: {
          id: string
          token: string
          email: string
          nutritionist_id: string
          patient_name: string
          used_at: string | null
          expires_at: string
          created_at: string
        }
        Insert: {
          token: string
          email: string
          nutritionist_id: string
          patient_name: string
          used_at?: string | null
          expires_at: string
        }
        Update: {
          used_at?: string | null
        }
        Relationships: []
      }
      fridge_items: {
        Row: {
          id: string
          patient_id: string
          name: string
          emoji: string | null
          quantity: number | null
          unit: string | null
          category: 'heladera' | 'alacena' | 'freezer'
          expires_at: string | null
          barcode: string | null
          open_food_facts_id: string | null
          calories_per_100g: number | null
          protein_per_100g: number | null
          carbs_per_100g: number | null
          fat_per_100g: number | null
          ai_confidence: 'alta' | 'media' | 'baja' | null
          source: 'ticket' | 'heladera_foto' | 'barcode' | 'manual' | null
          created_at: string
          updated_at: string
        }
        Insert: {
          patient_id: string
          name: string
          emoji?: string | null
          quantity?: number | null
          unit?: string | null
          category?: 'heladera' | 'alacena' | 'freezer'
          expires_at?: string | null
          barcode?: string | null
          open_food_facts_id?: string | null
          calories_per_100g?: number | null
          protein_per_100g?: number | null
          carbs_per_100g?: number | null
          fat_per_100g?: number | null
          ai_confidence?: 'alta' | 'media' | 'baja' | null
          source?: 'ticket' | 'heladera_foto' | 'barcode' | 'manual' | null
        }
        Update: {
          name?: string
          emoji?: string | null
          quantity?: number | null
          unit?: string | null
          category?: 'heladera' | 'alacena' | 'freezer'
          expires_at?: string | null
          ai_confidence?: 'alta' | 'media' | 'baja' | null
          updated_at?: string
        }
        Relationships: []
      }
      diary_entries: {
        Row: {
          id: string
          patient_id: string
          logged_at: string
          meal_type: 'desayuno' | 'almuerzo' | 'merienda' | 'cena' | 'snack'
          photo_url: string | null
          plan_meal_id: string | null
          recipe_id: string | null
          custom_description: string | null
          calories_estimated: number | null
          protein_g: number | null
          carbs_g: number | null
          fat_g: number | null
          ai_analysis: Json | null
          emotional_state: 'muy_bien' | 'bien' | 'neutral' | 'mal' | 'muy_mal' | null
          notes: string | null
          nutritionist_comment: string | null
          was_skipped: boolean
          created_at: string
        }
        Insert: {
          patient_id: string
          logged_at: string
          meal_type: 'desayuno' | 'almuerzo' | 'merienda' | 'cena' | 'snack'
          photo_url?: string | null
          plan_meal_id?: string | null
          recipe_id?: string | null
          custom_description?: string | null
          calories_estimated?: number | null
          protein_g?: number | null
          carbs_g?: number | null
          fat_g?: number | null
          ai_analysis?: Json | null
          emotional_state?: 'muy_bien' | 'bien' | 'neutral' | 'mal' | 'muy_mal' | null
          notes?: string | null
          nutritionist_comment?: string | null
          was_skipped?: boolean
        }
        Update: {
          calories_estimated?: number | null
          protein_g?: number | null
          carbs_g?: number | null
          fat_g?: number | null
          emotional_state?: 'muy_bien' | 'bien' | 'neutral' | 'mal' | 'muy_mal' | null
          notes?: string | null
          nutritionist_comment?: string | null
          was_skipped?: boolean
        }
        Relationships: []
      }
      meal_plans: {
        Row: {
          id: string
          patient_id: string
          nutritionist_id: string | null
          week_start: string
          is_active: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          patient_id: string
          nutritionist_id?: string | null
          week_start: string
          is_active?: boolean
          notes?: string | null
        }
        Update: { is_active?: boolean; notes?: string | null }
        Relationships: []
      }
      plan_meals: {
        Row: {
          id: string
          plan_id: string
          day_of_week: number
          meal_type: 'desayuno' | 'almuerzo' | 'merienda' | 'cena'
          suggested_time: string | null
          recipe_id: string | null
          custom_description: string | null
          calories_estimated: number | null
          notes: string | null
        }
        Insert: {
          plan_id: string
          day_of_week: number
          meal_type: 'desayuno' | 'almuerzo' | 'merienda' | 'cena'
          suggested_time?: string | null
          recipe_id?: string | null
          custom_description?: string | null
          calories_estimated?: number | null
          notes?: string | null
        }
        Update: {
          custom_description?: string | null
          calories_estimated?: number | null
          notes?: string | null
        }
        Relationships: []
      }
      health_metrics: {
        Row: {
          id: string
          patient_id: string
          recorded_at: string
          weight_kg: number | null
          energy_level: number | null
          sleep_quality: number | null
          digestion_quality: number | null
          bloating_level: number | null
          water_glasses: number
          notes: string | null
        }
        Insert: {
          patient_id: string
          recorded_at: string
          weight_kg?: number | null
          energy_level?: number | null
          sleep_quality?: number | null
          digestion_quality?: number | null
          bloating_level?: number | null
          water_glasses?: number
          notes?: string | null
        }
        Update: {
          weight_kg?: number | null
          energy_level?: number | null
          sleep_quality?: number | null
          water_glasses?: number
        }
        Relationships: []
      }
      consultation_briefs: {
        Row: {
          id: string
          patient_id: string
          nutritionist_id: string | null
          week_start: string
          appointment_date: string | null
          adherence_percentage: number | null
          brief_data: Json
          generated_at: string
        }
        Insert: {
          patient_id: string
          nutritionist_id?: string | null
          week_start: string
          appointment_date?: string | null
          adherence_percentage?: number | null
          brief_data: Json
        }
        Update: { brief_data?: Json; adherence_percentage?: number | null }
        Relationships: []
      }
      nutritionist_notes: {
        Row: {
          id: string
          patient_id: string
          nutritionist_id: string
          content: string
          created_at: string
        }
        Insert: { patient_id: string; nutritionist_id: string; content: string }
        Update: { content?: string }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
