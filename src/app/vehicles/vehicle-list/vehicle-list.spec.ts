/**
 * VehicleList spec — tests signal-based filtering/sorting logic directly,
 * bypassing HTTP (which uses a 300ms delay that requires zone-based fakeAsync).
 * We seed signals directly via component.vehicles.set(...) to stay fast and
 * not depend on timer infrastructure.
 */
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { VehicleList } from './vehicle-list';
import { indexEventsByVehicle } from '../vehicle.service';
import { Vehicle, Account, FleetEvent } from '../vehicle.model';

const V: Vehicle[] = [
  {
    id: 'veh_001',
    account_id: 'acc_001',
    vin: 'VIN001',
    plate: 'ZZZ000',
    make: 'Ford',
    model: 'Transit',
    year: 2021,
    device_id: 'dev_001',
    status: 'active',
    last_known_location: { lat: 40.71, lng: -74.01, recorded_at: '2026-04-29T10:00:00Z' },
  },
  {
    id: 'veh_002',
    account_id: 'acc_002',
    vin: 'VIN002',
    plate: 'AAA111',
    make: 'Chevy',
    model: 'Silverado',
    year: 2019,
    device_id: 'dev_002',
    status: 'parked',
    last_known_location: null,
  },
  {
    id: 'veh_003',
    account_id: 'acc_001',
    vin: 'VIN003',
    plate: 'MMM555',
    make: 'Mercedes',
    model: 'Sprinter',
    year: 2023,
    device_id: 'dev_003',
    status: 'in_maintenance',
    last_known_location: { lat: 34.05, lng: -118.24, recorded_at: '2026-04-28T08:30:00Z' },
  },
  {
    id: 'veh_004',
    account_id: 'acc_003',
    vin: 'VIN004',
    plate: 'BBB222',
    make: 'Ram',
    model: 'ProMaster',
    year: 2020,
    device_id: 'dev_004',
    status: 'decommissioned',
    last_known_location: null,
  },
];

const ACCOUNTS: Account[] = [
  { id: 'acc_001', name: 'Acme Corp', industry: 'logistics', tier: 'pro' },
  { id: 'acc_002', name: 'Globex', industry: 'delivery', tier: 'free' },
  { id: 'acc_003', name: 'Tyrell Fleet', industry: 'logistics', tier: 'pro' },
];

