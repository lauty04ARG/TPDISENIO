import React, { useState } from 'react';
import { MapPin, ShieldCheck, ArrowRight, Droplets } from 'lucide-react';

export default function LoginView({ onEntrarPublico, onEntrarAdmin }) {
  const [email, setEmail] = useState('admin@sigri.gob.ar');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Ingresá usuario y contraseña.');
      return;
    }
    onEntrarAdmin();
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      }}
    >
      {/* Panel Izquierdo: Acceso Público (Usuario) */}
      <div
        style={{
          background: 'linear-gradient(160deg, #0b1324 0%, #0f172a 100%)',
          color: '#fff',
          padding: '40px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 32,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Droplets size={22} color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em' }}>SIGRI</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>
              Sistema de Gestión de Riesgo de Inundaciones
            </div>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 16,
            padding: 28,
            maxWidth: 460,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(22, 163, 74, 0.2)',
              color: '#86efac',
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 700,
              marginBottom: 14,
            }}
          >
            <MapPin size={13} /> ACCESO PÚBLICO LIBRE
          </span>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 10 }}>
            Mapa de Zonas y Refugios
          </h1>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.55, marginBottom: 22 }}>
            Consultá en tiempo real las zonas de riesgo hídrico, alertas activas y la ubicación
            informativa de los refugios municipales sin necesidad de iniciar sesión.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onEntrarPublico}
            style={{ width: '100%', height: 46, fontSize: 14.5, background: '#0284c7' }}
          >
            <span>Ingresar al Mapa en Tiempo Real</span>
            <ArrowRight size={17} />
          </button>
        </div>

        <div style={{ fontSize: 12, color: '#64748b' }}>
          Cartografía abierta OpenStreetMap · Vista adaptada para móvil y escritorio
        </div>
      </div>

      {/* Panel Derecho: Acceso Administrador */}
      <div
        style={{
          background: '#f8fafc',
          padding: '40px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <form
          onSubmit={handleSubmit}
          className="sigri-card"
          style={{ width: '100%', maxWidth: 420, padding: 32 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <ShieldCheck size={22} color="#006494" />
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Acceso Administrador</h2>
          </div>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 22 }}>
            Panel de gestión para configurar zonas, sensores, umbrales, refugios y seguimiento de
            alertas.
          </p>

          {error && (
            <div
              style={{
                background: '#fee2e2',
                color: '#b91c1c',
                padding: '8px 12px',
                borderRadius: 8,
                fontSize: 12.5,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Correo Institucional
            </label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Contraseña
            </label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', height: 44 }}>
            Iniciar Sesión como Administrador
          </button>

          <div
            style={{
              marginTop: 18,
              padding: 12,
              background: '#eff6ff',
              borderRadius: 8,
              fontSize: 12,
              color: '#1e40af',
            }}
          >
            <strong>Demo lista:</strong> las credenciales ya están precargadas para probar el panel
            administrador en un clic.
          </div>
        </form>
      </div>
    </div>
  );
}
