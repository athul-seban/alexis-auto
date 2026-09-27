import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService, Role } from '../../services/data.service';
import { Router } from '@angular/router';
import { AdminDashboardComponent } from './tabs/admin-dashboard.component';
import { AdminBookingsComponent } from './tabs/admin-bookings.component';
import { AdminInventoryComponent } from './tabs/admin-inventory.component';
import { AdminUsersComponent } from './tabs/admin-users.component';
import { AdminSettingsComponent } from './tabs/admin-settings.component';

type TabId = 'dashboard' | 'bookings' | 'inventory' | 'users' | 'settings';

interface NavItem {
  id: TabId;
  label: string;
  roles: Role[];
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', roles: ['admin', 'manager', 'staff'], icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { id: 'bookings', label: 'Bookings', roles: ['admin', 'manager', 'staff'], icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { id: 'inventory', label: 'Car Inventory', roles: ['admin', 'manager'], icon: 'M19 17h2v-3.5c0-.4-.1-.7-.4-1l-2.1-2.6a1 1 0 00-.8-.4H15V7a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h1m9 0a2 2 0 11-4 0m4 0a2 2 0 10-4 0m9 0a2 2 0 11-4 0m4 0a2 2 0 10-4 0' },
  { id: 'users', label: 'Users & Roles', roles: ['admin'], icon: 'M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m5-2.13a4 4 0 100-8 4 4 0 000 8zm6 2a4 4 0 10-3.16-6.5' },
  { id: 'settings', label: 'Settings', roles: ['admin', 'manager'], icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' }
];

@Component({
  selector: 'app-admin',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    AdminDashboardComponent,
    AdminBookingsComponent,
    AdminInventoryComponent,
    AdminUsersComponent,
    AdminSettingsComponent
  ],
  template: `
    <div class="min-h-screen bg-[#050505] text-white">
      @if (!isLoggedIn()) {
        <!-- Login Screen -->
        <div class="h-screen flex items-center justify-center p-4">
           <div class="max-w-md w-full glass-panel p-8 rounded-xl border border-white/10">
              <h2 class="text-2xl font-heading font-bold mb-2 text-center">Admin Access</h2>
              <p class="text-center text-xs text-gray-500 mb-6">Sign in to manage bookings, inventory &amp; staff.</p>
              <form [formGroup]="loginForm" (ngSubmit)="login()">
                 <div class="mb-4">
                    <label class="block text-xs uppercase text-gray-500 mb-2">Username</label>
                    <input formControlName="username" type="text" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
                 </div>
                 <div class="mb-6">
                    <label class="block text-xs uppercase text-gray-500 mb-2">Password</label>
                    <input formControlName="password" type="password" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
                 </div>
                 <button type="submit" [disabled]="loginForm.invalid" class="w-full bg-[#E30613] hover:bg-red-700 py-3 rounded font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed">LOGIN DASHBOARD</button>
                 @if (loginError()) {
                   <p class="text-red-500 text-xs mt-4 text-center">Invalid credentials.</p>
                 }
                 <p class="text-gray-600 text-[11px] mt-4 text-center">Demo roles: admin/admin · manager/manager · staff/staff</p>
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
              <nav class="flex-1 p-4 space-y-1">
                 @for (item of visibleNavItems(); track item.id) {
                    <button (click)="activeTab.set(item.id)"
                       [class.bg-white]="activeTab() === item.id"
                       [class.text-black]="activeTab() === item.id"
                       class="w-full flex items-center gap-3 text-left p-3 rounded hover:bg-white/5 hover:text-white transition-colors text-sm font-medium text-gray-400">
                       <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="item.icon" />
                       </svg>
                       {{ item.label }}
                    </button>
                 }
              </nav>
              <div class="p-4 border-t border-white/5">
                 <div class="flex items-center gap-3 mb-3 px-1">
                    <span class="w-9 h-9 rounded-full luxury-gradient flex items-center justify-center font-bold uppercase text-sm">
                       {{ currentUser()?.username?.charAt(0) }}
                    </span>
                    <div class="overflow-hidden">
                       <p class="text-sm font-bold text-white truncate">{{ currentUser()?.username }}</p>
                       <p class="text-[10px] uppercase text-gray-500">{{ currentUser()?.role }}</p>
                    </div>
                 </div>
                 <button (click)="logout()" class="w-full border border-white/10 py-2 text-xs text-gray-400 hover:text-white hover:border-white rounded">LOGOUT</button>
              </div>
           </aside>

           <!-- Content -->
           <main class="flex-1 overflow-y-auto p-8">
              @if (activeTab() === 'dashboard') {
                 <app-admin-dashboard [username]="currentUser()?.username ?? ''" />
              }
              @if (activeTab() === 'bookings') {
                 <app-admin-bookings />
              }
              @if (activeTab() === 'inventory') {
                 <app-admin-inventory />
              }
              @if (activeTab() === 'users') {
                 <app-admin-users [currentUsername]="currentUser()?.username ?? ''" />
              }
              @if (activeTab() === 'settings') {
                 <app-admin-settings />
              }
           </main>
        </div>
      }
    </div>
  `
})
export class AdminComponent {
  private dataService = inject(DataService);
  private fb: FormBuilder = inject(FormBuilder);
  private router: Router = inject(Router);

  isLoggedIn = signal(false);
  loginError = signal(false);
  activeTab = signal<TabId>('dashboard');
  currentUser = signal<{ username: string; role: Role } | null>(null);

  visibleNavItems = computed(() => {
    const role = this.currentUser()?.role;
    if (!role) return [];
    return NAV_ITEMS.filter(item => item.roles.includes(role));
  });

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  login() {
    if (this.loginForm.valid) {
      this.dataService.login(this.loginForm.value).subscribe(res => {
        if (res) {
           this.currentUser.set({ username: res.user, role: (res.role as Role) ?? 'staff' });
           this.isLoggedIn.set(true);
           this.loginError.set(false);
           this.activeTab.set('dashboard');
        } else {
           this.loginError.set(true);
        }
      });
    }
  }

  logout() {
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
    this.router.navigate(['/']);
  }
}
