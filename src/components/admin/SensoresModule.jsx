import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Search, FlaskConical, Play, Pause, X } from 'lucide-react';
import { useSigri, ESTADOS_SENSOR, TIPOS_SENSOR } from '../../store/sigriStore';

const BADGE_ESTADO = {
  Activo: 'badge-activo',
  Inactivo: 'badge-inactivo',
  'En mantenimiento': 'badge-mantenimiento',
  Desconectado: 'badge-desconectado',
  Baja: 'badge-baja',
};

export default function SensoresModule() {
  const { data, guardarSensor, eliminarSensor, procesarMedicion, toggleJob } = useSigri();
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [soloSinZona, setSoloSinZona] = useState(false);

  const [modalSensor, setModalSensor] = useState(null);
  const [modalSimular, setModalSimular] = useState(null);
  const [feedbackSim, setFeedbackSim] = useState('');

  const sensoresConZona = new Set(data.zonas.flatMap((z) => z.sensoresIds || []));

  const sensoresFiltrados = data.sensores.filter((s) => {
    const matchCode = s.codigo.toLowerCase().includes(busqueda.toLowerCase());
    const matchEstado = filtroEstado === 'Todos' || s.estado === filtroEstado;
    const matchSinZona = !soloSinZona || !sensoresConZona.has(s.id);
    return matchCode && matchEstado && matchSinZona;
  });

  const abrirNuevo = () =>
    setModalSensor({
      id: '',
      codigo: `H-0${data.sensores.length + 1}`,
      tipo: TIPOS_SENSOR[0].nombre,
      lat: -34.9038,
      lng: -57.9375,
      estado: 'Activo',
      ubicacion: '',
    });

  const abrirSimular = (sensor) => {
    const elegido = sensor || data.sensores.find((s) => s.estado === 'Activo') || data.sensores[0];
    if (!elegido) return;
    setModalSimular({
      sensorId: elegido.id,
      valor: '3.20',
    });
  };

  const handleGuardarSensor = (e) => {
    e.preventDefault();
    if (!modalSensor.codigo.trim()) return;
    guardarSensor({
      ...modalSensor,
      lat: Number(modalSensor.lat),
      lng: Number(modalSensor.lng),
    });
    setModalSensor(null);
  };

  const handleSimularSubmit = (e) => {
    e.preventDefault();
    procesarMedicion(modalSimular.sensorId, Number(modalSimular.valor), 'Simulación Manual');
    setFeedbackSim(
      `Medición simulada registrada para ${modalSimular.sensorId} (${modalSimular.valor}). Umbrales evaluados automáticamente.`
    );
    setTimeout(() => setFeedbackSim(''), 5000);
    setModalSimular(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Gestión de Sensores</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Administración de dispositivos, estados operativos y simulación manual/automática.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${data.jobActivo ? 'btn-danger' : 'btn-secondary'}`}
            onClick={toggleJob}
          >
            {data.jobActivo ? <Pause size={15} /> : <Play size={15} />}
            <span>{data.jobActivo ? 'Detener Job Automático' : 'Iniciar Job Automático'}</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => abrirSimular(null)}>
            <FlaskConical size={15} /> Simular Carga
          </button>
          <button type="button" className="btn btn-primary" onClick={abrirNuevo}>
            <Plus size={16} /> Nuevo Sensor
          </button>
        </div>
      </div>

      {/* Filtros */}
      {feedbackSim && (
        <div
          style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            padding: '10px 14px',
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {feedbackSim}
        </div>
      )}
      <div
        className="sigri-card"
        style={{ padding: 14, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input
            className="input-field"
            style={{ paddingLeft: 34 }}
            placeholder="Buscar por código (ej. H-01, PLUV-01)..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select
          className="select-field"
          style={{ width: 200 }}
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="Todos">Todos los estados</option>
          {ESTADOS_SENSOR.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={soloSinZona}
            onChange={(e) => setSoloSinZona(e.target.checked)}
          />
          Solo sin zona asignada
        </label>
      </div>

      {/* Tabla */}
      <div className="sigri-card table-wrap">
        <table className="sigri-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Tipo</th>
              <th>Ubicación</th>
              <th>Estado</th>
              <th>Zona Asignada</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sensoresFiltrados.map((s) => {
              const zonas = data.zonas.filter((z) => (z.sensoresIds || []).includes(s.id));
              return (
                <tr key={s.id}>
                  <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>{s.codigo}</td>
                  <td>{s.tipo}</td>
                  <td>
                    <div style={{ fontSize: 13 }}>{s.ubicacion || 'Sin descripción'}</div>
                    <div style={{ fontSize: 11.5, color: '#64748b', fontFamily: 'monospace' }}>
                      {s.lat.toFixed(4)}, {s.lng.toFixed(4)}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${BADGE_ESTADO[s.estado] || 'badge-inactivo'}`}>
                      {s.estado}
                    </span>
                  </td>
                  <td>
                    {zonas.length === 0 ? (
                      <span className="badge badge-alto">Sin zona asignada</span>
                    ) : (
                      zonas.map((z) => (
                        <div key={z.id} style={{ fontSize: 12, fontWeight: 500 }}>
                          {z.id} · {z.nombre}
                        </div>
                      ))
                    )}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="Simular medición manual"
                        onClick={() => abrirSimular(s)}
                      >
                        <FlaskConical size={13} /> Simular
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="Editar sensor"
                        onClick={() => setModalSensor({ ...s })}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="Eliminar sensor"
                        onClick={() => eliminarSensor(s.id)}
                      >
                        <Trash2 size={13} color="#dc2626" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Nuevo/Editar Sensor */}
      {modalSensor && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleGuardarSensor}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                  {modalSensor.id ? `Editar Sensor ${modalSensor.codigo}` : 'Registrar Nuevo Sensor'}
                </h3>
                <span style={{ fontSize: 12, color: '#64748b' }}>Configuración de dispositivo</span>
              </div>
              <button
                type="button"
                onClick={() => setModalSensor(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Código *
                  </label>
                  <input
                    className="input-field"
                    required
                    disabled={!!modalSensor.id}
                    value={modalSensor.codigo}
                    onChange={(e) => setModalSensor({ ...modalSensor, codigo: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Tipo de Sensor *
                  </label>
                  <select
                    className="select-field"
                    value={modalSensor.tipo}
                    onChange={(e) => setModalSensor({ ...modalSensor, tipo: e.target.value })}
                  >
                    {TIPOS_SENSOR.map((t) => (
                      <option key={t.nombre} value={t.nombre}>
                        {t.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Estado Operativo *
                  </label>
                  <select
                    className="select-field"
                    value={modalSensor.estado}
                    onChange={(e) => setModalSensor({ ...modalSensor, estado: e.target.value })}
                  >
                    {ESTADOS_SENSOR.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Referencia de Ubicación
                  </label>
                  <input
                    className="input-field"
                    value={modalSensor.ubicacion}
                    onChange={(e) => setModalSensor({ ...modalSensor, ubicacion: e.target.value })}
                    placeholder="Ej: Av. 60 y 124"
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Latitud *
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    className="input-field"
                    required
                    value={modalSensor.lat}
                    onChange={(e) => setModalSensor({ ...modalSensor, lat: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Longitud *
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    className="input-field"
                    required
                    value={modalSensor.lng}
                    onChange={(e) => setModalSensor({ ...modalSensor, lng: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalSensor(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Guardar Sensor
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Simulación Manual */}
      {modalSimular && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleSimularSubmit}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>Simular Carga de Medición</h3>
                <span style={{ fontSize: 12, color: '#64748b' }}>
                  Carga manual con evaluación automática de umbrales
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalSimular(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Sensor *
                </label>
                <select
                  className="select-field"
                  value={modalSimular.sensorId}
                  onChange={(e) => setModalSimular({ ...modalSimular, sensorId: e.target.value })}
                >
                  {data.sensores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.codigo} · {s.tipo} ({s.estado})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Valor Medido *
                </label>
                <input
                  type="number"
                  step="0.01"
                  className="input-field"
                  required
                  value={modalSimular.valor}
                  onChange={(e) => setModalSimular({ ...modalSimular, valor: e.target.value })}
                />
              </div>
              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 12.5,
                  color: '#1e3a8a',
                }}
              >
                Se registrará con la fecha y hora actual indicando origen <strong>Simulación Manual</strong>.
                Si supera los umbrales de la zona asociada, generará una alerta automáticamente.
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalSimular(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Enviar Medición Simulada
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
