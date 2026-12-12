export interface Service {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  buffer_minutes: number;
  active: boolean;
}

export interface Nurse {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  location: string;
  active: boolean;
  on_duty: boolean;
  default_travel_minutes: number;
}

export interface Slot {
  nurse_id: string;
  nurse_name: string;
  slot_start: string;
  slot_end: string;
}

export interface AvailabilityCounts {
  available_count: number;
  busy_count: number;
  off_duty_count: number;
  total_count: number;
}

export interface Alternative {
  suggest_date: string;
  suggest_start: string;
  suggest_end: string;
  nurse_count: number;
  available_nurses: string[] | null;
}

export interface DietPlanItem {
  id: string;
  booking_request_id: string;
  category: 'include' | 'avoid';
  food_name: string;
  meal_time: string | null;
  reason: string | null;
  created_at: string;
}

export interface Medication {
  id: string;
  booking_request_id: string;
  medicine_name: string;
  dosage: string;
  intake_time: string;
  instructions: string | null;
  created_at: string;
}

export interface BookingRequest {
  id: string;
  service_id: string;
  location: string;
  address: string | null;
  preferred_date: string;
  preferred_start: string;
  preferred_end: string;
  patient_name: string;
  patient_phone: string | null;
  notes: string | null;
  status: 'pending' | 'booked' | 'no_availability' | 'rejected' | 'cancelled';
  assigned_nurse_id: string | null;
  scheduled_start: string | null;
  scheduled_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  nurse_id: string;
  service_id: string;
  booking_request_id: string | null;
  scheduled_start: string;
  scheduled_end: string;
  location: string;
  address: string | null;
  status: 'confirmed' | 'completed' | 'cancelled' | 'rejected';
  notes: string | null;
}

export interface NurseStatusRow {
  nurse_id: string;
  nurse_name: string;
  status: 'available' | 'busy' | 'off_duty';
  next_free: string | null;
}

export interface BookingResult {
  status: 'booked' | 'conflict' | 'error';
  booking_request_id: string | null;
  message: string;
}

export interface ActionResult {
  status: string;
  message: string;
}
