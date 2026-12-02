import React, { useState } from 'react';
import {
  Map,
  Layers,
  Radio,
  SlidersHorizontal,
  Activity,
  AlertTriangle,
  Shield,
  LogOut,
  Eye,
  RotateCcw,
  Menu,
  X,
  Droplets,
} from 'lucide-react';
import { useSigri } from '../store/sigriStore';
import SigriMap from './SigriMap';
import ZonasModule from './admin/ZonasModule';
import SensoresModule from './admin/SensoresModule';
import UmbralesModule from './admin/UmbralesModule';
import MedicionesModule from './admin/MedicionesModule';
import AlertasModule from './admin/AlertasModule';
import RefugiosModule from './admin/RefugiosModule';

const NAV_ITEMS = [
  { id: 'mapa', label: 'Mapa Geográfico', icon: Map },
  { id: 'zonas', label: 'Zonas de Riesgo', icon: Layers },
  { id: 'sensores', label: 'Sensores', icon: Radio },
  { id: 'umbrales', label: 'Umbrales', icon: SlidersHorizontal },
  { id: 'mediciones', label: 'Mediciones', icon: Activity },
  { id: 'alertas', label: 'Alertas', icon: AlertTriangle },
  { id: 'refugios', label: 'Refugios', icon: Shield },
];

export default function AdminLayout({ onVerPublico, onCerrarSesion }) {
  const { data, recargarDesdeStorage, resetDemo } = useSigri();
  const [tab, setTab] = useState('mapa');
  const [menuMovil, setMenuMovil] = useState(false);

  const alertasActivas = data.alertas.filter(
    (a) => a.estado === 'Activa' || a.estado === 'En análisis'
  ).length;

  const renderContenido = () => {
    switch (tab) {
      case 'mapa':
        return (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <SigriMap
              zonas={data.zonas}
              sensores={data.sensores}
              refugios={data.refugios}
              alertas={data.alertas}
              mediciones={data.mediciones}
              showSensorsDefault={true}
              isPublic={false}
              onRefresh={recargarDesdeStorage}
              onSelectAlerta={() => setTab('alertas')}
            />
          </div>
        );
      case 'zonas':
        return <ZonasModule />;
      case 'sensores':
        return <SensoresModule />;
      case 'umbrales':
        return <UmbralesModule />;
      case 'mediciones':
        return <MedicionesModule />;
      case 'alertas':
        return <AlertasModule />;
      case 'refugios':
        return <RefugiosModule />;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f1f5f9' }}>
      <style>{`
        .admin-sidebar {
          width: 248px;
          background: #0f172a;
          color: #fff;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }
        .mobile-menu-btn { display: none; }
        @media (max-width: 900px) {
          .admin-sidebar {
            position: fixed;
            top: 0;
            bottom: 0;
            left: 0;
            z-index: 2500;
            transform: translateX(${menuMovil ? '0' : '-100%'});
            transition: transform 0.2s ease;
          }
          .mobile-menu-btn { display: inline-flex; }
        }
      `}</style>

      {/* Sidebar Azul Oscuro Unificado (también en Mapa Geográfico) */}
      <aside className="admin-sidebar">
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Droplets size={18} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>SIGRI</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>Panel Administrador</div>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuMovil(false)}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto' }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', padding: '6px 10px', letterSpacing: '0.05em' }}>
            MÓDULOS DEL SISTEMA
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const activo = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setMenuMovil(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: 'none',
                  background: activo ? '#0284c7' : 'transparent',
                  color: activo ? '#fff' : '#cbd5e1',
                  fontSize: 13.5,
                  fontWeight: activo ? 600 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.15s',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={17} />
                  {item.label}
                </span>
                {item.id === 'alertas' && alertasActivas > 0 && (
                  <span
                    style={{
                      background: activo ? '#fff' : '#dc2626',
                      color: activo ? '#0284c7' : '#fff',
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '1px 7px',
                      borderRadius: 999,
                    }}
                  >
                    {alertasActivas}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: 14, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onVerPublico}
            style={{ background: 'rgba(255,255,255,0.08)', color: '#e2e8f0', width: '100%' }}
          >
            <Eye size={14} /> Vista Usuario Público
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={resetDemo}
            style={{ background: 'transparent', color: '#94a3b8', width: '100%', borderColor: 'rgba(255,255,255,0.12)' }}
          >
            <RotateCcw size={14} /> Reiniciar Datos Demo
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onCerrarSesion}
            style={{ background: 'transparent', color: '#f87171', width: '100%' }}
          >
            <LogOut size={14} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Área principal */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Header superior */}
        <header
          style={{
            height: 58,
            background: '#fff',
            borderBottom: '1px solid #e2e8f0',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-menu-btn"
              onClick={() => setMenuMovil(true)}
            >
              <Menu size={16} />
            </button>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#334155' }}>
              {NAV_ITEMS.find((i) => i.id === tab)?.label}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {data.jobActivo && (
              <span className="badge badge-activo">Job Automático Activo</span>
            )}
            {alertasActivas > 0 ? (
              <button
                type="button"
                onClick={() => setTab('alertas')}
                className="badge badge-activa"
                style={{ border: 'none', cursor: 'pointer', padding: '5px 10px' }}
              >
                <AlertTriangle size={13} />
                {alertasActivas} {alertasActivas === 1 ? 'Alerta Activa' : 'Alertas Activas'}
              </button>
            ) : (
              <span className="badge badge-bajo">Sistema Normal</span>
            )}
          </div>
        </header>

        {/* Contenido */}
        <main
          style={{
            flex: 1,
            overflowY: tab === 'mapa' ? 'hidden' : 'auto',
            padding: tab === 'mapa' ? 0 : 24,
          }}
        >
          {renderContenido()}
        </main>
      </div>
    </div>
  );
}
