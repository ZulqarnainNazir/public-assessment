import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
  effect,
  untracked,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { TitleCasePipe } from '../../shared/title-case.pipe';
import { DatePipe } from '@angular/common';
import {
  VehicleService,
  indexEventsByVehicle,
  getOperationalEventsForVehicle,
} from '../vehicle.service';
import { Vehicle, Account, FleetEvent, StatusFilter, SortField, SortDir } from '../vehicle.model';

@Component({
  selector: 'app-vehicle-list',
  standalone: true,
  imports: [FormsModule, DatePipe, DecimalPipe, TitleCasePipe],
  templateUrl: './vehicle-list.html',
  styleUrl: './vehicle-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleList implements OnInit {
  private vehicleService = inject(VehicleService);

  // --- raw data ---
  readonly vehicles = signal<Vehicle[]>([]);
  readonly accountMap = signal<Map<string, Account>>(new Map());
  readonly eventsByVehicle = signal<Map<string, FleetEvent[]>>(new Map());
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly eventsLoading = signal(true);
  readonly eventsLoadError = signal(false);

  // --- filter/sort state ---
  readonly query = signal('');
  readonly selectedStatus = signal<StatusFilter>('all');
  readonly sortField = signal<SortField>('plate');
  readonly sortDir = signal<SortDir>('asc');

  // --- pagination ---
  readonly PAGE_SIZE = 25;
  readonly currentPage = signal(1);

  // --- detail drawer ---
  readonly selectedVehicle = signal<Vehicle | null>(null);

  // --- export feedback ---
  readonly exportedCount = signal<number | null>(null);

  readonly statuses: StatusFilter[] = [
    'all',
    'active',
    'parked',
    'in_maintenance',
    'decommissioned',
  ];

  readonly statusCounts = computed(() => {
    const counts: Record<string, number> = {
      active: 0,
      parked: 0,
      in_maintenance: 0,
      decommissioned: 0,
    };
    for (const v of this.vehicles()) counts[v.status] = (counts[v.status] ?? 0) + 1;
    return counts;
  });

  readonly filteredVehicles = computed(() => {
    const q = this.query().trim().toLowerCase();
    const status = this.selectedStatus();
    const field = this.sortField();
    const dir = this.sortDir();

    let list = this.vehicles().filter((v) => {
      const matchesQuery =
        q === '' ||
        v.plate.toLowerCase().includes(q) ||
        v.make.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.vin.toLowerCase().includes(q) ||
        (this.accountMap().get(v.account_id)?.name ?? '').toLowerCase().includes(q);
      const matchesStatus = status === 'all' || v.status === status;
      return matchesQuery && matchesStatus;
    });

    list = [...list].sort((a, b) => {
      let valA: string | number;
      let valB: string | number;
      switch (field) {
        case 'plate':
          valA = a.plate;
          valB = b.plate;
          break;
        case 'make':
          valA = `${a.make} ${a.model}`;
          valB = `${b.make} ${b.model}`;
          break;
        case 'year':
          valA = a.year;
          valB = b.year;
          break;
        case 'status':
          valA = a.status;
          valB = b.status;
          break;
        case 'last_seen':
          valA = a.last_known_location?.recorded_at ?? '';
          valB = b.last_known_location?.recorded_at ?? '';
          break;
      }
      if (valA < valB) return dir === 'asc' ? -1 : 1;
      if (valA > valB) return dir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredVehicles().length / this.PAGE_SIZE)),
  );

  readonly pagedVehicles = computed(() => {
    const start = (this.currentPage() - 1) * this.PAGE_SIZE;
    return this.filteredVehicles().slice(start, start + this.PAGE_SIZE);
  });

  readonly drawerOperationalEvents = computed(() => {
    const vehicle = this.selectedVehicle();
    if (!vehicle) return [];
    return getOperationalEventsForVehicle(vehicle.id, this.eventsByVehicle(), 5);
  });

  constructor() {
    effect(() => {
      this.query();
      this.selectedStatus();
      untracked(() => this.currentPage.set(1));
    });

    effect(() => {
      const pages = this.totalPages();
      const page = this.currentPage();
      if (page > pages) {
        untracked(() => this.currentPage.set(pages));
      }
    });
  }

  ngOnInit(): void {
    this.vehicleService.getFleetData().subscribe({
      next: ({ vehicles, accounts }) => {
        this.vehicles.set(vehicles);
        this.accountMap.set(new Map(accounts.map((a) => [a.id, a])));
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set('Failed to load fleet data. Please refresh.');
        this.loading.set(false);
        console.error(err);
      },
    });

    this.vehicleService.getEvents().subscribe({
      next: (events) => {
        this.eventsByVehicle.set(indexEventsByVehicle(events));
        this.eventsLoading.set(false);
      },
      error: (err) => {
        this.eventsLoadError.set(true);
        this.eventsLoading.set(false);
        console.error(err);
      },
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.selectedVehicle()) {
      this.closeDrawer();
    }
  }

  prevPage(): void {
    this.currentPage.update((p) => Math.max(1, p - 1));
  }

  nextPage(): void {
    this.currentPage.update((p) => Math.min(this.totalPages(), p + 1));
  }

  setSort(field: SortField): void {
    if (this.sortField() === field) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
  }

  selectVehicle(vehicle: Vehicle): void {
    this.selectedVehicle.set(vehicle);
  }

  closeDrawer(): void {
    this.selectedVehicle.set(null);
  }

  accountName(accountId: string): string {
    return this.accountMap().get(accountId)?.name ?? accountId;
  }

  exportCsv(): void {
    const list = this.filteredVehicles();
    this.vehicleService.exportCsv(list, this.accountMap());
    this.exportedCount.set(list.length);
    setTimeout(() => this.exportedCount.set(null), 3000);
  }

  sortIcon(field: SortField): string {
    if (this.sortField() !== field) return '↕';
    return this.sortDir() === 'asc' ? '↑' : '↓';
  }
}
