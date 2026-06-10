import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import {
  VehicleService,
  indexEventsByVehicle,
  getOperationalEventsForVehicle,
} from './vehicle.service';
import { Vehicle, Account, FleetEvent } from './vehicle.model';

const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 'veh_0001',
    account_id: 'acc_0001',
    vin: 'VIN001',
    plate: 'ABC123',
    make: 'Ford',
    model: 'Transit',
    year: 2021,
    device_id: 'dev_001',
    status: 'active',
    last_known_location: { lat: 40.71, lng: -74.01, recorded_at: '2026-04-29T10:00:00Z' },
  },
  {
    id: 'veh_0002',
    account_id: 'acc_0002',
    vin: 'VIN002',
    plate: 'XYZ789',
    make: 'Chevy',
    model: 'Silverado',
    year: 2019,
    device_id: 'dev_002',
    status: 'parked',
    last_known_location: null,
  },
];

const MOCK_ACCOUNTS: Account[] = [
  { id: 'acc_0001', name: 'Acme Corp', industry: 'logistics', tier: 'pro' },
  { id: 'acc_0002', name: 'Globex', industry: 'delivery', tier: 'free' },
];

describe('VehicleService', () => {
  let service: VehicleService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(VehicleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getVehicles makes a GET to /dataset/vehicles.json', () => {
    service.getVehicles().subscribe();
    const req = httpMock.expectOne('/dataset/vehicles.json');
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_VEHICLES);
  });

  it('getFleetData makes two parallel GET requests', () => {
    service.getFleetData().subscribe();
    httpMock.expectOne('/dataset/vehicles.json').flush(MOCK_VEHICLES);
    httpMock.expectOne('/dataset/accounts.json').flush(MOCK_ACCOUNTS);
    // no unexpected requests
  });

  it('getEvents makes a GET to /dataset/events.json', () => {
    service.getEvents().subscribe();
    const req = httpMock.expectOne('/dataset/events.json');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  describe('exportCsv', () => {
    afterEach(() => vi.restoreAllMocks());

    it('creates a download anchor and clicks it', () => {
      const clickSpy = vi.fn();
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(clickSpy);
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

      const accountMap = new Map<string, Account>([
        ['acc_0001', MOCK_ACCOUNTS[0]],
        ['acc_0002', MOCK_ACCOUNTS[1]],
      ]);
      service.exportCsv(MOCK_VEHICLES, accountMap);

      expect(clickSpy).toHaveBeenCalledOnce();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock');
    });

    it('handles vehicle with null location without throwing', () => {
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

      expect(() =>
        service.exportCsv([MOCK_VEHICLES[1]], new Map([['acc_0002', MOCK_ACCOUNTS[1]]])),
      ).not.toThrow();
    });

    it('falls back to account_id when account not in map', () => {
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

      expect(() => service.exportCsv([MOCK_VEHICLES[0]], new Map())).not.toThrow();
    });
  });

  describe('buildCsvContent', () => {
    it('includes header row and escapes double quotes in cell values', () => {
      const vehicle: Vehicle = {
        ...MOCK_VEHICLES[0],
        make: 'Ford "Special"',
      };
      const accountMap = new Map<string, Account>([['acc_0001', MOCK_ACCOUNTS[0]]]);
      const csv = service.buildCsvContent([vehicle], accountMap);

      expect(csv.split('\n').length).toBe(2);
      expect(
        csv.startsWith('Plate,Make,Model,Year,Status,Account,VIN,Device,Last Seen (UTC),Lat,Lng'),
      ).toBe(true);
      expect(csv).toContain('"Ford ""Special"""');
    });

    it('leaves lat/lng empty for vehicles without location', () => {
      const accountMap = new Map<string, Account>([['acc_0002', MOCK_ACCOUNTS[1]]]);
      const csv = service.buildCsvContent([MOCK_VEHICLES[1]], accountMap);
      const row = csv.split('\n')[1];

      expect(row.endsWith(',"",""')).toBe(true);
    });
  });
});

describe('indexEventsByVehicle', () => {
  const EVENTS: FleetEvent[] = [
    {
      id: 'evt_1',
      vehicle_id: 'veh_001',
      device_id: 'dev_1',
      type: 'gps_ping',
      timestamp: '2026-04-30T12:00:00Z',
      location: null,
      payload: {},
    },
    {
      id: 'evt_2',
      vehicle_id: 'veh_001',
      device_id: 'dev_1',
      type: 'harsh_brake',
      timestamp: '2026-04-30T11:00:00Z',
      location: null,
      payload: {},
    },
    {
      id: 'evt_3',
      vehicle_id: 'veh_001',
      device_id: 'dev_1',
      type: 'ignition_on',
      timestamp: '2026-04-30T10:00:00Z',
      location: null,
      payload: {},
    },
    {
      id: 'evt_4',
      vehicle_id: 'veh_002',
      device_id: 'dev_2',
      type: 'gps_ping',
      timestamp: '2026-04-30T09:00:00Z',
      location: null,
      payload: {},
    },
  ];

  it('groups events by vehicle_id sorted newest first', () => {
    const map = indexEventsByVehicle(EVENTS);
    const veh1 = map.get('veh_001')!;

    expect(veh1.map((e) => e.id)).toEqual(['evt_1', 'evt_2', 'evt_3']);
  });

  it('getOperationalEventsForVehicle skips routine gps_ping events', () => {
    const map = indexEventsByVehicle(EVENTS);
    const ops = getOperationalEventsForVehicle('veh_001', map, 5);

    expect(ops.map((e) => e.type)).toEqual(['harsh_brake', 'ignition_on']);
  });

  it('returns empty array when vehicle has no events', () => {
    const map = indexEventsByVehicle(EVENTS);
    expect(getOperationalEventsForVehicle('veh_unknown', map)).toEqual([]);
  });

  it('returns empty operational list when only gps_ping events exist', () => {
    const map = indexEventsByVehicle(EVENTS);
    expect(getOperationalEventsForVehicle('veh_002', map)).toEqual([]);
  });
});
