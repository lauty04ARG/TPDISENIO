# SIGRI — Sistema de Gestión de Riesgo de Inundaciones con Integración GIS

Aplicación web desarrollada para el TP Campo de **Diseño de Sistemas** (UTN Facultad Regional La Plata — Comisión 32).

## Estructura del Proyecto

```text
sigri-web/
├── src/
│   ├── components/
│   │   ├── admin/            # Módulos del Panel Administrador
│   │   │   ├── AlertasModule.jsx
│   │   │   ├── MedicionesModule.jsx
│   │   │   ├── RefugiosModule.jsx
│   │   │   ├── SensoresModule.jsx
│   │   │   ├── UmbralesModule.jsx
│   │   │   └── ZonasModule.jsx
│   │   ├── AdminLayout.jsx   # Navegación y barra superior del Administrador
│   │   ├── LoginView.jsx     # Acceso Público libre y Login Administrador
│   │   ├── PublicUserView.jsx# Vista Usuario (PC y Mobile)
│   │   └── SigriMap.jsx      # Mapa interactivo Leaflet + OpenStreetMap
│   ├── store/
│   │   └── sigriStore.jsx    # Estado reactivo, simulación y BroadcastChannel
│   └── utils/
│       ├── exportCsv.js      # Exportación de reportes CSV
│       └── geo.js            # Cálculo de radio y distancia geodésica (Haversine)
├── Dockerfile                # Build multi-stage (Node + Nginx)
├── docker-compose.yml        # Levanta el servicio en el puerto 8080
└── nginx.conf                # Configuración SPA para producción
```

---

## Cómo ejecutarlo

### Opción 1: Con Docker (Recomendado para compartir)
Requisitos: [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
docker compose up --build
```
Luego abrí en el navegador: **http://localhost:8080**

### Opción 2: Sin Docker (Modo desarrollo)
Requisitos: Node.js 20+.

```bash
npm install
npm run dev
```
Luego abrí en el navegador: **http://localhost:5173**

> **Tip para probar en red local (desde celulares en el aula):**
> Tanto en Docker (`:8080`) como en Vite (`:5173`, configurado con `host: true`), tus compañeros conectados al mismo Wi-Fi pueden entrar usando `http://<TU_IP_LOCAL>:8080` (o `:5173`).

---

## Credenciales de Demo

* **Vista Usuario Público:** Acceso directo sin contraseña desde el botón *"Ingresar al Mapa en Tiempo Real"*.
* **Panel Administrador:** `admin@sigri.gob.ar` / `admin123` (precargadas en pantalla).

## Funcionalidades cubiertas
* **Zonas de Riesgo circulares:** Coordenada central, diámetro y radio calculado automáticamente + asociación manual de sensores.
* **Sensores:** Alta, edición, baja, búsqueda/filtros y los 5 estados operativos (`Activo`, `Inactivo`, `En mantenimiento`, `Desconectado`, `Baja`).
* **Simulación:** Carga manual de mediciones y **Job Automático** periódico para sensores activos.
* **Umbrales:** Límites mínimos y máximos por zona y tipo de sensor (sin alterar alertas históricas).
* **Alertas:** Generación automática al superar umbrales + gestión de los 5 estados (`Activa`, `En análisis`, `Atendida`, `Cerrada`, `Descartada`).
* **Refugios:** Catálogo puramente informativo en el mapa (sin lógica de evacuación).
* **GIS (OpenStreetMap + Leaflet):** Capas activables/desactivables, coordenadas en vivo, GPS del usuario y botón de actualización.
