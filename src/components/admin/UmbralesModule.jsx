import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Info } from 'lucide-react';
import { useSigri, TIPOS_SENSOR } from '../../store/sigriStore';

export default function UmbralesModule() {
  const { data, guardarUmbral, eliminarUmbral } = useSigri();
  const [filtroZona, setFiltroZona] = useState('Todas');
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  const [modalUmbral, setModalUmbral] = useState(null);

  const umbralesFiltrados = data.umbrales.filter((u) => {
    const matchZ = filtroZona === 'Todas' || u.zonaId === filtroZona;
    const matchT = filtroTipo === 'Todos' || u.tipoSensor === filtroTipo;
    return matchZ && matchT;
  });

  const abrirNuevo = () =>
    setModalUmbral({
      id: '',
      zonaId: data.zonas[0]?.id || '',
      tipoSensor: TIPOS_SENSOR[0].nombre,
      minimo: '',
      maximo: '2.50',
    });

  const handleGuardar = (e) => {
    e.preventDefault();
    guardarUmbral({
      ...modalUmbral,
      minimo: modalUmbral.minimo === '' || modalUmbral.minimo === null ? null : Number(modalUmbral.minimo),
      maximo: modalUmbral.maximo === '' || modalUmbral.maximo === null ? null : Number(modalUmbral.maximo),
    });
    setModalUmbral(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Gestión de Umbrales</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Límites mínimos y máximos por zona de riesgo y tipo de sensor para disparo de alertas.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={abrirNuevo}>
          <Plus size={16} /> Nuevo Umbral
        </button>
      </div>

      {/* Filtros */}
      <div className="sigri-card" style={{ padding: 14, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <select
          className="select-field"
          style={{ width: 260 }}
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
          style={{ width: 220 }}
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
        >
          <option value="Todos">Todos los tipos de sensor</option>
          {TIPOS_SENSOR.map((t) => (
            <option key={t.nombre} value={t.nombre}>
              {t.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="sigri-card table-wrap">
        <table className="sigri-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Zona de Riesgo</th>
              <th>Tipo de Sensor</th>
              <th>Valor Mínimo</th>
              <th>Valor Máximo</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {umbralesFiltrados.map((u) => {
              const zona = data.zonas.find((z) => z.id === u.zonaId);
              return (
                <tr key={u.id}>
                  <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>{u.id}</td>
                  <td>{zona ? `${zona.id} · ${zona.nombre}` : u.zonaId}</td>
                  <td>{u.tipoSensor}</td>
                  <td>{u.minimo !== null && u.minimo !== '' ? u.minimo : <span style={{ color: '#94a3b8' }}>Sin límite</span>}</td>
                  <td style={{ fontWeight: 600, color: '#dc2626' }}>
                    {u.maximo !== null && u.maximo !== '' ? u.maximo : <span style={{ color: '#94a3b8' }}>Sin límite</span>}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          setModalUmbral({
                            ...u,
                            minimo: u.minimo ?? '',
                            maximo: u.maximo ?? '',
                          })
                        }
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => eliminarUmbral(u.id)}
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

      {modalUmbral && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleGuardar}>
            <div className="modal-header">
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                {modalUmbral.id ? `Editar Umbral ${modalUmbral.id}` : 'Configurar Nuevo Umbral'}
              </h3>
              <button
                type="button"
                onClick={() => setModalUmbral(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Zona de Riesgo *
                </label>
                <select
                  className="select-field"
                  value={modalUmbral.zonaId}
                  onChange={(e) => setModalUmbral({ ...modalUmbral, zonaId: e.target.value })}
                >
                  {data.zonas.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.id} · {z.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Tipo de Sensor *
                </label>
                <select
                  className="select-field"
                  value={modalUmbral.tipoSensor}
                  onChange={(e) => setModalUmbral({ ...modalUmbral, tipoSensor: e.target.value })}
                >
                  {TIPOS_SENSOR.map((t) => (
                    <option key={t.nombre} value={t.nombre}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Valor Mínimo (Opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    placeholder="Dejar vacío si no aplica"
                    value={modalUmbral.minimo}
                    onChange={(e) => setModalUmbral({ ...modalUmbral, minimo: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Valor Máximo (Opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    placeholder="Dejar vacío si no aplica"
                    value={modalUmbral.maximo}
                    onChange={(e) => setModalUmbral({ ...modalUmbral, maximo: e.target.value })}
                  />
                </div>
              </div>
              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: 8,
                  padding: 12,
                  display: 'flex',
                  gap: 10,
                  fontSize: 12.5,
                  color: '#1e3a8a',
                }}
              >
                <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  Los cambios en los umbrales no afectan el historial de mediciones ni las alertas ya
                  generadas.
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalUmbral(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Guardar Umbral
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
