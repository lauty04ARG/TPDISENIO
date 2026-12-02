import React, { useState } from 'react';
import { Download, Pencil, X } from 'lucide-react';
import { useSigri, ESTADOS_ALERTA } from '../../store/sigriStore';
import { descargarCsv } from '../../utils/exportCsv';

const BADGE_ALERTA = {
  Activa: 'badge-activa',
  'En análisis': 'badge-analisis',
  Atendida: 'badge-atendida',
  Cerrada: 'badge-cerrada',
  Descartada: 'badge-descartada',
};

export default function AlertasModule() {
  const { data, actualizarAlerta } = useSigri();
  const [filtroZona, setFiltroZona] = useState('Todas');
  const [filtroSensor, setFiltroSensor] = useState('Todos');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [modalAlerta, setModalAlerta] = useState(null);

  const alertasFiltradas = data.alertas.filter((a) => {
    const matchZ = filtroZona === 'Todas' || a.zonaId === filtroZona;
    const matchS = filtroSensor === 'Todos' || a.sensorId === filtroSensor;
    const matchE = filtroEstado === 'Todos' || a.estado === filtroEstado;
    return matchZ && matchS && matchE;
  });

  const exportar = () => {
    descargarCsv(
      'sigri_alertas.csv',
      ['ID', 'Fecha y Hora', 'Zona', 'Sensor', 'Valor', 'Nivel', 'Estado', 'Descripción'],
      alertasFiltradas.map((a) => [
        a.id,
        new Date(a.fechaHora).toLocaleString('es-AR'),
        a.zonaId,
        a.sensorId,
        a.valorDetectado,
        a.nivel,
        a.estado,
        a.descripcion,
      ])
    );
  };

  const handleGuardar = (e) => {
    e.preventDefault();
    actualizarAlerta(modalAlerta.id, modalAlerta.estado, modalAlerta.observaciones);
    setModalAlerta(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Gestión de Alertas</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Alertas generadas automáticamente cuando una medición supera los umbrales de la zona.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={exportar}>
          <Download size={15} /> Exportar Reporte CSV
        </button>
      </div>

      {/* Resumen de estados */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <div className="sigri-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b' }}>ACTIVAS</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#dc2626', marginTop: 4 }}>
            {data.alertas.filter((a) => a.estado === 'Activa').length}
          </div>
        </div>
        <div className="sigri-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b' }}>EN ANÁLISIS</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#d97706', marginTop: 4 }}>
            {data.alertas.filter((a) => a.estado === 'En análisis').length}
          </div>
        </div>
        <div className="sigri-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b' }}>ATENDIDAS / CERRADAS</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#16a34a', marginTop: 4 }}>
            {data.alertas.filter((a) => a.estado === 'Atendida' || a.estado === 'Cerrada').length}
          </div>
        </div>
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
          style={{ width: 180 }}
          value={filtroSensor}
          onChange={(e) => setFiltroSensor(e.target.value)}
        >
          <option value="Todos">Todos los sensores</option>
          {data.sensores.map((s) => (
            <option key={s.id} value={s.id}>
              {s.codigo}
            </option>
          ))}
        </select>
        <select
          className="select-field"
          style={{ width: 190 }}
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="Todos">Todos los estados</option>
          {ESTADOS_ALERTA.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla con Estado y Acciones visibles */}
      <div className="sigri-card table-wrap">
        <table className="sigri-table">
          <thead>
            <tr>
              <th>Fecha y Hora</th>
              <th>Zona</th>
              <th>Sensor / Valor</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {alertasFiltradas.map((a) => {
              const zona = data.zonas.find((z) => z.id === a.zonaId);
              return (
                <tr key={a.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>
                    <div>{new Date(a.fechaHora).toLocaleString('es-AR')}</div>
                    <div style={{ color: '#0284c7', fontWeight: 600 }}>{a.id}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{zona ? zona.nombre : a.zonaId}</div>
                    <span className={`badge badge-${(a.nivel || 'Medio').toLowerCase().replace('í', 'i')}`}>
                      {a.nivel}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{a.sensorId}</div>
                    <div style={{ color: '#dc2626', fontWeight: 700 }}>{a.valorDetectado}</div>
                  </td>
                  <td style={{ maxWidth: 260 }}>
                    <div style={{ fontSize: 12.5 }}>{a.descripcion}</div>
                    {a.observaciones && (
                      <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                        Obs: {a.observaciones}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${BADGE_ALERTA[a.estado] || 'badge-inactivo'}`}>
                      {a.estado}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setModalAlerta({ ...a })}
                    >
                      <Pencil size={13} /> Actualizar Estado
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalAlerta && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleGuardar}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>Actualizar Estado de Alerta</h3>
                <span style={{ fontSize: 12, color: '#0284c7', fontWeight: 600 }}>
                  {modalAlerta.id} · Sensor {modalAlerta.sensorId} ({modalAlerta.valorDetectado})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalAlerta(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Nuevo Estado *
                </label>
                <select
                  className="select-field"
                  value={modalAlerta.estado}
                  onChange={(e) => setModalAlerta({ ...modalAlerta, estado: e.target.value })}
                >
                  {ESTADOS_ALERTA.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Observaciones de Seguimiento
                </label>
                <textarea
                  className="textarea-field"
                  rows={3}
                  value={modalAlerta.observaciones || ''}
                  onChange={(e) => setModalAlerta({ ...modalAlerta, observaciones: e.target.value })}
                  placeholder="Registre el seguimiento o acción tomada sobre el evento..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalAlerta(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Guardar Cambios
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
