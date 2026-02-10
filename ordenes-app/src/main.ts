import DataTable from "datatables.net-dt";
import "./style.css";
import { apiGetAntennas } from "./api/antennas.api";
import type { Antenna } from "./types/antenna.type";
import { hideAntennaOnMap, initMap, showAntennaOnMap } from "./map/map";

let antennas: Antenna[] = [];

// Inicializar mapa
initMap();

const tableElement = document.getElementById("antennasTable") as HTMLTableElement;
const loadingIndicator = document.getElementById("loading-indicator");

// Formatear estado con badge visual
function formatStatus(status: string): string {
  const statusLabels: Record<string, string> = {
    active: "Activa",
    maintenance: "Mantenimiento",
    out_of_service: "Fuera de servicio",
  };
  const label = statusLabels[status] || status;
  return `<span class="status-badge ${status}">${label}</span>`;
}

// Actualizar estadísticas del dashboard
function updateStats(): void {
  const total = antennas.length;
  const active = antennas.filter((a) => a.status === "active").length;
  const maintenance = antennas.filter((a) => a.status === "maintenance").length;
  const offline = antennas.filter((a) => a.status === "out_of_service").length;

  animateNumber("stat-total", total);
  animateNumber("stat-active", active);
  animateNumber("stat-maintenance", maintenance);
  animateNumber("stat-offline", offline);
}

// Animación de números
function animateNumber(elementId: string, target: number): void {
  const element = document.getElementById(elementId);
  if (!element) return;

  const duration = 800;
  const start = 0;
  const startTime = performance.now();

  function update(currentTime: number): void {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function (ease-out)
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (target - start) * easeOut);
    
    element!.textContent = current.toString();
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// Ocultar indicador de carga
function hideLoading(): void {
  if (loadingIndicator) {
    loadingIndicator.style.display = "none";
  }
}

// Mostrar indicador de carga
function showLoading(): void {
  if (loadingIndicator) {
    loadingIndicator.style.display = "flex";
  }
}

// Configurar DataTable
const antennasTable = new DataTable(tableElement, {
  data: antennas,
  columns: [
    { 
      title: "Nombre", 
      data: "name",
      render: (data: string) => `<strong>${data}</strong>`
    },
    { title: "Operador", data: "operator" },
    { title: "Tipo", data: "type" },
    { 
      title: "Estado", 
      data: "status",
      render: (data: string) => formatStatus(data)
    },
    { title: "Barrio", data: "neighborhood" },
    {
      title: "Acciones",
      data: null,
      orderable: false,
      render: (antenna: Antenna) => `
        <button class="action-btn show-btn" data-id="${antenna.id}">📍 Mostrar</button>
        <button class="action-btn hide-btn" data-id="${antenna.id}">✕ Ocultar</button>
      `,
    },
  ],
  language: {
    search: "Buscar:",
    lengthMenu: "Mostrar _MENU_ registros",
    info: "Mostrando _START_ a _END_ de _TOTAL_ antenas",
    infoEmpty: "Sin registros disponibles",
    infoFiltered: "(filtrado de _MAX_ registros totales)",
    paginate: {
      first: "Primero",
      last: "Último",
      next: "→",
      previous: "←",
    },
    zeroRecords: "No se encontraron antenas",
  },
  pageLength: 10,
  order: [[3, "asc"]], 
});

// Cargar antenas desde API
loadAntennas().catch((err: unknown) => {
  console.error("Error loading antennas:", err);
  hideLoading();
});

async function loadAntennas(): Promise<void> {
  showLoading();
  
  try {
    const remoteAntennas: Antenna[] = await apiGetAntennas();
    antennas = remoteAntennas;
    
    antennasTable.clear();
    antennasTable.rows.add(antennas);
    antennasTable.draw();
    
    updateStats();
  } finally {
    hideLoading();
  }
}

// Event delegation para botones de acción
tableElement.addEventListener("click", (e: MouseEvent) => {
  const target = e.target as HTMLElement;
  const id = target.getAttribute("data-id");
  if (!id) return;

  const antenna = antennas.find((item) => item.id === id);
  if (!antenna) return;

  if (target.classList.contains("show-btn")) {
    showAntennaOnMap(antenna);
  }

  if (target.classList.contains("hide-btn")) {
    hideAntennaOnMap(id);
  }
});
