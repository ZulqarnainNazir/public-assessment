import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Vehicle, Account, FleetEvent } from './vehicle.model';

export interface FleetData {
  vehicles: Vehicle[];
  accounts: Account[];
}

/** Routine pings excluded from drawer "operational events" list. */
export const ROUTINE_EVENT_TYPES = new Set(['gps_ping']);

export function indexEventsByVehicle(events: FleetEvent[]): Map<string, FleetEvent[]> {
  const map = new Map<string, FleetEvent[]>();
  for (const event of events) {
    const list = map.get(event.vehicle_id);
    if (list) {
      list.push(event);
    } else {
      map.set(event.vehicle_id, [event]);
    }
  }
  for (const list of map.values()) {
    list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }
  return map;
}

export function getOperationalEventsForVehicle(
  vehicleId: string,
  eventsByVehicle: Map<string, FleetEvent[]>,
  limit = 5,
): FleetEvent[] {
  const events = eventsByVehicle.get(vehicleId) ?? [];
  return events.filter((e) => !ROUTINE_EVENT_TYPES.has(e.type)).slice(0, limit);
}

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private http = inject(HttpClient);

  getVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>('/dataset/vehicles.json').pipe(delay(300));
  }

  getFleetData(): Observable<FleetData> {
    return forkJoin({
      vehicles: this.http.get<Vehicle[]>('/dataset/vehicles.json'),
      accounts: this.http.get<Account[]>('/dataset/accounts.json'),
    }).pipe(delay(300));
  }

  getEvents(): Observable<FleetEvent[]> {
    return this.http.get<FleetEvent[]>('/dataset/events.json');
  }

  buildCsvContent(vehicles: Vehicle[], accountMap: Map<string, Account>): string {
    const header = [
      'Plate',
      'Make',
      'Model',
      'Year',
      'Status',
      'Account',
      'VIN',
      'Device',
      'Last Seen (UTC)',
      'Lat',
      'Lng',
    ];
    const rows = vehicles.map((v) => {
      const acct = accountMap.get(v.account_id);
      const loc = v.last_known_location;
      return [
        v.plate,
        v.make,
        v.model,
        String(v.year),
        v.status,
        acct?.name ?? v.account_id,
        v.vin,
        v.device_id,
        loc?.recorded_at ?? '',
        loc ? String(loc.lat) : '',
        loc ? String(loc.lng) : '',
      ]
        .map((cell) => `"${cell.replace(/"/g, '""')}"`)
        .join(',');
    });
    return [header.join(','), ...rows].join('\n');
  }

  exportCsv(vehicles: Vehicle[], accountMap: Map<string, Account>): void {
    const csv = this.buildCsvContent(vehicles, accountMap);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fleet-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
