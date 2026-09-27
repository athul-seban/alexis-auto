import { Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Booking, Car, DataService, Tyre } from '../../../services/data.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2 class="text-2xl font-bold mb-1">Welcome back, {{ username }}</h2>
    <p class="text-gray-500 text-sm mb-6">Here's what's happening at Alexis Autos today.</p>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div class="glass-panel p-5 rounded-lg">
        <p class="text-xs uppercase text-gray-500 mb-2">Pending Bookings</p>
        <p class="text-3xl font-heading font-bold text-[#E30613]">{{ pendingCount() }}</p>
      </div>
      <div class="glass-panel p-5 rounded-lg">
        <p class="text-xs uppercase text-gray-500 mb-2">Total Bookings</p>
        <p class="text-3xl font-heading font-bold">{{ bookings().length }}</p>
      </div>
      <div class="glass-panel p-5 rounded-lg">
        <p class="text-xs uppercase text-gray-500 mb-2">Cars in Inventory</p>
        <p class="text-3xl font-heading font-bold">{{ cars().length }}</p>
      </div>
      <div class="glass-panel p-5 rounded-lg">
        <p class="text-xs uppercase text-gray-500 mb-2">Tyres in Stock</p>
        <p class="text-3xl font-heading font-bold">{{ tyreStock() }}</p>
      </div>
    </div>

    <div class="glass-panel rounded-lg overflow-hidden">
      <div class="p-4 border-b border-white/5">
        <h3 class="font-bold text-sm uppercase text-gray-400">Recent Bookings</h3>
      </div>
      <table class="w-full text-sm text-left">
        <tbody class="divide-y divide-white/5">
          @for (booking of recentBookings(); track booking.id) {
            <tr class="hover:bg-white/5">
              <td class="p-4">
                <div class="font-bold text-white">{{ booking.customer_name }}</div>
                <div class="text-xs text-gray-500">{{ booking.service_type }}</div>
              </td>
              <td class="p-4 text-gray-400">{{ booking.date }}</td>
              <td class="p-4">
                <span class="px-2 py-1 rounded text-xs"
                  [class.bg-yellow-500]="booking.status === 'pending'"
                  [class.text-black]="booking.status === 'pending' || booking.status === 'approved'"
                  [class.bg-green-500]="booking.status === 'approved'">
                  {{ booking.status }}
                </span>
              </td>
            </tr>
          }
          @if (recentBookings().length === 0) {
            <tr><td class="p-6 text-center text-gray-500">No bookings yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  private dataService = inject(DataService);

  @Input() username = '';

  bookings = signal<Booking[]>([]);
  cars = signal<Car[]>([]);
  tyres = signal<Tyre[]>([]);

  pendingCount = computed(() => this.bookings().filter(b => b.status === 'pending').length);
  recentBookings = computed(() => this.bookings().slice(0, 5));
  tyreStock = computed(() => this.tyres().reduce((sum, t) => sum + (t.stock || 0), 0));

  ngOnInit() {
    this.dataService.getBookings().subscribe(data => this.bookings.set(data));
    this.dataService.getCars().subscribe(data => this.cars.set(data));
    this.dataService.getTyres().subscribe(data => this.tyres.set(data));
  }
}
