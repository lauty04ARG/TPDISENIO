import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useSigri } from '../../store/sigriStore';
import { descargarCsv } from '../../utils/exportCsv';

export default function MedicionesModule() {
  const { data } = useSigri();
  const [filtroSensor, setFiltroSensor] = useState('Todos');
  const [filtroZona, setFiltroZona] = useState('Todas');
  const [filtroOrigen, setFiltroOrigen] = useState('Todos');

  const medicionesFiltradas = data.mediciones.filter((m) => {
    const matchS = filtroSensor === 'Todos' || m.sensorId === filtroSensor;
    const matchO = filtroOrigen === 'Todos' || m.origen === filtroOrigen;
    const matchZ =
      filtroZona === 'Todas' ||
      data.zonas.some((z) => z.id === filtroZona && (z.sensoresIds || []).includes(m.sensorId));
    return matchS && matchO && matchZ;
  });

  const exportar = () => {
    descargarCsv(
      'sigri_mediciones.csv',
      ['Fecha y Hora', 'Sensor', 'Valor', 'Unidad', 'Origen', 'Supera Umbral'],
      medicionesFiltradas.map((m) => [
        new Date(m.fechaHora).toLocaleString('es-AR'),
        m.sensorId,
        m.valor,
        m.unidad,
        m.origen,
        m.superaUmbral ? 'Sí' : 'No',
      ])
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Historial de Mediciones</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Registro cronológico de lecturas manuales y simulaciones automáticas.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={exportar}>
          <Download size={15} /> Exportar CSV
        </button>
      </div>

      {/* Filtros */}
      <div className="sigri-card" style={{ padding: 14, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <select
          className="select-field"
          style={{ width: 220 }}
          value={filtroZona}
          onChange={(e) => setFiltroZona(e.target.value)}
        >
          <option value="Todas">Todas las zonas</option>
          {data.zonas.map((z) => (
            <option key={z.id} value={z.id}>
              {z.id} · {z.nombre}
            </option>
          ))}
        </select>
        <select
          className="select-field"
          style={{ width: 200 }}
          value={filtroSensor}
          onChange={(e) => setFiltroSensor(e.target.value)}
        >
          <option value="Todos">Todos los sensores</option>
          {data.sensores.map((s) => (
            <option key={s.id} value={s.id}>
              {s.codigo} · {s.tipo}
            </option>
          ))}
        </select>
        <select
          className="select-field"
          style={{ width: 210 }}
          value={filtroOrigen}
          onChange={(e) => setFiltroOrigen(e.target.value)}
        >
          <option value="Todos">Todos los orígenes</option>
          <option value="Simulación Manual">Simulación Manual</option>
          <option value="Simulación Automática">Simulación Automática</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="sigri-card table-wrap">
        <table className="sigri-table">
          <thead>
            <tr>
              <th>Fecha y Hora</th>
              <th>Sensor</th>
              <th>Valor Registrado</th>
              <th>Origen</th>
              <th>Evaluación</th>
            </tr>
          </thead>
          <tbody>
            {medicionesFiltradas.map((m) => (
              <tr key={m.id}>
                <td style={{ fontFamily: 'monospace', fontSize: 12.5 }}>
                  {new Date(m.fechaHora).toLocaleString('es-AR')}
                </td>
                <td style={{ fontWeight: 700 }}>{m.sensorId}</td>
                <td style={{ fontWeight: 700, color: m.superaUmbral ? '#dc2626' : '#0f172a' }}>
                  {m.valor} {m.unidad}
                </td>
                <td>
                  <span className={`badge ${m.origen === 'Simulación Manual' ? 'badge-medio' : 'badge-bajo'}`}>
                    {m.origen}
                  </span>
                </td>
                <td>
                  {m.superaUmbral ? (
                    <span className="badge badge-activa">Supera Umbral</span>
                  ) : (
                    <span className="badge badge-inactivo">Normal</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