function setup() {
  TestBed.configureTestingModule({
    imports: [VehicleList],
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(VehicleList);
  const c = fixture.componentInstance;
  // Seed signals directly — avoids HTTP/delay plumbing in unit tests
  c.vehicles.set(V);
  c.accountMap.set(new Map(ACCOUNTS.map((a) => [a.id, a])));
  c.loading.set(false);
  fixture.detectChanges();
  return { c, fixture };
}

describe('VehicleList — filtering', () => {
  it('returns all vehicles with no filters', () => {
    const { c } = setup();
    expect(c.filteredVehicles().length).toBe(4);
  });

  it('filters by plate (case-insensitive)', () => {
    const { c } = setup();
    c.query.set('zzz');
    expect(c.filteredVehicles().length).toBe(1);
    expect(c.filteredVehicles()[0].plate).toBe('ZZZ000');
  });

  it('filters by make', () => {
    const { c } = setup();
    c.query.set('mercedes');
    expect(c.filteredVehicles().length).toBe(1);
    expect(c.filteredVehicles()[0].id).toBe('veh_003');
  });

  it('filters by model', () => {
    const { c } = setup();
    c.query.set('silverado');
    expect(c.filteredVehicles().length).toBe(1);
    expect(c.filteredVehicles()[0].id).toBe('veh_002');
  });

  it('filters by VIN', () => {
    const { c } = setup();
    c.query.set('VIN004');
    expect(c.filteredVehicles().length).toBe(1);
    expect(c.filteredVehicles()[0].id).toBe('veh_004');
  });

  it('filters by account name', () => {
    const { c } = setup();
    c.query.set('globex');
    expect(c.filteredVehicles().length).toBe(1);
    expect(c.filteredVehicles()[0].account_id).toBe('acc_002');
  });

  it('filters by status', () => {
    const { c } = setup();
    c.selectedStatus.set('parked');
    expect(c.filteredVehicles().length).toBe(1);
    expect(c.filteredVehicles()[0].status).toBe('parked');
  });

  it('filters combined: query + status excludes non-matching', () => {
    const { c } = setup();
    c.query.set('ford');
    c.selectedStatus.set('parked');
    // Ford vehicle is 'active', not 'parked'
    expect(c.filteredVehicles().length).toBe(0);
  });

  it('returns empty list when nothing matches', () => {
    const { c } = setup();
    c.query.set('XXXXXXXXXX_NO_MATCH');
    expect(c.filteredVehicles().length).toBe(0);
  });

  it('trims whitespace in query', () => {
    const { c } = setup();
    c.query.set('  ford  ');
    expect(c.filteredVehicles().length).toBe(1);
  });
});

describe('VehicleList — sorting', () => {
  it('sorts plate ascending', () => {
    const { c } = setup();
    c.sortField.set('plate');
    c.sortDir.set('asc');
    const plates = c.filteredVehicles().map((v) => v.plate);
    expect(plates).toEqual([...plates].sort());
  });

  it('sorts plate descending', () => {
    const { c } = setup();
    c.sortField.set('plate');
    c.sortDir.set('desc');
    const plates = c.filteredVehicles().map((v) => v.plate);
    expect(plates).toEqual([...plates].sort().reverse());
  });

  it('sorts year ascending', () => {
    const { c } = setup();
    c.sortField.set('year');
    c.sortDir.set('asc');
    const years = c.filteredVehicles().map((v) => v.year);
    for (let i = 0; i < years.length - 1; i++) {
      expect(years[i]).toBeLessThanOrEqual(years[i + 1]);
    }
  });

  it('setSort toggles direction on same field', () => {
    const { c } = setup();
    c.sortField.set('plate');
    c.sortDir.set('asc');
    c.setSort('plate');
    expect(c.sortDir()).toBe('desc');
    c.setSort('plate');
    expect(c.sortDir()).toBe('asc');
  });

  it('setSort resets to asc when switching fields', () => {
    const { c } = setup();
    c.sortField.set('plate');
    c.sortDir.set('desc');
    c.setSort('year');
    expect(c.sortField()).toBe('year');
    expect(c.sortDir()).toBe('asc');
  });

  it('sorts last_seen ascending with null locations first', () => {
    const { c } = setup();
    c.sortField.set('last_seen');
    c.sortDir.set('asc');
    const ids = c.filteredVehicles().map((v) => v.id);
    const nullIds = ids.filter((id) => V.find((v) => v.id === id)?.last_known_location === null);
    const datedIds = ids.filter((id) => V.find((v) => v.id === id)?.last_known_location !== null);

    expect(nullIds.length).toBeGreaterThan(0);
    expect(datedIds.length).toBeGreaterThan(0);
    expect(ids.indexOf(nullIds[0])).toBeLessThan(ids.indexOf(datedIds[0]));
  });
});

describe('VehicleList — status counts', () => {
  it('counts each status correctly', () => {
    const { c } = setup();
    expect(c.statusCounts()['active']).toBe(1);
    expect(c.statusCounts()['parked']).toBe(1);
    expect(c.statusCounts()['in_maintenance']).toBe(1);
    expect(c.statusCounts()['decommissioned']).toBe(1);
  });

  it('returns 0 for a status not present', () => {
    const { c } = setup();
    // Remove decommissioned from set
    c.vehicles.set(V.filter((v) => v.status !== 'decommissioned'));
    expect(c.statusCounts()['decommissioned']).toBe(0);
  });
});

describe('VehicleList — detail drawer', () => {
  it('starts with no selected vehicle', () => {
    const { c } = setup();
    expect(c.selectedVehicle()).toBeNull();
  });

  it('selectVehicle sets the selected vehicle', () => {
    const { c } = setup();
    c.selectVehicle(V[0]);
    expect(c.selectedVehicle()).toEqual(V[0]);
  });

  it('closeDrawer clears the selected vehicle', () => {
    const { c } = setup();
    c.selectVehicle(V[0]);
    c.closeDrawer();
    expect(c.selectedVehicle()).toBeNull();
  });

  it('selecting a different vehicle replaces the current selection', () => {
    const { c } = setup();
    c.selectVehicle(V[0]);
    c.selectVehicle(V[1]);
    expect(c.selectedVehicle()?.id).toBe(V[1].id);
  });
});

describe('VehicleList — account resolution', () => {
  it('returns account name for known account', () => {
    const { c } = setup();
    expect(c.accountName('acc_001')).toBe('Acme Corp');
  });

  it('falls back to account_id for unknown account', () => {
    const { c } = setup();
    expect(c.accountName('acc_UNKNOWN')).toBe('acc_UNKNOWN');
  });
});

describe('VehicleList — sortIcon', () => {
  it('returns ↕ for inactive field', () => {
    const { c } = setup();
    c.sortField.set('plate');
    expect(c.sortIcon('year')).toBe('↕');
  });

  it('returns ↑ for active ascending field', () => {
    const { c } = setup();
    c.sortField.set('plate');
    c.sortDir.set('asc');
    expect(c.sortIcon('plate')).toBe('↑');
  });

  it('returns ↓ for active descending field', () => {
    const { c } = setup();
    c.sortField.set('plate');
    c.sortDir.set('desc');
    expect(c.sortIcon('plate')).toBe('↓');
  });
});

describe('VehicleList — pagination', () => {
  function makeVehicles(count: number): Vehicle[] {
    return Array.from({ length: count }, (_, i) => ({
      id: `veh_${i + 1}`,
      account_id: 'acc_001',
      vin: `VIN${String(i + 1).padStart(3, '0')}`,
      plate: `PLATE${String(i + 1).padStart(3, '0')}`,
      make: 'Ford',
      model: 'Transit',
      year: 2020,
      device_id: `dev_${i + 1}`,
      status: 'active' as const,
      last_known_location: null,
    }));
  }

  it('shows first 25 rows on page 1 of 60', () => {
    const { c } = setup();
    c.vehicles.set(makeVehicles(60));
    expect(c.pagedVehicles().length).toBe(25);
    expect(c.pagedVehicles()[0].plate).toBe('PLATE001');
    expect(c.pagedVehicles()[24].plate).toBe('PLATE025');
  });

  it('shows correct slice on page 2', () => {
    const { c } = setup();
    c.vehicles.set(makeVehicles(60));
    c.currentPage.set(2);
    expect(c.pagedVehicles().length).toBe(25);
    expect(c.pagedVehicles()[0].plate).toBe('PLATE026');
  });

  it('last page contains remaining rows', () => {
    const { c } = setup();
    c.vehicles.set(makeVehicles(60));
    c.currentPage.set(3);
    expect(c.pagedVehicles().length).toBe(10);
  });

  it('totalPages computed correctly', () => {
    const { c } = setup();
    c.vehicles.set(makeVehicles(60));
    expect(c.totalPages()).toBe(3);
  });

  it('totalPages is 1 when list is empty', () => {
    const { c } = setup();
    c.vehicles.set([]);
    expect(c.totalPages()).toBe(1);
  });

  it('filteredVehicles length reflects all rows, not just current page', () => {
    const { c } = setup();
    c.vehicles.set(makeVehicles(60));
    expect(c.filteredVehicles().length).toBe(60);
    expect(c.pagedVehicles().length).toBe(25);
  });

  it('small list fits on one page', () => {
    const { c } = setup();
    c.vehicles.set(makeVehicles(10));
    expect(c.pagedVehicles().length).toBe(10);
    expect(c.totalPages()).toBe(1);
  });

  it('exactly 25 rows occupies exactly one page', () => {
    const { c } = setup();
    c.vehicles.set(makeVehicles(25));
    expect(c.pagedVehicles().length).toBe(25);
    expect(c.totalPages()).toBe(1);
  });

  it('resets currentPage to 1 when query changes', () => {
    const { c, fixture } = setup();
    c.vehicles.set(makeVehicles(60));
    c.currentPage.set(3);
    fixture.detectChanges();
    c.query.set('ford');
    fixture.detectChanges();
    expect(c.currentPage()).toBe(1);
  });

  it('resets currentPage to 1 when status filter changes', () => {
    const { c, fixture } = setup();
    c.vehicles.set(makeVehicles(60));
    c.currentPage.set(2);
    fixture.detectChanges();
    c.selectedStatus.set('parked');
    fixture.detectChanges();
    expect(c.currentPage()).toBe(1);
  });
});

describe('VehicleList — drawer keyboard', () => {
  it('onEscape closes drawer when a vehicle is selected', () => {
    const { c } = setup();
    c.selectVehicle(V[0]);
    c.onEscape();
    expect(c.selectedVehicle()).toBeNull();
  });

  it('onEscape is a no-op when drawer is closed', () => {
    const { c } = setup();
    c.onEscape();
    expect(c.selectedVehicle()).toBeNull();
  });
});

describe('VehicleList — operational events', () => {
  const EVENTS: FleetEvent[] = [
    {
      id: 'evt_a',
      vehicle_id: 'veh_001',
      device_id: 'dev_001',
      type: 'gps_ping',
      timestamp: '2026-04-30T12:00:00Z',
      location: null,
      payload: {},
    },
    {
      id: 'evt_b',
      vehicle_id: 'veh_001',
      device_id: 'dev_001',
      type: 'harsh_brake',
      timestamp: '2026-04-30T11:00:00Z',
      location: null,
      payload: {},
    },
    {
      id: 'evt_c',
      vehicle_id: 'veh_001',
      device_id: 'dev_001',
      type: 'geofence_enter',
      timestamp: '2026-04-30T10:00:00Z',
      location: null,
      payload: {},
    },
  ];

  it('shows up to 5 non-routine events for the selected vehicle', () => {
    const { c } = setup();
    c.eventsByVehicle.set(indexEventsByVehicle(EVENTS));
    c.eventsLoading.set(false);
    c.selectVehicle(V[0]);

    expect(c.drawerOperationalEvents().length).toBe(2);
    expect(c.drawerOperationalEvents().every((e) => e.type !== 'gps_ping')).toBe(true);
    expect(c.drawerOperationalEvents()[0].type).toBe('harsh_brake');
  });

  it('returns empty operational events when vehicle has none', () => {
    const { c } = setup();
    c.eventsByVehicle.set(indexEventsByVehicle(EVENTS));
    c.eventsLoading.set(false);
    c.selectVehicle(V[1]);

    expect(c.drawerOperationalEvents()).toEqual([]);
  });
});

describe('VehicleList — initial state', () => {
  it('starts in loading state before ngOnInit', () => {
    TestBed.configureTestingModule({
      imports: [VehicleList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(VehicleList);
    expect(fixture.componentInstance.loading()).toBe(true);
    expect(fixture.componentInstance.vehicles().length).toBe(0);
  });
});
