import type { Antenna } from "../types/antenna.type";

type LngLat = [number, number];

// Opciones de configuración del mapa (tipo de datos)
type MapOptions = {
  container: string;
  style: string;
  center: LngLat;
  zoom: number;
};

type PopupOptions = {
  closeButton?: boolean;
  closeOnClick?: boolean;
  offset?: number;
};

type MapboxPopup = {
  setHTML: (html: string) => MapboxPopup;
  addTo: (map: MapboxMap) => MapboxPopup;
  remove: () => void;
};

type MarkerOptions = {
  color?: string;
  scale?: number;
};

type MapboxMarker = {
  setLngLat: (lngLat: LngLat) => MapboxMarker;
  setPopup: (popup: MapboxPopup) => MapboxMarker;
  addTo: (map: MapboxMap) => MapboxMarker;
  remove: () => void;
  getElement: () => HTMLElement;
};

type MapboxMap = {
  remove: () => void;
  flyTo: (options: { center: LngLat; zoom: number; duration?: number }) => void;
};

declare const mapboxgl: {
  accessToken: string;
  Map: new (options: MapOptions) => MapboxMap;
  Marker: new (options?: MarkerOptions) => MapboxMarker;
  Popup: new (options?: PopupOptions) => MapboxPopup;
};

const GUAYAQUIL_CENTER: LngLat = [-79.922359, -2.170998];
// Token de acceso de Mapbox (necesario para que funcione el mapa)
const MAPBOX_TOKEN =
  "pk.eyJ1IjoiYW5kcmVzeGF2aWVyOTkiLCJhIjoiY20zbWUyMWdqMTFzZDJrcHhidjlhZjFwaCJ9.JxyJSYQBmQI77epaw4xUaQ";

const STATUS_COLORS: Record<string, string> = {
  active: "#48bb78",
  maintenance: "#ecc94b",
  out_of_service: "#fc8181",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activa",
  maintenance: "Mantenimiento",
  out_of_service: "Fuera de servicio",
};

// Variable global para guardar la instancia del mapa
let map: MapboxMap | null = null;

// Caché para guardar marcadores y popups creados (evita recrearlos)
const markersById: Map<string, MapboxMarker> = new Map();
const popupsById: Map<string, MapboxPopup> = new Map();

// Función principal para inicializar el mapa
export function initMap(): void {
  mapboxgl.accessToken = MAPBOX_TOKEN;
  // Crea el mapa en el contenedor con id 'map'
  map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/dark-v11", // Estilo oscuro moderno
    center: GUAYAQUIL_CENTER,
    zoom: 11,
  });
}

function getMarkerColor(status: string): string {
  return STATUS_COLORS[status] || "#667eea";
}

function getStatusLabel(status: string): string {
  return STATUS_LABELS[status] || status;
}

// Genera el HTML del popup con la información de la antena
function createPopupContent(antenna: Antenna): string {
  const statusColor = getMarkerColor(antenna.status);
  const statusLabel = getStatusLabel(antenna.status);

  return `
    <div class="popup">
      <div class="popup-title">${antenna.name}</div>
      <div class="popup-row">
        <span class="popup-label">Operador</span>
        <span class="popup-value">${antenna.operator}</span>
      </div>
      <div class="popup-row">
        <span class="popup-label">Tipo</span>
        <span class="popup-value">${antenna.type}</span>
      </div>
      <div class="popup-row">
        <span class="popup-label">Estado</span>
        <span class="popup-value" style="color: ${statusColor}">${statusLabel}</span>
      </div>
      <div class="popup-row">
        <span class="popup-label">Potencia</span>
        <span class="popup-value">${antenna.powerKw} kW</span>
      </div>
      <div class="popup-row">
        <span class="popup-label">Altura</span>
        <span class="popup-value">${antenna.heightMts} m</span>
      </div>
      <div class="popup-row">
        <span class="popup-label">Barrio</span>
        <span class="popup-value">${antenna.neighborhood}</span>
      </div>
    </div>
  `.trim();
}

// Muestra una antena en el mapa (o centra si ya existe)
export function showAntennaOnMap(antenna: Antenna): void {
  if (!map) return;


  const existing = markersById.get(antenna.id);
  if (existing) {
    existing.addTo(map); // Asegura que esté visible
    
    map.flyTo({
      center: [antenna.longitude, antenna.latitude],
      zoom: 14,
      duration: 1500,
    });
    return; // Sale de la función, no crea nada nuevo
  }

  
  const markerColor = getMarkerColor(antenna.status);

  // Crea el popup (la ventanita de información)
  const popup = new mapboxgl.Popup({
    closeButton: false,
    closeOnClick: false,
    offset: 25,
  }).setHTML(createPopupContent(antenna));

  // Crea el marcador visual (el pin)
  const marker = new mapboxgl.Marker({
    color: markerColor,
    scale: 0.9,
  })
    .setLngLat([antenna.longitude, antenna.latitude])
    .setPopup(popup)
    .addTo(map);

  const markerEl = marker.getElement();

  markerEl.style.opacity = "0";
  markerEl.style.transform = "scale(0.5)";
  markerEl.style.transition = "all 0.3s ease";

  setTimeout(() => {
    markerEl.style.opacity = "1";
    markerEl.style.transform = "scale(1)";
  }, 50);

  
  // Agrega eventos de mouse para mostrar/ocultar el popup
  markerEl.addEventListener("mouseenter", () => popup.addTo(map!));
  markerEl.addEventListener("mouseleave", () => popup.remove());

 
  markersById.set(antenna.id, marker);
  popupsById.set(antenna.id, popup);

  // Centrar mapa en la nueva antena con animación
  map.flyTo({
    center: [antenna.longitude, antenna.latitude],
    zoom: 14,
    duration: 1500,
  });
}

// Oculta una antena del mapa (con animación de salida)
export function hideAntennaOnMap(antennaId: string): void {
  const marker = markersById.get(antennaId);
  const popup = popupsById.get(antennaId);

  if (popup) popup.remove();

  if (marker) {
    const markerEl = marker.getElement();
    // Animación de salida (fade out)
    markerEl.style.opacity = "0";
    markerEl.style.transform = "scale(0.5)";

    // Espera a que termine la animación para eliminarlo del DOM
    setTimeout(() => {
      marker.remove();
    }, 300);
  }
}
