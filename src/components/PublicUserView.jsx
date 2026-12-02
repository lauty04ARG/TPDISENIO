import React, { useState, useMemo } from 'react';
import {
  Droplets,
  AlertTriangle,
  MapPin,
  Shield,
  Lock,
  Navigation,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import SigriMap from './SigriMap';
import { useSigri } from '../store/sigriStore';
import { calcularDistanciaMetros, estaDentroDeZona } from '../utils/geo';

export default function PublicUserView({ onIrAdmin }) {
  const { data, recargarDesdeStorage } = useSigri();
  const [userLocation, setUserLocation] = useState(null);
  const [focusCoords, setFocusCoords] = useState(null);
  const [gpsError, setGpsError] = useState('');
  const [panelAbierto, setPanelAbierto] = useState(true);

  const alertasActivas = useMemo(
    () => data.alertas.filter((a) => a.estado === 'Activa' || a.estado === 'En análisis'),
    [data.alertas]
  );

  // Detectar si el usuario está dentro o cerca de una zona de riesgo
  const zonaUsuario = useMemo(() => {
    if (!userLocation) return null;
    for (const z of data.zonas) {
      const res = estaDentroDeZona(userLocation.lat, userLocation.lng, z);
      if (res.dentro) return { zona: z, distancia: res.distancia };
    }
    return null;
  }, [userLocation, data.zonas]);

  const refugiosOrdenados = useMemo(() => {
    return data.refugios
      .map((r) => ({
        ...r,
        distancia: userLocation
          ? calcularDistanciaMetros(userLocation.lat, userLocation.lng, r.lat, r.lng)
          : null,
      }))
      .sort((a, b) => (a.distancia ?? 999999) - (b.distancia ?? 999999));
  }, [data.refugios, userLocation]);

  const solicitarGps = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      // Fallback para demo en UTN FRLP si el navegador no tiene GPS
      const demoLoc = { lat: -34.9035, lng: -57.9378 };
      setUserLocation(demoLoc);
      setFocusCoords({ ...demoLoc, zoom: 15 });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        setFocusCoords({ ...loc, zoom: 15 });
      },
      () => {
        // Fallback amigable para demo en clase
        const demoLoc = { lat: -34.9035, lng: -57.9378 };
        setUserLocation(demoLoc);
        setFocusCoords({ ...demoLoc, zoom: 15 });
        setGpsError('Usando ubicación de referencia (Campus UTN FRLP).');
      },
      { timeout: 5000 }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Header limpio y minimalista */}
      <header
        style={{
          height: 58,
          background: '#0f172a',
          color: '#fff',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Droplets size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.1 }}>SIGRI</div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>Mapa Público</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {alertasActivas.length > 0 ? (
            <span
              className="badge badge-activa"
              style={{ background: '#dc2626', color: '#fff', padding: '5px 10px' }}
            >
              <AlertTriangle size={13} />
              {alertasActivas.length} {alertasActivas.length === 1 ? 'Alerta Activa' : 'Alertas Activas'}
            </span>
          ) : (
            <span className="badge badge-bajo">Sin alertas activas</span>
          )}

          <button
            type="button"
            className="btn btn-sm"
            onClick={onIrAdmin}
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: '#fff',
              borderColor: 'rgba(255,255,255,0.18)',
            }}
          >
            <Lock size={13} />
            <span>Admin</span>
          </button>
        </div>
      </header>

      {/* Aviso de proximidad si el usuario está en una zona */}
      {zonaUsuario && (
        <div
          style={{
            background: '#fef2f2',
            borderBottom: '1px solid #fecaca',
            color: '#991b1b',
            padding: '8px 16px',
            fontSize: 13,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexShrink: 0,
          }}
        >
          <AlertTriangle size={16} />
          <span>
            Tu ubicación está dentro de {zonaUsuario.zona.nombre} (Riesgo{' '}
            {zonaUsuario.zona.nivelRiesgo}).
          </span>
        </div>
      )}

      {gpsError && (
        <div
          style={{
            background: '#eff6ff',
            color: '#1e40af',
            padding: '6px 16px',
            fontSize: 12,
            borderBottom: '1px solid #bfdbfe',
            flexShrink: 0,
          }}
        >
          {gpsError}
        </div>
      )}

      {/* Contenido Principal: Responsive PC (lado a lado) y Mobile (mapa + hoja inferior) */}
      <div className="public-layout" style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
        <style>{`
          @media (max-width: 768px) {
            .public-layout { flex-direction: column; }
            .public-sidebar {
              width: 100% !important;
              max-height: ${panelAbierto ? '44vh' : '48px'} !important;
              border-left: none !important;
              border-top: 1px solid #e2e8f0;
            }
            .hide-xs { display: none; }
          }
        `}</style>

        {/* Mapa OpenStreetMap */}
        <div style={{ flex: 1, minHeight: 0 }}>
          <SigriMap
            zonas={data.zonas}
            sensores={data.sensores}
            refugios={data.refugios}
            alertas={data.alertas}
            mediciones={data.mediciones}
            userLocation={userLocation}
            focusCoords={focusCoords}
            showSensorsDefault={false}
            isPublic={true}
            onRefresh={recargarDesdeStorage}
            onRequestGps={solicitarGps}
          />
        </div>

        {/* Panel Informativo Simple (sin ruido visual ni evacuación) */}
        <aside
          className="public-sidebar"
          style={{
            width: 340,
            background: '#fff',
            borderLeft: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: 'max-height 0.2s ease',
          }}
        >
          <button
            type="button"
            onClick={() => setPanelAbierto((v) => !v)}
            style={{
              padding: '12px 16px',
              background: '#f8fafc',
              border: 'none',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 13.5,
              color: '#0f172a',
            }}
          >
            <span>Información de Zonas y Refugios</span>
            {panelAbierto ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>

          {panelAbierto && (
            <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Alertas Vigentes */}
              {alertasActivas.length > 0 && (
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>
                    ALERTAS VIGENTES
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {alertasActivas.map((a) => {
                      const zona = data.zonas.find((z) => z.id === a.zonaId);
                      return (
                        <div
                          key={a.id}
                          onClick={() => zona && setFocusCoords({ lat: zona.lat, lng: zona.lng, zoom: 15 })}
                          style={{
                            padding: 10,
                            borderRadius: 10,
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#b91c1c' }}>
                            {zona ? zona.nombre : a.zonaId}
                          </div>
                          <div style={{ fontSize: 12, color: '#7f1d1d', marginTop: 2 }}>
                            {a.descripcion}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Zonas de Riesgo */}
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>
                  ZONAS DE RIESGO ({data.zonas.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.zonas.map((z) => (
                    <div
                      key={z.id}
                      onClick={() => setFocusCoords({ lat: z.lat, lng: z.lng, zoom: 15 })}
                      style={{
                        padding: 10,
                        borderRadius: 10,
                        border: '1px solid #e2e8f0',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{z.nombre}</div>
                        <div style={{ fontSize: 11.5, color: '#64748b' }}>
                          Radio: {Math.round(z.diametro / 2)} m
                        </div>
                      </div>
                      <span
                        className={`badge badge-${z.nivelRiesgo.toLowerCase().replace('í', 'i')}`}
                      >
                        {z.nivelRiesgo}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Refugios Informativos */}
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>
                  REFUGIOS INFORMATIVOS ({refugiosOrdenados.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {refugiosOrdenados.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        padding: 10,
                        borderRadius: 10,
                        border: '1px solid #e2e8f0',
                        background: '#f8fafc',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 13 }}>
                          <Shield size={14} color="#006494" />
                          {r.nombre}
                        </div>
                        {r.distancia !== null && (
                          <span style={{ fontSize: 11.5, fontWeight: 600, color: '#0284c7' }}>
                            {r.distancia} m
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{r.descripcion}</div>
                      <button
                        type="button"
                        onClick={() => setFocusCoords({ lat: r.lat, lng: r.lng, zoom: 16 })}
                        style={{
                          marginTop: 6,
                          background: 'none',
                          border: 'none',
                          color: '#0284c7',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Navigation size={12} /> Ver ubicación en mapa
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ fontSize: 11, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={12} /> Información de carácter preventivo.
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
