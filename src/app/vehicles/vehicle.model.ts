export type VehicleStatus = 'active' | 'parked' | 'in_maintenance' | 'decommissioned';

export interface VehicleLocation {
  lat: number;
  lng: number;
  recorded_at: string;
}

export interface Vehicle {
  id: string;
  account_id: string;
  vin: string;
  plate: string;
  make: string;
  model: string;
  year: number;
  device_id: string;
  status: VehicleStatus;
  last_known_location: VehicleLocation | null;
}

export type SortField = 'plate' | 'make' | 'year' | 'status' | 'last_seen';
export type SortDir = 'asc' | 'desc';
export type StatusFilter = VehicleStatus | 'all';

export interface Account {
  id: string;
  name: string;
  industry: string;
  tier: string;
}

export interface FleetEvent {
  id: string;
  vehicle_id: string;
  device_id: string;
  type: string;
  timestamp: string;
  location: { lat: number; lng: number } | null;
  payload: Record<string, unknown>;
}
