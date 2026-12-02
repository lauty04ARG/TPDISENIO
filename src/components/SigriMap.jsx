import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, LocateFixed, RefreshCw } from 'lucide-react';
import { calcularRadio } from '../utils/geo';

const COLOR_RIESGO = {
  Crítico: '#dc2626',
  Alto: '#ea580c',
  Medio: '#d97706',
  Bajo: '#16a34a',
};

const COLOR_SENSOR = {
  Activo: '#16a34a',
  Inactivo: '#64748b',
  'En mantenimiento': '#d97706',
  Desconectado: '#475569',
  Baja: '#94a3b8',
};

export default function SigriMap({
  zonas = [],
  sensores = [],
  refugios = [],
  alertas = [],
  mediciones = [],
  userLocation = null,
  focusCoords = null,
  showSensorsDefault = true,
  isPublic = false,
  onRefresh,
  onRequestGps,
  onSelectAlerta,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef({
    zonas: L.layerGroup(),
    sensores: L.layerGroup(),
    refugios: L.layerGroup(),
    alertas: L.layerGroup(),
    usuario: L.layerGroup(),
  });

  const [capas, setCapas] = useState({
    zonas: true,
    sensores: showSensorsDefault,
    refugios: true,
    alertas: true,
  });
  const [panelCapasAbierto, setPanelCapasAbierto] = useState(false);
  const [coordsHover, setCoordsHover] = useState({ lat: -34.9035, lng: -57.9378 });

  // Inicializar mapa OpenStreetMap
  useEffect(() => {
    if (mapRef.current || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-34.9035, -57.9378], // UTN FRLP
      zoom: 14,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    Object.values(layersRef.current).forEach((lg) => lg.addTo(map));

    map.on('mousemove', (e) => {
      setCoordsHover({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Centrar cuando cambia focusCoords
  useEffect(() => {
    if (mapRef.current && focusCoords) {
      mapRef.current.flyTo([focusCoords.lat, focusCoords.lng], focusCoords.zoom || 15, {
        duration: 0.7,
      });
    }
  }, [focusCoords]);

  // Sincronizar capas visibles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    ['zonas', 'sensores', 'refugios', 'alertas'].forEach((key) => {
      const lg = layersRef.current[key];
      if (capas[key]) {
        if (!map.hasLayer(lg)) lg.addTo(map);
      } else {
        if (map.hasLayer(lg)) map.removeLayer(lg);
      }
    });
  }, [capas]);

  // Redibujar elementos cuando cambian los datos
  useEffect(() => {
    const { zonas: lz, sensores: ls, refugios: lr, alertas: la, usuario: lu } = layersRef.current;
    lz.clearLayers();
    ls.clearLayers();
    lr.clearLayers();
    la.clearLayers();
    lu.clearLayers();

    // 1. Zonas de Riesgo (Círculos)
    zonas.forEach((z) => {
      const color = COLOR_RIESGO[z.nivelRiesgo] || '#0284c7';
      const radio = calcularRadio(z.diametro);
      const circle = L.circle([z.lat, z.lng], {
        radius: radio,
        color,
        weight: 2,
        fillColor: color,
        fillOpacity: 0.18,
      });
      circle.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:190px">
          <strong style="font-size:13px;color:#0f172a">${z.nombre}</strong><br/>
          <span style="font-size:11.5px;color:${color};font-weight:700">Riesgo ${z.nivelRiesgo}</span> ·
          <span style="font-size:11.5px;color:#475569">Radio ${radio} m</span>
          <p style="margin:6px 0 0;font-size:12px;color:#475569">${z.descripcion}</p>
        </div>`
      );
      circle.addTo(lz);
    });

    // 2. Sensores
    sensores.forEach((s) => {
      const color = COLOR_SENSOR[s.estado] || '#64748b';
      const ultima = mediciones.find((m) => m.sensorId === s.id);
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:28px;height:28px;border-radius:50%;background:${color};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:700;">S</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const marker = L.marker([s.lat, s.lng], { icon });
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:180px">
          <strong style="font-size:13px">${s.codigo}</strong> · <span style="color:${color};font-weight:600;font-size:12px">${s.estado}</span><br/>
          <span style="font-size:11.5px;color:#64748b">${s.tipo}</span><br/>
          <span style="font-size:11.5px;color:#475569">${s.ubicacion || ''}</span>
          ${
            ultima
              ? `<div style="margin-top:6px;padding:4px 8px;background:#f1f5f9;border-radius:6px;font-size:12px">Última: <strong>${ultima.valor} ${ultima.unidad}</strong></div>`
              : ''
          }
        </div>`
      );
      marker.addTo(ls);
    });

    // 3. Refugios (Informativos)
    refugios.forEach((r) => {
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:28px;height:28px;border-radius:8px;background:#006494;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:700;">R</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const marker = L.marker([r.lat, r.lng], { icon });
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:190px">
          <strong style="font-size:13px;color:#0f172a">${r.nombre}</strong><br/>
          <span style="font-size:11px;color:#0284c7;font-weight:600">Punto de Refugio (Informativo)</span>
          <p style="margin:6px 0 0;font-size:12px;color:#475569">${r.descripcion}</p>
        </div>`
      );
      marker.addTo(lr);
    });

    // 4. Alertas Activas
    const alertasActivas = alertas.filter((a) => a.estado === 'Activa' || a.estado === 'En análisis');
    alertasActivas.forEach((a) => {
      const zona = zonas.find((z) => z.id === a.zonaId);
      if (!zona) return;
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:32px;height:32px;border-radius:50%;background:#dc2626;border:3px solid #fecaca;box-shadow:0 0 0 4px rgba(220,38,38,0.25);display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:800;">!</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      const marker = L.marker([zona.lat, zona.lng], { icon });
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:200px">
          <strong style="font-size:12.5px;color:#dc2626">ALERTA ${a.estado.toUpperCase()}</strong><br/>
          <strong style="font-size:13px;color:#0f172a">${zona.nombre}</strong><br/>
          <span style="font-size:12px;color:#334155">Sensor ${a.sensorId}: <strong>${a.valorDetectado}</strong></span>
          <p style="margin:4px 0 0;font-size:11.5px;color:#64748b">${a.descripcion}</p>
        </div>`
      );
      if (onSelectAlerta) {
        marker.on('click', () => onSelectAlerta(a));
      }
      marker.addTo(la);
    });

    // 5. Ubicación del usuario (GPS)
    if (userLocation) {
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:18px;height:18px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 5px rgba(37,99,235,0.28);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      L.marker([userLocation.lat, userLocation.lng], { icon })
        .bindPopup('<strong>Tu ubicación actual</strong>')
        .addTo(lu);
    }
  }, [zonas, sensores, refugios, alertas, mediciones, userLocation, onSelectAlerta]);

  const toggleCapa = (key) => setCapas((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 380 }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      {/* Controles superiores derechos: Refresh, GPS, Capas GIS */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          {onRequestGps && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRequestGps}
              title="Centrar en mi ubicación"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
            >
              <LocateFixed size={15} />
              <span className="hide-xs">Mi ubicación</span>
            </button>
          )}
          {onRefresh && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRefresh}
              title="Actualizar mapa"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
            >
              <RefreshCw size={15} />
              <span>Actualizar</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setPanelCapasAbierto((v) => !v)}
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}
          >
            <Layers size={15} />
            <span>Capas</span>
          </button>
        </div>

        {panelCapasAbierto && (
          <div
            className="sigri-card"
            style={{
              width: 230,
              padding: 14,
              boxShadow: '0 8px 24px rgba(15,23,42,0.18)',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 10, color: '#0f172a' }}>
              Capas Geográficas
            </div>
            {[
              { key: 'zonas', label: 'Zonas de Riesgo', color: '#dc2626' },
              ...(!isPublic ? [{ key: 'sensores', label: 'Sensores', color: '#16a34a' }] : []),
              { key: 'refugios', label: 'Refugios', color: '#006494' },
              { key: 'alertas', label: 'Alertas Activas', color: '#b91c1c' },
            ].map((item) => (
              <label
                key={item.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: item.color,
                      display: 'inline-block',
                    }}
                  />
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={capas[item.key]}
                  onChange={() => toggleCapa(item.key)}
                />
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Coordenadas en tiempo real (RNF-05) */}
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          right: 12,
          zIndex: 999,
          background: 'rgba(15, 23, 42, 0.82)',
          color: '#e2e8f0',
          padding: '4px 10px',
          borderRadius: 6,
          fontSize: 11,
          fontFamily: 'monospace',
        }}
      >
        {coordsHover.lat}, {coordsHover.lng}
      </div>
    </div>
  );
}
