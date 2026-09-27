import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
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
  `
})
export class AdminSettingsComponent {}
