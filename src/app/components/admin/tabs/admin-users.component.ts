import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminUser, DataService, Role } from '../../../services/data.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-2xl font-bold">User &amp; Role Management</h2>
        <p class="text-gray-500 text-sm mt-1">Add admin staff and control what they can access.</p>
      </div>
      <button (click)="showForm.set(!showForm())"
        class="bg-[#E30613] hover:bg-red-700 text-white px-4 py-2 rounded font-bold text-sm transition-colors">
        {{ showForm() ? 'Cancel' : '+ Add User' }}
      </button>
    </div>

    @if (showForm()) {
      <div class="glass-panel p-6 rounded-lg mb-6 max-w-2xl">
        <h3 class="font-bold mb-4 text-sm uppercase text-gray-400">New User</h3>
        <form [formGroup]="userForm" (ngSubmit)="submit()" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs uppercase text-gray-500 mb-2">Username</label>
            <input formControlName="username" type="text"
              class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
          </div>
          <div>
            <label class="block text-xs uppercase text-gray-500 mb-2">Password</label>
            <input formControlName="password" type="password"
              class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
          </div>
          <div>
            <label class="block text-xs uppercase text-gray-500 mb-2">Role</label>
            <select formControlName="role"
              class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="staff">Staff</option>
            </select>
          </div>
          <div class="md:col-span-3 flex items-center gap-3">
            <button type="submit" [disabled]="userForm.invalid"
              class="bg-white text-black px-4 py-2 rounded font-bold text-sm hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed">
              Create User
            </button>
            @if (formError()) {
              <p class="text-red-500 text-xs">{{ formError() }}</p>
            }
            @if (formSuccess()) {
              <p class="text-green-500 text-xs">{{ formSuccess() }}</p>
            }
          </div>
        </form>
      </div>
    }

    <div class="glass-panel overflow-hidden rounded-lg">
      <table class="w-full text-sm text-left">
        <thead class="bg-white/5 text-gray-400 uppercase text-xs">
          <tr>
            <th class="p-4">Username</th>
            <th class="p-4">Role</th>
            <th class="p-4">Created</th>
            <th class="p-4">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          @for (user of users(); track user.id) {
            <tr class="hover:bg-white/5">
              <td class="p-4">
                <div class="font-bold text-white flex items-center gap-2">
                  <span class="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs uppercase">
                    {{ user.username.charAt(0) }}
                  </span>
                  {{ user.username }}
                  @if (user.username === currentUsername) {
                    <span class="text-[10px] text-gray-500 border border-white/10 px-1.5 py-0.5 rounded">you</span>
                  }
                </div>
              </td>
              <td class="p-4">
                <select [ngModel]="user.role" (ngModelChange)="changeRole(user, $event)"
                  [disabled]="user.username === currentUsername"
                  class="px-2 py-1 rounded text-xs uppercase font-bold bg-black/50 border border-white/10 outline-none disabled:opacity-50"
                  [class.text-red-400]="user.role === 'admin'"
                  [class.text-yellow-400]="user.role === 'manager'"
                  [class.text-blue-400]="user.role === 'staff'">
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="staff">Staff</option>
                </select>
              </td>
              <td class="p-4 text-gray-400">{{ user.created_at || '—' }}</td>
              <td class="p-4">
                <button (click)="remove(user)" [disabled]="user.username === currentUsername"
                  class="text-red-500 hover:underline text-xs disabled:text-gray-600 disabled:no-underline disabled:cursor-not-allowed">
                  Delete
                </button>
              </td>
            </tr>
          }
          @if (users().length === 0) {
            <tr><td colspan="4" class="p-6 text-center text-gray-500">No users found.</td></tr>
          }
        </tbody>
      </table>
    </div>
    @if (listError()) {
      <p class="text-red-500 text-xs mt-3">{{ listError() }}</p>
    }
  `
})
export class AdminUsersComponent implements OnInit {
  private dataService = inject(DataService);
  private fb = inject(FormBuilder);

  @Input() currentUsername = '';
  @Output() usersChanged = new EventEmitter<void>();

  users = signal<AdminUser[]>([]);
  showForm = signal(false);
  formError = signal('');
  formSuccess = signal('');
  listError = signal('');

  userForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(4)]],
    role: ['staff' as Role, Validators.required]
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.dataService.getUsers().subscribe(data => this.users.set(data));
  }

  submit() {
    if (this.userForm.invalid) return;
    this.formError.set('');
    this.formSuccess.set('');
    const value = this.userForm.value;
    this.dataService.createUser({
      username: value.username!,
      password: value.password!,
      role: value.role as Role
    }).subscribe(res => {
      if (res?.error) {
        this.formError.set(res.message);
        return;
      }
      this.formSuccess.set('User created successfully.');
      this.userForm.reset({ role: 'staff' });
      this.showForm.set(false);
      this.load();
      this.usersChanged.emit();
    });
  }

  changeRole(user: AdminUser, role: Role) {
    if (!user.id) return;
    this.dataService.updateUser(user.id, { role }).subscribe(() => {
      this.users.update(current => current.map(u => u.id === user.id ? { ...u, role } : u));
      this.usersChanged.emit();
    });
  }

  remove(user: AdminUser) {
    if (!user.id || user.username === this.currentUsername) return;
    if (!confirm(`Remove user "${user.username}"?`)) return;
    this.dataService.deleteUser(user.id).subscribe(res => {
      if (res?.error) {
        this.listError.set(res.message);
        return;
      }
      this.listError.set('');
      this.users.update(current => current.filter(u => u.id !== user.id));
      this.usersChanged.emit();
    });
  }
}
