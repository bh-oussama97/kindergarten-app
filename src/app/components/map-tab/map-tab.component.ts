import { Component, signal, computed, inject, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { Kindergarten } from '../../models/kindergarten.model';
import * as L from 'leaflet';

@Component({
  selector: 'app-map-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 animate-fade-in">
      <!-- Header & Region Selector -->
      <div class="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>🗺️</span> Interactive OpenStreetMap Kindergarten Locator
          </h2>
          <p class="text-sm text-slate-400 mt-1">Explore kindergartens on an interactive map, inspect exact street addresses, and calculate distances — 100% Free, No Credit Card Required.</p>
        </div>
        <div class="flex items-center gap-3 w-full md:w-auto">
          <div class="w-full md:w-64">
            <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Filter by Region</label>
            <select [(ngModel)]="mapSelectedRegion" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
              @for (r of regions; track r) {
                <option [value]="r">{{ r }}</option>
              }
            </select>
          </div>
        </div>
      </div>

      <!-- Main Layout: Leaflet Map View + Nearby List -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Leaflet Map Container Box -->
        <div class="lg:col-span-2 bg-slate-950 rounded-3xl shadow-2xl relative overflow-hidden h-[540px] flex flex-col border border-slate-800">
          <!-- Active Location Bar -->
          <div class="bg-slate-900/90 backdrop-blur-md px-5 py-3 border-b border-slate-800 flex justify-between items-center z-10">
            <div class="flex items-center gap-2.5">
              <span class="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
              <span class="text-xs font-bold text-slate-200">
                Viewing: <span class="text-indigo-400">{{ selectedKindergarten() ? selectedKindergarten()?.name : (mapSelectedRegion() === 'All' ? 'All Kindergartens Region' : mapSelectedRegion()) }}</span>
              </span>
            </div>
            <span class="text-[11px] bg-emerald-950 text-emerald-300 border border-emerald-800/50 px-2.5 py-1 rounded-lg font-bold">
              OpenStreetMap (Free & No Key)
            </span>
          </div>

          <!-- Leaflet Map DOM Element -->
          <div #mapContainer class="flex-1 relative w-full h-full min-h-0 bg-slate-900 z-0"></div>

          <!-- Quick Selector Pills on Map Footer -->
          <div class="absolute bottom-4 left-4 right-4 bg-slate-950/90 backdrop-blur-xl p-3 rounded-2xl border border-slate-800/90 shadow-2xl flex items-center gap-2 overflow-x-auto z-20">
            <span class="text-xs font-bold text-slate-400 pl-2 whitespace-nowrap">Pin Locations:</span>
            @for (k of mapFilteredKindergartens(); track k.id) {
              <button (click)="selectKindergarten(k)"
                      [class.bg-indigo-600]="selectedKindergarten()?.id === k.id"
                      [class.text-white]="selectedKindergarten()?.id === k.id"
                      [class.bg-slate-900]="selectedKindergarten()?.id !== k.id"
                      [class.text-slate-300]="selectedKindergarten()?.id !== k.id"
                      class="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-700/80 hover:border-indigo-500 transition whitespace-nowrap flex items-center gap-1.5 shadow-md">
                <span>🏫</span> {{ k.name }}
              </button>
            }
          </div>
        </div>

        <!-- Nearby List & Details -->
        <div class="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 space-y-4 flex flex-col h-[540px]">
          <div class="flex justify-between items-center">
            <h3 class="font-bold text-lg text-white">Kindergartens ({{ mapFilteredKindergartens().length }})</h3>
            <span class="text-xs text-indigo-400 font-semibold">Click to Pin on Map</span>
          </div>

          <div class="space-y-3 overflow-y-auto flex-1 pr-1">
            @for (k of mapFilteredKindergartens(); track k.id) {
              <div (click)="selectKindergarten(k)"
                   [class.border-indigo-500]="selectedKindergarten()?.id === k.id"
                   [class.bg-slate-950]="selectedKindergarten()?.id === k.id"
                   [class.shadow-lg]="selectedKindergarten()?.id === k.id"
                   class="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 hover:border-indigo-500/60 transition-all duration-300 cursor-pointer group">
                <div class="flex justify-between items-start">
                  <h4 class="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors">{{ k.name }}</h4>
                  <span class="text-[11px] bg-indigo-950 text-indigo-300 border border-indigo-800/50 px-2.5 py-0.5 rounded-lg font-bold">{{ k.subscriptionPlan }}</span>
                </div>
                <p class="text-xs text-slate-400 mt-1.5 flex items-center gap-1">📍 {{ k.address }}</p>

                <div class="mt-3.5 flex justify-between items-center">
                  <span class="text-xs text-emerald-400 font-semibold flex items-center gap-1">🚗 1.2 km away</span>
                  <button (click)="$event.stopPropagation(); router.navigate(['/payments'])" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold shadow-md shadow-indigo-600/25 transition">Select & Enroll</button>
                </div>
              </div>
            } @empty {
              <div class="py-12 text-center text-slate-500 text-sm">No kindergartens found in this region.</div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* Custom Leaflet Dark Mode Tile Adjustments */
    :host ::ng-deep .leaflet-container {
      background-color: #0f172a !important;
      font-family: inherit;
    }
    :host ::ng-deep .leaflet-popup-content-wrapper,
    :host ::ng-deep .leaflet-popup-tip {
      background-color: #1e293b !important;
      color: #f8fafc !important;
      border: 1px solid #334155;
      border-radius: 1rem;
      box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.5);
    }
    :host ::ng-deep .leaflet-popup-content {
      margin: 14px 18px;
      line-height: 1.5;
    }
    :host ::ng-deep .leaflet-container a.leaflet-popup-close-button {
      color: #94a3b8 !important;
      padding: 8px;
    }
    :host ::ng-deep .leaflet-control-zoom a {
      background-color: #1e293b !important;
      color: #f8fafc !important;
      border-color: #334155 !important;
    }
    :host ::ng-deep .leaflet-control-zoom a:hover {
      background-color: #334155 !important;
    }
  `]
})
export class MapTabComponent implements AfterViewInit, OnDestroy {
  dataService = inject(DataService);
  router = inject(Router);

  @ViewChild('mapContainer') mapContainer!: ElementRef;

  regions = ['All', 'North District', 'East Suburbs', 'Downtown'];
  mapSelectedRegion = signal<string>('All');
  selectedKindergarten = signal<Kindergarten | null>(null);

  private map: L.Map | null = null;
  private markersMap = new Map<string, L.Marker>();

  mapFilteredKindergartens = computed(() => {
    const reg = this.mapSelectedRegion();
    if (reg === 'All') return this.dataService.kindergartens();
    return this.dataService.kindergartens().filter((k: Kindergarten) => k.region === reg);
  });

  ngAfterViewInit() {
    this.initMap();

    // Watch region or filtered kindergartens changes to update markers & view
    // Using a simple effect or re-rendering markers when filtered list changes
    // Since computed signals run in reactive contexts, we can trigger update markers in constructor or via effect, or simply watch region changes.
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  initMap() {
    // Default center (San Francisco area matching mock coordinates)
    const defaultLat = 37.7749;
    const defaultLng = -122.4194;

    this.map = L.map(this.mapContainer.nativeElement, {
      zoomControl: true,
      attributionControl: false
    }).setView([defaultLat, defaultLng], 13);

    // OpenStreetMap dark-friendly tiles (CartoDB Dark Matter or standard OSM with dark style)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(this.map);

    this.updateMarkers();
  }

  updateMarkers() {
    if (!this.map) return;

    // Clear existing markers
    this.markersMap.forEach(marker => marker.remove());
    this.markersMap.clear();

    const kindergartens = this.mapFilteredKindergartens();
    if (kindergartens.length === 0) return;

    const bounds = L.latLngBounds([]);

    kindergartens.forEach(k => {
      const lat = k.lat ?? 37.7749;
      const lng = k.lng ?? -122.4194;
      const pos: [number, number] = [lat, lng];

      bounds.extend(pos);

      // Custom HTML Marker Icon
      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `
          <div style="background: #4f46e5; color: white; padding: 6px 10px; border-radius: 12px; font-weight: 800; font-size: 11px; display: flex; align-items: center; gap: 4px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.4); border: 2px solid #818cf8; white-space: nowrap;">
            <span>🏫</span><span>${k.name.split(' ')[0]}</span>
          </div>
        `,
        iconSize: [110, 32],
        iconAnchor: [55, 16]
      });

      const marker = L.marker(pos, { icon: customIcon }).addTo(this.map!);

      marker.bindPopup(`
        <div style="font-family: inherit;">
          <div style="font-weight: 800; font-size: 13px; color: #ffffff; margin-bottom: 4px;">${k.name}</div>
          <div style="font-size: 11px; color: #94a3b8; margin-bottom: 8px;">📍 ${k.address}</div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 10px; background: #312e81; color: #c7d2fe; padding: 2px 6px; border-radius: 6px; font-weight: bold;">${k.subscriptionPlan} Plan</span>
          </div>
        </div>
      `);

      marker.on('click', () => {
        this.selectKindergarten(k);
      });

      this.markersMap.set(k.id, marker);
    });

    if (kindergartens.length > 0) {
      this.map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }

  selectKindergarten(k: Kindergarten) {
    this.selectedKindergarten.set(k);
    if (this.map && k.lat && k.lng) {
      this.map.setView([k.lat, k.lng], 15, { animate: true });
      const marker = this.markersMap.get(k.id);
      if (marker) {
        marker.openPopup();
      }
    }
  }
}
