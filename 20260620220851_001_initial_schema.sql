-- Routes table
CREATE TABLE routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  route_number text NOT NULL UNIQUE,
  start_location text NOT NULL,
  end_location text NOT NULL,
  fare INTEGER NOT NULL DEFAULT 0,
  color text DEFAULT '#3B82F6',
  created_at timestamptz DEFAULT now()
);

-- Vehicles table
CREATE TABLE vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_number text NOT NULL UNIQUE,
  route_id uuid REFERENCES routes(id) ON DELETE SET NULL,
  driver_name text,
  conductor_name text,
  capacity INTEGER DEFAULT 14,
  current_occupancy INTEGER DEFAULT 0,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  speed DECIMAL(5,2) DEFAULT 0,
  heading DECIMAL(5,2) DEFAULT 0,
  is_active boolean DEFAULT true,
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Bus stops
CREATE TABLE stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Route stops (junction table)
CREATE TABLE route_stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id uuid REFERENCES routes(id) ON DELETE CASCADE,
  stop_id uuid REFERENCES stops(id) ON DELETE CASCADE,
  stop_order INTEGER NOT NULL,
  estimated_time_minutes INTEGER,
  UNIQUE(route_id, stop_id)
);

-- Enable RLS
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE route_stops ENABLE ROW LEVEL SECURITY;

-- Routes policies (public read)
CREATE POLICY "routes_select" ON routes FOR SELECT
  TO public USING (true);
CREATE POLICY "routes_insert" ON routes FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "routes_update" ON routes FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

-- Vehicles policies (public read)
CREATE POLICY "vehicles_select" ON vehicles FOR SELECT
  TO public USING (true);
CREATE POLICY "vehicles_insert" ON vehicles FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "vehicles_update" ON vehicles FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

-- Stops policies (public read)
CREATE POLICY "stops_select" ON stops FOR SELECT
  TO public USING (true);
CREATE POLICY "stops_insert" ON stops FOR INSERT
  TO authenticated WITH CHECK (true);

-- Route stops policies (public read)
CREATE POLICY "route_stops_select" ON route_stops FOR SELECT
  TO public USING (true);
CREATE POLICY "route_stops_insert" ON route_stops FOR INSERT
  TO authenticated WITH CHECK (true);

-- Insert sample routes
INSERT INTO routes (name, route_number, start_location, end_location, fare, color) VALUES
('Nairobi CBD - Westlands', 'Route 11', 'Nairobi CBD', 'Westlands', 50, '#3B82F6'),
('Nairobi CBD - Eastleigh', 'Route 25', 'Nairobi CBD', 'Eastleigh', 40, '#10B981'),
('Nairobi CBD - Thika Road', 'Route 44', 'Nairobi CBD', 'Thika Road', 80, '#F59E0B'),
('Nairobi CBD - Rongai', 'Route 126', 'Nairobi CBD', 'Rongai', 100, '#EF4444'),
('Nairobi CBD - Kikuyu', 'Route 105', 'Nairobi CBD', 'Kikuyu', 120, '#8B5CF6');

-- Insert sample vehicles
INSERT INTO vehicles (registration_number, route_id, driver_name, conductor_name, capacity, current_occupancy, latitude, longitude, speed, heading, is_active)
SELECT 
  'KDA 001A',
  id,
  'John Kamau',
  'Peter Ochieng',
  14,
  8,
  -1.286389,
  36.817223,
  25.5,
  45,
  true
FROM routes WHERE route_number = 'Route 11'
LIMIT 1;

INSERT INTO vehicles (registration_number, route_id, driver_name, conductor_name, capacity, current_occupancy, latitude, longitude, speed, heading, is_active)
SELECT 
  'KDA 002B',
  id,
  'James Mwangi',
  'Eric Njoroge',
  14,
  12,
  -1.284167,
  36.820556,
  30.0,
  90,
  true
FROM routes WHERE route_number = 'Route 25'
LIMIT 1;

INSERT INTO vehicles (registration_number, route_id, driver_name, conductor_name, capacity, current_occupancy, latitude, longitude, speed, heading, is_active)
SELECT 
  'KDA 003C',
  id,
  'David Kariuki',
  'Michael Wainaina',
  14,
  5,
  -1.262222,
  36.836944,
  45.0,
  180,
  true
FROM routes WHERE route_number = 'Route 44'
LIMIT 1;

INSERT INTO vehicles (registration_number, route_id, driver_name, conductor_name, capacity, current_occupancy, latitude, longitude, speed, heading, is_active)
SELECT 
  'KDA 004D',
  id,
  'Stephen Otieno',
  'Brian Oduor',
  14,
  10,
  -1.395833,
  36.736111,
  35.0,
  225,
  true
FROM routes WHERE route_number = 'Route 126'
LIMIT 1;

INSERT INTO vehicles (registration_number, route_id, driver_name, conductor_name, capacity, current_occupancy, latitude, longitude, speed, heading, is_active)
SELECT 
  'KDA 005E',
  id,
  'Francis Kimani',
  'George Mbugua',
  14,
  3,
  -1.250000,
  36.791667,
  20.0,
  270,
  true
FROM routes WHERE route_number = 'Route 105'
LIMIT 1;

-- Insert inactive vehicle
INSERT INTO vehicles (registration_number, driver_name, conductor_name, capacity, current_occupancy, latitude, longitude, is_active)
VALUES ('KDA 006F', 'Inactive Driver', 'Inactive Conductor', 14, 0, -1.290000, 36.810000, false);

-- Insert sample stops
INSERT INTO stops (name, latitude, longitude) VALUES
('GPO Nairobi', -1.286389, 36.817223),
('Kencom', -1.285278, 36.820000),
('Moi Avenue', -1.284167, 36.820556),
('Westlands', -1.262500, 36.804444),
('Eastleigh', -1.275000, 36.850000),
('Thika Road Mall', -1.218889, 36.888056),
('Rongai', -1.395833, 36.736111),
('Kikuyu Town', -1.169444, 36.673889);
