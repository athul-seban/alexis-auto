import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Booking, DataService } from '../../../services/data.service';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2 class="text-2xl font-bold mb-6">Service Bookings</h2>
    <div class="glass-panel overflow-hidden rounded-lg">
      <table class="w-full text-sm text-left">
        <thead class="bg-white/5 text-gray-400 uppercase text-xs">
          <tr>
            <th class="p-4">Customer</th>
            <th class="p-4">Service</th>
            <th class="p-4">Date</th>
            <th class="p-4">Status</th>
            <th class="p-4">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          @for (booking of bookings(); track booking.id) {
            <tr class="hover:bg-white/5">
              <td class="p-4">
                <div class="font-bold text-white">{{ booking.customer_name }}</div>
                <div class="text-xs text-gray-500">{{ booking.contact }}</div>
              </td>
              <td class="p-4 text-gray-300">{{ booking.service_type }}</td>
              <td class="p-4 text-gray-300">{{ booking.date }}</td>
              <td class="p-4">
                <span class="px-2 py-1 rounded text-xs"
                  [class.bg-yellow-500]="booking.status === 'pending'"
                  [class.text-black]="booking.status === 'pending' || booking.status === 'approved'"
                  [class.bg-green-500]="booking.status === 'approved'"
                  [class.bg-red-500]="booking.status === 'rejected'"
                  [class.text-white]="booking.status === 'rejected'">
                  {{ booking.status }}
                </span>
              </td>
              <td class="p-4">
                @if (booking.status === 'pending') {
                  <button (click)="updateStatus(booking, 'approved')" class="text-green-500 hover:underline mr-2">Approve</button>
                  <button (click)="updateStatus(booking, 'rejected')" class="text-red-500 hover:underline">Reject</button>
                }
              </td>
            </tr>
          }
          @if (bookings().length === 0) {
            <tr><td colspan="5" class="p-6 text-center text-gray-500">No bookings yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class AdminBookingsComponent implements OnInit {
  private dataService = inject(DataService);

  bookings = signal<Booking[]>([]);

  ngOnInit() {
    this.load();
  }

  load() {
    this.dataService.getBookings().subscribe(data => this.bookings.set(data));
  }

  updateStatus(booking: Booking, status: string) {
    if (!booking.id) return;
    this.dataService.updateBookingStatus(booking.id, status).subscribe(() => {
      this.bookings.update(current =>
        current.map(b => b.id === booking.id ? { ...b, status } : b)
      );
    });
  }
}
