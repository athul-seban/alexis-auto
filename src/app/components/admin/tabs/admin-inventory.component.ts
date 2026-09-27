import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Car, DataService, Tyre } from '../../../services/data.service';

@Component({
  selector: 'app-admin-inventory',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold">Inventory Management</h2>
      <button (click)="showForm.set(!showForm())"
        class="bg-[#E30613] hover:bg-red-700 text-white px-4 py-2 rounded font-bold text-sm transition-colors">
        {{ showForm() ? 'Cancel' : '+ Add New Car' }}
      </button>
    </div>

    @if (showForm()) {
      <div class="glass-panel p-6 rounded-lg mb-8 max-w-3xl">
        <h3 class="font-bold mb-4 text-sm uppercase text-gray-400">New Car</h3>
        <form [formGroup]="carForm" (ngSubmit)="submit()" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs uppercase text-gray-500 mb-2">Make</label>
            <input formControlName="make" type="text" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
          </div>
          <div>
            <label class="block text-xs uppercase text-gray-500 mb-2">Model</label>
            <input formControlName="model" type="text" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
          </div>
          <div>
            <label class="block text-xs uppercase text-gray-500 mb-2">Year</label>
            <input formControlName="year" type="number" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
          </div>
          <div>
            <label class="block text-xs uppercase text-gray-500 mb-2">Price (£)</label>
            <input formControlName="price" type="number" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
          </div>
          <div class="md:col-span-2">
            <label class="block text-xs uppercase text-gray-500 mb-2">Image URL</label>
            <input formControlName="image" type="text" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
          </div>
          <div class="md:col-span-3">
            <label class="block text-xs uppercase text-gray-500 mb-2">Description</label>
            <input formControlName="description" type="text" class="w-full bg-black/50 border border-white/10 p-3 rounded text-white focus:border-[#E30613] outline-none">
          </div>
          <div class="md:col-span-3">
            <button type="submit" [disabled]="carForm.invalid"
              class="bg-white text-black px-4 py-2 rounded font-bold text-sm hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed">
              Save Car
            </button>
          </div>
        </form>
      </div>
    }

    <h3 class="font-bold text-sm uppercase text-gray-400 mb-4">Cars ({{ cars().length }})</h3>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
      @for (car of cars(); track car.id) {
        <div class="glass-panel rounded-lg overflow-hidden">
          <img [src]="car.image" class="w-full h-36 object-cover">
          <div class="p-4">
            <p class="font-bold text-white">{{ car.make }} {{ car.model }}</p>
            <p class="text-xs text-gray-500 mb-2">{{ car.year }}</p>
            <p class="text-[#E30613] font-heading font-bold">£{{ car.price | number }}</p>
          </div>
        </div>
      }
      @if (cars().length === 0) {
        <p class="text-gray-500 col-span-full">No cars in inventory.</p>
      }
    </div>

    <h3 class="font-bold text-sm uppercase text-gray-400 mb-4">Tyres ({{ tyres().length }})</h3>
    <div class="glass-panel overflow-hidden rounded-lg">
      <table class="w-full text-sm text-left">
        <thead class="bg-white/5 text-gray-400 uppercase text-xs">
          <tr>
            <th class="p-4">Brand / Model</th>
            <th class="p-4">Size</th>
            <th class="p-4">Price</th>
            <th class="p-4">Stock</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          @for (tyre of tyres(); track tyre.id) {
            <tr class="hover:bg-white/5">
              <td class="p-4 font-bold text-white">{{ tyre.brand }} {{ tyre.model }}</td>
              <td class="p-4 text-gray-300">{{ tyre.size }}</td>
              <td class="p-4 text-gray-300">£{{ tyre.price }}</td>
              <td class="p-4">
                <span class="px-2 py-1 rounded text-xs"
                  [class.bg-green-500]="tyre.stock > 10"
                  [class.text-black]="tyre.stock > 10"
                  [class.bg-yellow-500]="tyre.stock <= 10 && tyre.stock > 0"
                  [class.bg-red-500]="tyre.stock === 0"
                  [class.text-white]="tyre.stock === 0">
                  {{ tyre.stock }} in stock
                </span>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class AdminInventoryComponent implements OnInit {
  private dataService = inject(DataService);
  private fb = inject(FormBuilder);

  cars = signal<Car[]>([]);
  tyres = signal<Tyre[]>([]);
  showForm = signal(false);

  carForm = this.fb.group({
    make: ['', Validators.required],
    model: ['', Validators.required],
    year: [new Date().getFullYear(), Validators.required],
    price: [0, Validators.required],
    image: ['', Validators.required],
    description: ['']
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.dataService.getCars().subscribe(data => this.cars.set(data));
    this.dataService.getTyres().subscribe(data => this.tyres.set(data));
  }

  submit() {
    if (this.carForm.invalid) return;
    const value = this.carForm.value;
    this.dataService.createCar({
      make: value.make!,
      model: value.model!,
      year: value.year!,
      price: value.price!,
      image: value.image!,
      description: value.description ?? '',
      specs: {}
    }).subscribe(() => {
      this.carForm.reset({ year: new Date().getFullYear(), price: 0 });
      this.showForm.set(false);
      this.load();
    });
  }
}
