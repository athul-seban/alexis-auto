import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';

export interface Car {
  id: number;
  make: string;
  model: string;
  year: number;
  price: number;
  image: string;
  description: string;
  specs: any; // JSON object
}

export interface Tyre {
  id: number;
  brand: string;
  model: string;
  size: string;
  price: number;
  stock: number;
  specs: any;
}

export interface Booking {
  id?: number;
  customer_name: string;
  contact: string;
  service_type: string;
  date: string;
  status?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private http = inject(HttpClient);
  private apiUrl = '/api';

  // Mock data for preview environment where PHP backend isn't running
  private mockCars: Car[] = [
    { id: 1, make: 'Audi', model: 'RS6 Avant', year: 2024, price: 112000, image: 'https://picsum.photos/id/111/800/600', description: 'The ultimate estate car.', specs: { engine: '4.0L V8', hp: '600' } },
    { id: 2, make: 'Porsche', model: '911 GT3', year: 2023, price: 160000, image: 'https://picsum.photos/id/133/800/600', description: 'Track focused weapon.', specs: { engine: '4.0L Flat-6', hp: '502' } },
    { id: 3, make: 'Mercedes', model: 'G63 AMG', year: 2024, price: 180000, image: 'https://picsum.photos/id/183/800/600', description: 'Luxury off-roader.', specs: { engine: '4.0L V8', hp: '577' } },
    { id: 4, make: 'BMW', model: 'M5 CS', year: 2023, price: 140000, image: 'https://picsum.photos/id/112/800/600', description: 'Super sedan.', specs: { engine: '4.4L V8', hp: '627' } }
  ];

  private mockTyres: Tyre[] = [
    { id: 1, brand: 'Michelin', model: 'Pilot Sport 4S', size: '295/30 R21', price: 350, stock: 20, specs: { fuel: 'C', wet: 'A', noise: '71dB' } },
    { id: 2, brand: 'Pirelli', model: 'P Zero', size: '255/35 R19', price: 220, stock: 15, specs: { fuel: 'D', wet: 'A', noise: '72dB' } },
    { id: 3, brand: 'Continental', model: 'SportContact 7', size: '245/40 R18', price: 180, stock: 30, specs: { fuel: 'C', wet: 'A', noise: '72dB' } }
  ];

  private mockBookings: Booking[] = [
    { id: 1, customer_name: 'John Doe', contact: 'john@example.com', service_type: 'Full Service', date: '2023-10-15', status: 'pending' },
    { id: 2, customer_name: 'Jane Smith', contact: '07700900000', service_type: 'Tyre Fitting', date: '2023-10-16', status: 'approved' }
  ];

  constructor() {}

  getCars(): Observable<Car[]> {
    return this.http.get<Car[]>(`${this.apiUrl}/cars`).pipe(
      catchError(() => of(this.mockCars))
    );
  }

  getTyres(): Observable<Tyre[]> {
    return this.http.get<Tyre[]>(`${this.apiUrl}/tyres`).pipe(
      catchError(() => of(this.mockTyres))
    );
  }

  createBooking(booking: Booking): Observable<any> {
    return this.http.post(`${this.apiUrl}/bookings`, booking).pipe(
      catchError(() => {
        // Simulate success
        return of({ message: 'Booking created (Mock)' });
      })
    );
  }

  getBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/bookings`).pipe(
      catchError(() => of(this.mockBookings))
    );
  }

  updateBookingStatus(id: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/bookings/${id}`, { status }).pipe(
      catchError(() => of({ message: 'Updated (Mock)' }))
    );
  }

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      catchError(() => {
        if(credentials.username === 'admin' && credentials.password === 'admin') {
           return of({ token: 'mock_token', user: 'admin' });
        }
        return of(null); // Fail
      })
    );
  }
}
