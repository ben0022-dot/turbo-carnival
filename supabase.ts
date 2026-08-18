import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Vehicle = {
  id: string;
  registration_number: string;
  route_id: string | null;
  driver_name: string | null;
  conductor_name: string | null;
  capacity: number;
  current_occupancy: number;
  latitude: number | null;
  longitude: number | null;
  speed: number;
  heading: number;
  is_active: boolean;
  last_updated: string;
  created_at: string;
};

export type Route = {
  id: string;
  name: string;
  route_number: string;
  start_location: string;
  end_location: string;
  fare: number;
  color: string;
  created_at: string;
};

export type VehicleWithRoute = Vehicle & {
  routes: Route | null;
};

export type Stop = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  created_at: string;
};

export type RouteStop = {
  id: string;
  route_id: string;
  stop_id: string;
  stop_order: number;
  estimated_time_minutes: number | null;
  stops: Stop;
};
