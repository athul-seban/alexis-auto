import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService, Booking } from '../../services/data.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-[#050505] text-white">
      @if (!isLoggedIn()) {
        <!-- Login Screen -->
        <div class="h-screen flex items-center justify-center p-4">
           <div class="max-w-md w-full glass-panel p-8 rounded-xl border border-white/10">
              <h2 class="text-2xl font-heading font-bold mb-6 text-center">Admin Access</h2>
              <form [formGroup]="loginForm" (ngSubmit)="login()">
                 <div class="mb-4">
                    <label class="block text-xs uppercase text-gray-500 mb-2">Username</label>
                    <input formControlName="username" type="text" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
                 </div>
                 <div class="mb-6">
                    <label class="block text-xs uppercase text-gray-500 mb-2">Password</label>
                    <input formControlName="password" type="password" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
                 </div>
                 <button type="submit" class="w-full bg-[#E30613] hover:bg-red-700 py-3 rounded font-bold transition-colors">LOGIN DASHBOARD</button>
                 @if (loginError()) {
                   <p class="text-red-500 text-xs mt-4 text-center">Invalid credentials. Try admin / admin</p>
                 }
              </form>
           </div>
        </div>
      } @else {
        <!-- Dashboard -->
        <div class="flex h-screen overflow-hidden">
           <!-- Sidebar -->
           <aside class="w-64 bg-[#0A0A0A] border-r border-white/5 flex flex-col">
              <div class="p-6 border-b border-white/5">
                 <h1 class="font-heading font-bold text-lg">ALEXIS<span class="text-[#E30613]">ADMIN</span></h1>
              </div>
              <nav class="flex-1 p-4 space-y-2">
                 <button (click)="activeTab.set('bookings')" [class.bg-white]="activeTab() === 'bookings'" [class.text-black]="activeTab() === 'bookings'" class="w-full text-left p-3 rounded hover:bg-white/5 hover:text-white transition-colors text-sm font-medium text-gray-400">
                    Bookings
                 </button>
                 <button (click)="activeTab.set('inventory')" [class.bg-white]="activeTab() === 'inventory'" [class.text-black]="activeTab() === 'inventory'" class="w-full text-left p-3 rounded hover:bg-white/5 hover:text-white transition-colors text-sm font-medium text-gray-400">
                    Car Inventory
                 </button>
                 <button (click)="activeTab.set('settings')" [class.bg-white]="activeTab() === 'settings'" [class.text-black]="activeTab() === 'settings'" class="w-full text-left p-3 rounded hover:bg-white/5 hover:text-white transition-colors text-sm font-medium text-gray-400">
                    Settings
                 </button>
              </nav>
              <div class="p-4 border-t border-white/5">
                 <button (click)="logout()" class="w-full border border-white/10 py-2 text-xs text-gray-400 hover:text-white hover:border-white">LOGOUT</button>
              </div>
           </aside>

           <!-- Content -->
           <main class="flex-1 overflow-y-auto p-8">
              @if (activeTab() === 'bookings') {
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
                                   <div class="font-bold text-white">{{booking.customer_name}}</div>
                                   <div class="text-xs text-gray-500">{{booking.contact}}</div>
                                </td>
                                <td class="p-4 text-gray-300">{{booking.service_type}}</td>
                                <td class="p-4 text-gray-300">{{booking.date}}</td>
                                <td class="p-4">
                                   <span class="px-2 py-1 rounded text-xs" 
                                      [class.bg-yellow-500]="booking.status === 'pending'" 
                                      [class.text-black]="booking.status === 'pending'"
                                      [class.bg-green-500]="booking.status === 'approved'"
                                      [class.text-black]="booking.status === 'approved'">
                                      {{booking.status}}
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
                       </tbody>
                    </table>
                 </div>
              }

              @if (activeTab() === 'inventory') {
                 <h2 class="text-2xl font-bold mb-6">Inventory Management</h2>
                 <div class="bg-white/5 p-8 rounded-lg text-center border border-dashed border-gray-700">
                    <p class="text-gray-400 mb-4">Inventory management interface would go here.</p>
                    <button class="bg-[#E30613] text-white px-4 py-2 rounded">Add New Car</button>
                 </div>
              }
              
              @if (activeTab() === 'settings') {
                 <h2 class="text-2xl font-bold mb-6">System Settings</h2>
                 <div class="max-w-lg space-y-4">
                    <div>
                       <label class="block text-gray-400 text-sm mb-1">Company Phone</label>
                       <input type="text" value="+44 20 7946 0123" class="w-full bg-[#111] border border-white/10 p-2 text-white">
                    </div>
                    <div>
                       <label class="block text-gray-400 text-sm mb-1">Opening Hours</label>
                       <input type="text" value="Mon-Fri: 08:00 - 18:00" class="w-full bg-[#111] border border-white/10 p-2 text-white">
                    </div>
                    <button class="bg-white text-black px-4 py-2 font-bold hover:bg-gray-200">Save Changes</button>
                 </div>
              }
           </main>
        </div>
      }
    </div>
  `
})
export class AdminComponent {
  private dataService = inject(DataService);
  // Fix: Explicitly type FormBuilder to prevent 'unknown' errors
  private fb: FormBuilder = inject(FormBuilder);
  // Fix: Explicitly type Router to prevent 'unknown' errors
  private router: Router = inject(Router);

  isLoggedIn = signal(false);
  loginError = signal(false);
  activeTab = signal('bookings');
  bookings = signal<Booking[]>([]);

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  login() {
    if (this.loginForm.valid) {
      this.dataService.login(this.loginForm.value).subscribe(res => {
        if (res) {
           this.isLoggedIn.set(true);
           this.loadBookings();
        } else {
           this.loginError.set(true);
        }
      });
    }
  }

  logout() {
    this.isLoggedIn.set(false);
    this.router.navigate(['/']);
  }

  loadBookings() {
    this.dataService.getBookings().subscribe(data => this.bookings.set(data));
  }

  updateStatus(booking: Booking, status: string) {
    if(!booking.id) return;
    this.dataService.updateBookingStatus(booking.id, status).subscribe(() => {
      // Optimistic update
      this.bookings.update(current => 
        current.map(b => b.id === booking.id ? {...b, status} : b)
      );
    });
  }
}