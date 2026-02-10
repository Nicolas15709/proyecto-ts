# Monitoreo de Antenas en Guayaquil

Aplicaci&oacute;n web en TypeScript (Vanilla) para consumir datos de antenas desde MockAPI, mostrarlos en una tabla interactiva y visualizar ubicaciones en un mapa de Mapbox.

## C&oacute;mo ejecutar

1. Instalar dependencias:

```bash
npm install
```

2. Ejecutar en modo desarrollo:

```bash
npm run dev
```

## Estructura principal

- `src/api/antennas.api.ts`
  - Maneja el `fetch` a la API y valida la respuesta.
- `src/types/antenna.type.ts`
  - Tipos y validaci&oacute;n con Zod para la entidad Antenna.
- `src/map/map.ts`
  - Inicializa Mapbox y administra markers/popup.
- `src/main.ts`
  - Orquesta la carga de datos, DataTables y eventos de botones.
- `index.html`
  - Layout principal, tabla y mapa.

## Funcionalidad clave

- **Fetch de datos** desde `https://6823c58065ba05803397d6df.mockapi.io/api/v1/antennas`.
- **DataTables** para presentar antenas con botones "Show Location" y "Hide Location".
- **Mapbox** centrado en Guayaquil con markers y popups informativos.
