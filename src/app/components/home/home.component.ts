import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService, Car, Tyre, Booking } from '../../services/data.service';
import { GeminiService } from '../../services/gemini.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen pb-20 relative overflow-hidden">
      <!-- Nav -->
      <nav class="fixed top-0 w-full z-50 glass-panel border-b-0 border-white/5">
        <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-[#E30613] transform rotate-45"></div>
            <h1 class="text-2xl font-bold tracking-wider font-heading uppercase text-white">Alexis<span class="text-[#E30613]">Autos</span></h1>
          </div>
          <div class="hidden md:flex items-center gap-8 text-sm tracking-widest font-medium text-gray-400">
            <a href="#" class="hover:text-white transition-colors" (click)="$event.preventDefault(); scrollTo('cars')">INVENTORY</a>
            <a href="#" class="hover:text-white transition-colors" (click)="$event.preventDefault(); scrollTo('tyres')">TYRES</a>
            <a href="#" class="hover:text-white transition-colors" (click)="$event.preventDefault(); scrollTo('services')">SERVICES</a>
            <button (click)="openBooking()" class="bg-white text-black px-6 py-2 font-bold hover:bg-[#E30613] hover:text-white transition-all duration-300">
              BOOK SERVICE
            </button>
            <a href="/admin" class="text-xs opacity-50 hover:opacity-100">ADMIN</a>
          </div>
        </div>
      </nav>

      <!-- Hero -->
      <header class="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div class="absolute inset-0 bg-black">
          <img src="https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2070&auto=format&fit=crop" class="w-full h-full object-cover opacity-40">
          <div class="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent"></div>
          <div class="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-transparent"></div>
        </div>
        
        <div class="relative z-10 text-center px-4">
          <h2 class="text-[#E30613] tracking-[0.5em] text-sm md:text-base mb-4 font-bold animate-pulse">EST. 2024 LONDON</h2>
          <h1 class="text-5xl md:text-8xl font-black font-heading mb-6 text-white leading-tight">
            PERFORMANCE<br>
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-gray-500 to-white">REDEFINED</span>
          </h1>
          <p class="text-gray-400 max-w-2xl mx-auto mb-10 text-sm md:text-lg leading-relaxed">
            The premiere destination for luxury vehicle maintenance, high-performance tyres, and exclusive automotive sales.
          </p>
          <div class="flex flex-col md:flex-row gap-4 justify-center">
             <button (click)="scrollTo('cars')" class="border border-white/20 hover:border-[#E30613] hover:bg-[#E30613]/10 text-white px-8 py-4 tracking-widest text-sm font-bold transition-all">
              VIEW SHOWROOM
            </button>
            <button (click)="openBooking()" class="bg-[#E30613] hover:bg-red-700 text-white px-8 py-4 tracking-widest text-sm font-bold shadow-[0_0_30px_rgba(227,6,19,0.3)] transition-all">
              BOOK APPOINTMENT
            </button>
          </div>
        </div>
      </header>

      <!-- Brands Ticker -->
      <div class="border-y border-white/5 bg-white/5 py-8 overflow-hidden relative">
        <div class="flex justify-around items-center opacity-30 grayscale hover:grayscale-0 transition-all duration-500">
          <span class="text-2xl font-heading font-bold">PORSCHE</span>
          <span class="text-2xl font-heading font-bold">AUDI</span>
          <span class="text-2xl font-heading font-bold">MERCEDES-AMG</span>
          <span class="text-2xl font-heading font-bold">MICHELIN</span>
          <span class="text-2xl font-heading font-bold">PIRELLI</span>
        </div>
      </div>

      <!-- Inventory Section -->
      <section id="cars" class="py-24 px-6 max-w-7xl mx-auto">
         <div class="flex justify-between items-end mb-12 border-b border-white/10 pb-6">
            <div>
              <h3 class="text-[#E30613] text-sm tracking-widest font-bold mb-2">SHOWROOM</h3>
              <h2 class="text-4xl font-heading text-white">Current Inventory</h2>
            </div>
            <button class="hidden md:block text-gray-400 hover:text-white text-sm">VIEW ALL STOCK &rarr;</button>
         </div>

         <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (car of cars(); track car.id) {
              <div class="group relative cursor-pointer" (click)="viewCar(car)">
                 <div class="overflow-hidden h-64 w-full relative">
                    <img [src]="car.image" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                    <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <span class="border border-white px-6 py-2 text-white text-sm tracking-widest hover:bg-white hover:text-black transition-colors">VIEW DETAILS</span>
                    </div>
                 </div>
                 <div class="bg-[#0A0A0A] p-6 border border-white/5 group-hover:border-[#E30613]/50 transition-colors">
                    <div class="flex justify-between items-start mb-2">
                       <h3 class="text-xl font-bold text-white">{{car.make}} {{car.model}}</h3>
                       <span class="text-[#E30613] font-mono text-sm">{{car.year}}</span>
                    </div>
                    <p class="text-gray-500 text-sm mb-4 line-clamp-2">{{car.description}}</p>
                    <div class="flex justify-between items-center pt-4 border-t border-white/5">
                       <span class="text-xl text-white font-heading">£{{car.price.toLocaleString()}}</span>
                       <span class="text-xs text-gray-500 uppercase">Available</span>
                    </div>
                 </div>
              </div>
            }
         </div>
      </section>

      <!-- Tyre Finder -->
      <section id="tyres" class="py-24 bg-[#080808] relative">
        <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
        <div class="max-w-7xl mx-auto px-6 relative z-10">
           <div class="flex flex-col md:flex-row gap-12 items-center">
              <div class="w-full md:w-1/3">
                 <h3 class="text-[#E30613] text-sm tracking-widest font-bold mb-2">TYRE CENTER</h3>
                 <h2 class="text-4xl font-heading text-white mb-6">Precision Rubber</h2>
                 <p class="text-gray-400 mb-8 leading-relaxed">
                   We stock only the finest compounds from Michelin, Pirelli, and Continental. 
                   Ensure your vehicle performs at its peak with the correct specification.
                 </p>
                 
                 <div class="glass-panel p-6">
                    <label class="block text-xs text-gray-500 mb-2 uppercase tracking-wide">Enter Registration</label>
                    <div class="flex">
                       <div class="bg-[#FFCC00] w-4 h-12 rounded-l flex items-center justify-center">
                          <span class="text-black font-bold text-xs transform -rotate-90 block">GB</span>
                       </div>
                       <input type="text" placeholder="AB24 XYZ" class="w-full bg-white text-black font-heading font-bold text-center text-xl outline-none uppercase tracking-widest h-12 rounded-r px-4 placeholder-gray-300">
                    </div>
                    <button class="w-full mt-4 bg-[#222] hover:bg-[#333] text-white py-3 text-sm font-bold transition-colors">FIND TYRES</button>
                 </div>
              </div>

              <div class="w-full md:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6">
                 @for (tyre of tyres(); track tyre.id) {
                    <div class="glass-panel p-6 hover:bg-white/5 transition-colors border-l-2 border-l-transparent hover:border-l-[#E30613]">
                       <div class="flex justify-between mb-4">
                          <div>
                             <h4 class="text-white font-bold text-lg">{{tyre.brand}}</h4>
                             <p class="text-gray-400 text-sm">{{tyre.model}}</p>
                          </div>
                          <div class="text-right">
                             <div class="text-[#E30613] font-mono">{{tyre.size}}</div>
                             @if (tyre.stock > 0) {
                               <div class="text-xs text-green-500 mt-1">In Stock ({{tyre.stock}})</div>
                             }
                          </div>
                       </div>
                       
                       <!-- Tyre Labels -->
                       <div class="flex gap-2 mb-4">
                          <div class="bg-white/5 px-2 py-1 rounded text-xs text-gray-300 flex items-center gap-1" title="Fuel Efficiency">
                             <span>⛽</span> {{tyre.specs.fuel}}
                          </div>
                          <div class="bg-white/5 px-2 py-1 rounded text-xs text-gray-300 flex items-center gap-1" title="Wet Grip">
                             <span>🌧</span> {{tyre.specs.wet}}
                          </div>
                           <div class="bg-white/5 px-2 py-1 rounded text-xs text-gray-300 flex items-center gap-1" title="Noise">
                             <span>🔊</span> {{tyre.specs.noise}}
                          </div>
                       </div>

                       <div class="flex justify-between items-center">
                          <span class="text-white font-bold text-xl">£{{tyre.price}}</span>
                          <button class="text-xs border border-gray-600 hover:border-white text-white px-4 py-2 rounded-full transition-colors">ADD TO QUOTE</button>
                       </div>
                    </div>
                 }
              </div>
           </div>
        </div>
      </section>

      <!-- Services -->
      <section id="services" class="py-24 max-w-7xl mx-auto px-6">
         <div class="text-center mb-16">
            <h3 class="text-[#E30613] text-sm tracking-widest font-bold mb-2">WORKSHOP</h3>
            <h2 class="text-4xl font-heading text-white">Master Technicians</h2>
         </div>

         <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div class="glass-panel p-10 hover:translate-y-[-5px] transition-transform duration-300">
               <div class="w-16 h-16 rounded-full bg-[#E30613]/10 flex items-center justify-center mx-auto mb-6 text-[#E30613] text-2xl">
                  ⚙️
               </div>
               <h3 class="text-xl font-bold text-white mb-4">Servicing</h3>
               <p class="text-gray-400 text-sm leading-relaxed mb-6">Manufacturer approved servicing for Audi, Porsche, and Mercedes using genuine parts.</p>
               <button (click)="openBooking()" class="text-[#E30613] text-sm font-bold hover:underline">BOOK NOW</button>
            </div>
             <div class="glass-panel p-10 hover:translate-y-[-5px] transition-transform duration-300">
               <div class="w-16 h-16 rounded-full bg-[#E30613]/10 flex items-center justify-center mx-auto mb-6 text-[#E30613] text-2xl">
                  🔧
               </div>
               <h3 class="text-xl font-bold text-white mb-4">Diagnostics</h3>
               <p class="text-gray-400 text-sm leading-relaxed mb-6">State of the art diagnostic equipment to identify and resolve complex electrical issues.</p>
               <button (click)="openBooking()" class="text-[#E30613] text-sm font-bold hover:underline">BOOK NOW</button>
            </div>
             <div class="glass-panel p-10 hover:translate-y-[-5px] transition-transform duration-300">
               <div class="w-16 h-16 rounded-full bg-[#E30613]/10 flex items-center justify-center mx-auto mb-6 text-[#E30613] text-2xl">
                  🏎
               </div>
               <h3 class="text-xl font-bold text-white mb-4">Performance</h3>
               <p class="text-gray-400 text-sm leading-relaxed mb-6">Stage 1 & 2 remaps, exhaust fitting, and suspension upgrades for track preparation.</p>
               <button (click)="openBooking()" class="text-[#E30613] text-sm font-bold hover:underline">BOOK NOW</button>
            </div>
         </div>
      </section>

      <!-- Chat Widget -->
      <div class="fixed bottom-6 right-6 z-40 flex flex-col items-end">
         @if (showChat()) {
           <div class="mb-4 w-80 md:w-96 glass-panel rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[500px]">
              <div class="bg-[#111] p-4 border-b border-white/10 flex justify-between items-center">
                 <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-[#E30613] flex items-center justify-center text-white font-bold text-xs">AI</div>
                    <span class="font-bold text-white">Alexis Assistant</span>
                 </div>
                 <button (click)="toggleChat()" class="text-gray-400 hover:text-white">&times;</button>
              </div>
              <div class="p-4 flex-1 overflow-y-auto space-y-4 bg-black/80 h-80">
                 <div class="flex gap-3">
                    <div class="w-6 h-6 rounded-full bg-[#E30613] flex-shrink-0"></div>
                    <div class="bg-[#222] p-3 rounded-lg rounded-tl-none text-sm text-gray-200">
                       Hello. I am Alexis. How can I assist with your vehicle today?
                    </div>
                 </div>
                 @for (msg of chatMessages(); track $index) {
                   <div class="flex gap-3" [class.flex-row-reverse]="msg.role === 'user'">
                      <div class="w-6 h-6 rounded-full flex-shrink-0" [class.bg-white]="msg.role === 'user'" [class.bg-[#E30613]]="msg.role === 'bot'"></div>
                      <div class="p-3 rounded-lg text-sm max-w-[80%]" 
                         [class.bg-[#E30613]]="msg.role === 'user'" 
                         [class.text-white]="msg.role === 'user'"
                         [class.rounded-tr-none]="msg.role === 'user'"
                         [class.bg-[#222]]="msg.role === 'bot'"
                         [class.text-gray-200]="msg.role === 'bot'"
                         [class.rounded-tl-none]="msg.role === 'bot'">
                         {{msg.text}}
                      </div>
                   </div>
                 }
                 @if (isTyping()) {
                    <div class="flex gap-3">
                       <div class="w-6 h-6 rounded-full bg-[#E30613] flex-shrink-0"></div>
                       <div class="bg-[#222] p-3 rounded-lg rounded-tl-none text-sm text-gray-400">
                          Processing...
                       </div>
                    </div>
                 }
              </div>
              <div class="p-3 bg-[#111] border-t border-white/10">
                 <form (submit)="sendMessage($event)" class="flex gap-2">
                    <input type="text" [formControl]="chatInput" placeholder="Ask about tyres, service..." class="flex-1 bg-[#222] border-none rounded px-3 py-2 text-white text-sm focus:ring-1 focus:ring-[#E30613]">
                    <button type="submit" class="bg-[#E30613] text-white px-3 py-2 rounded hover:bg-red-700">
                       &rarr;
                    </button>
                 </form>
              </div>
           </div>
         }
         <button (click)="toggleChat()" class="w-14 h-14 bg-[#E30613] rounded-full flex items-center justify-center text-white shadow-[0_0_20px_rgba(227,6,19,0.5)] hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
         </button>
      </div>

      <!-- Booking Modal -->
      @if (showBooking()) {
         <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div class="bg-[#111] w-full max-w-lg border border-white/10 shadow-2xl relative animate-[fadeIn_0.3s_ease-out]">
               <button (click)="showBooking.set(false)" class="absolute top-4 right-4 text-gray-400 hover:text-white">&times;</button>
               
               <div class="p-8 border-b border-white/10">
                  <h3 class="text-2xl font-heading font-bold text-white mb-1">Book Service</h3>
                  <p class="text-gray-500 text-sm">Our team will confirm your appointment shortly.</p>
               </div>
               
               <form [formGroup]="bookingForm" (ngSubmit)="submitBooking()" class="p-8 space-y-6">
                  <div>
                     <label class="block text-gray-400 text-xs uppercase font-bold mb-2">Full Name</label>
                     <input formControlName="customer_name" type="text" class="w-full bg-[#050505] border border-white/10 p-3 text-white focus:border-[#E30613] outline-none transition-colors">
                  </div>
                   <div>
                     <label class="block text-gray-400 text-xs uppercase font-bold mb-2">Contact Number/Email</label>
                     <input formControlName="contact" type="text" class="w-full bg-[#050505] border border-white/10 p-3 text-white focus:border-[#E30613] outline-none transition-colors">
                  </div>
                  <div class="grid grid-cols-2 gap-4">
                     <div>
                        <label class="block text-gray-400 text-xs uppercase font-bold mb-2">Service Type</label>
                        <select formControlName="service_type" class="w-full bg-[#050505] border border-white/10 p-3 text-white focus:border-[#E30613] outline-none transition-colors">
                           <option>Full Service</option>
                           <option>Interim Service</option>
                           <option>Tyre Fitting</option>
                           <option>Diagnostics</option>
                           <option>MOT</option>
                        </select>
                     </div>
                     <div>
                        <label class="block text-gray-400 text-xs uppercase font-bold mb-2">Preferred Date</label>
                        <input formControlName="date" type="date" class="w-full bg-[#050505] border border-white/10 p-3 text-white focus:border-[#E30613] outline-none transition-colors">
                     </div>
                  </div>
                  
                  <button type="submit" [disabled]="bookingForm.invalid" class="w-full bg-[#E30613] hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 tracking-widest transition-colors">
                     CONFIRM REQUEST
                  </button>
               </form>
            </div>
         </div>
      }
      
      <!-- Footer -->
      <footer class="bg-black py-12 border-t border-white/10 mt-12">
        <div class="max-w-7xl mx-auto px-6 text-center">
            <p class="text-gray-500 text-sm">&copy; 2024 Alexis Autos Limited. All rights reserved.</p>
        </div>
      </footer>
    </div>
  `
})
export class HomeComponent implements OnInit {
  private dataService = inject(DataService);
  private geminiService = inject(GeminiService);
  // Fix: Explicitly type FormBuilder to prevent 'unknown' errors
  private fb: FormBuilder = inject(FormBuilder);

  cars = signal<Car[]>([]);
  tyres = signal<Tyre[]>([]);
  
  showBooking = signal(false);
  showChat = signal(false);
  isTyping = signal(false);
  
  chatInput = this.fb.control('');
  chatMessages = signal<{role: 'user' | 'bot', text: string}[]>([]);

  bookingForm: FormGroup = this.fb.group({
    customer_name: ['', Validators.required],
    contact: ['', Validators.required],
    service_type: ['Full Service', Validators.required],
    date: ['', Validators.required]
  });

  ngOnInit() {
    this.dataService.getCars().subscribe(data => this.cars.set(data));
    this.dataService.getTyres().subscribe(data => this.tyres.set(data));
  }

  scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  openBooking() {
    this.showBooking.set(true);
  }

  submitBooking() {
    if (this.bookingForm.valid) {
      this.dataService.createBooking(this.bookingForm.value).subscribe(() => {
        alert('Booking request received. We will contact you shortly.');
        this.showBooking.set(false);
        this.bookingForm.reset({ service_type: 'Full Service' });
      });
    }
  }

  viewCar(car: Car) {
    // Simple alert for now, could be a modal
    alert(`Enquire about ${car.make} ${car.model}?\nPrice: £${car.price}\nSpec: ${car.specs.engine}, ${car.specs.hp} HP`);
  }

  toggleChat() {
    this.showChat.update(v => !v);
  }

  async sendMessage(e: Event) {
    e.preventDefault();
    const text = this.chatInput.value?.trim();
    if (!text) return;

    // Add user message
    this.chatMessages.update(msgs => [...msgs, { role: 'user', text }]);
    this.chatInput.setValue('');
    this.isTyping.set(true);

    // Get AI response
    const response = await this.geminiService.chat(text);
    
    this.chatMessages.update(msgs => [...msgs, { role: 'bot', text: response }]);
    this.isTyping.set(false);
  }
}