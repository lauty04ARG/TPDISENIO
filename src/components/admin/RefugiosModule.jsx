import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Shield } from 'lucide-react';
import { useSigri } from '../../store/sigriStore';

export default function RefugiosModule() {
  const { data, guardarRefugio, eliminarRefugio } = useSigri();
  const [modalRefugio, setModalRefugio] = useState(null);

  const abrirNuevo = () =>
    setModalRefugio({
      id: '',
      nombre: '',
      descripcion: '',
      lat: -34.9065,
      lng: -57.9395,
    });

  const handleGuardar = (e) => {
    e.preventDefault();
    if (!modalRefugio.nombre.trim()) return;
    guardarRefugio({
      ...modalRefugio,
      lat: Number(modalRefugio.lat),
      lng: Number(modalRefugio.lng),
    });
    setModalRefugio(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Gestión de Refugios</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Catálogo georreferenciado informativo de refugios visibles en el mapa (sin lógica de evacuación).
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={abrirNuevo}>
          <Plus size={16} /> Nuevo Refugio
        </button>
      </div>

      <div className="sigri-card table-wrap">
        <table className="sigri-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Ubicación Geográfica</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.refugios.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>{r.id}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                    <Shield size={15} color="#006494" />
                    {r.nombre}
                  </div>
                </td>
                <td style={{ color: '#475569' }}>{r.descripcion}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12.5 }}>
                  {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                </td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setModalRefugio({ ...r })}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => eliminarRefugio(r.id)}
                    >
                      <Trash2 size={13} color="#dc2626" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalRefugio && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleGuardar}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                  {modalRefugio.id ? `Editar Refugio ${modalRefugio.id}` : 'Registrar Nuevo Refugio'}
                </h3>
                <span style={{ fontSize: 12, color: '#64748b' }}>Información geográfica preventiva</span>
              </div>
              <button
                type="button"
                onClick={() => setModalRefugio(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Nombre del Refugio *
                </label>
                <input
                  className="input-field"
                  required
                  value={modalRefugio.nombre}
                  onChange={(e) => setModalRefugio({ ...modalRefugio, nombre: e.target.value })}
                  placeholder="Ej: Polideportivo Municipal"
                />
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Descripción *
                </label>
                <textarea
                  className="textarea-field"
                  rows={2}
                  required
                  value={modalRefugio.descripcion}
                  onChange={(e) => setModalRefugio({ ...modalRefugio, descripcion: e.target.value })}
                />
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
                    value={modalRefugio.lat}
                    onChange={(e) => setModalRefugio({ ...modalRefugio, lat: e.target.value })}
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
                    value={modalRefugio.lng}
                    onChange={(e) => setModalRefugio({ ...modalRefugio, lng: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalRefugio(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Guardar Refugio
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
