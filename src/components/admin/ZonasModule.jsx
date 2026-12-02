import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Link2, Search, X } from 'lucide-react';
import { useSigri, NIVELES_RIESGO } from '../../store/sigriStore';

export default function ZonasModule() {
  const { data, calcularRadio, estaDentroDeZona, guardarZona, eliminarZona, asociarSensoresAZona } =
    useSigri();
  const [busqueda, setBusqueda] = useState('');
  const [filtroRiesgo, setFiltroRiesgo] = useState('Todos');
  const [modalZona, setModalZona] = useState(null);
  const [modalAsociar, setModalAsociar] = useState(null);
  const [seleccionSensores, setSeleccionSensores] = useState([]);

  const zonasFiltradas = data.zonas.filter((z) => {
    const matchText =
      z.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      z.descripcion.toLowerCase().includes(busqueda.toLowerCase());
    const matchRiesgo = filtroRiesgo === 'Todos' || z.nivelRiesgo === filtroRiesgo;
    return matchText && matchRiesgo;
  });

  const abrirNueva = () =>
    setModalZona({
      id: '',
      nombre: '',
      descripcion: '',
      nivelRiesgo: 'Alto',
      lat: -34.9035,
      lng: -57.9378,
      diametro: 1000,
    });

  const abrirEditar = (z) => setModalZona({ ...z });

  const abrirAsociar = (z) => {
    setSeleccionSensores([...(z.sensoresIds || [])]);
    setModalAsociar(z);
  };

  const toggleSensor = (id) =>
    setSeleccionSensores((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleGuardarZona = (e) => {
    e.preventDefault();
    if (!modalZona.nombre.trim()) return;
    guardarZona({
      ...modalZona,
      lat: Number(modalZona.lat),
      lng: Number(modalZona.lng),
      diametro: Number(modalZona.diametro),
    });
    setModalZona(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Gestión de Zonas de Riesgo</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Zonas circulares definidas por coordenada central, diámetro y radio calculado.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={abrirNueva}>
          <Plus size={16} /> Nueva Zona de Riesgo
        </button>
      </div>

      {/* Filtros */}
      <div className="sigri-card" style={{ padding: 14, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input
            className="input-field"
            style={{ paddingLeft: 34 }}
            placeholder="Buscar zona por nombre o descripción..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select
          className="select-field"
          style={{ width: 200 }}
          value={filtroRiesgo}
          onChange={(e) => setFiltroRiesgo(e.target.value)}
        >
          <option value="Todos">Todos los niveles</option>
          {NIVELES_RIESGO.map((n) => (
            <option key={n} value={n}>
              Riesgo {n}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="sigri-card table-wrap">
        <table className="sigri-table">
          <thead>
            <tr>
              <th>Zona</th>
              <th>Nivel</th>
              <th>Centro (Lat / Lng)</th>
              <th>Diámetro</th>
              <th>Radio Calc.</th>
              <th>Sensores Asociados</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {zonasFiltradas.map((z) => (
              <tr key={z.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{z.nombre}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{z.descripcion}</div>
                </td>
                <td>
                  <span className={`badge badge-${z.nivelRiesgo.toLowerCase().replace('í', 'i')}`}>
                    {z.nivelRiesgo}
                  </span>
                </td>
                <td style={{ fontFamily: 'monospace', fontSize: 12.5 }}>
                  {z.lat.toFixed(4)}, {z.lng.toFixed(4)}
                </td>
                <td>{z.diametro} m</td>
                <td style={{ fontWeight: 600, color: '#0284c7' }}>{calcularRadio(z.diametro)} m</td>
                <td>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {(z.sensoresIds || []).length === 0 ? (
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>Sin sensores</span>
                    ) : (
                      z.sensoresIds.map((sid) => (
                        <span
                          key={sid}
                          style={{
                            background: '#e0f2fe',
                            color: '#0369a1',
                            padding: '2px 7px',
                            borderRadius: 6,
                            fontSize: 11.5,
                            fontWeight: 600,
                          }}
                        >
                          {sid}
                        </span>
                      ))
                    )}
                  </div>
                </td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      title="Asociar sensores"
                      onClick={() => abrirAsociar(z)}
                    >
                      <Link2 size={14} /> Asociar
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      title="Editar"
                      onClick={() => abrirEditar(z)}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      title="Eliminar"
                      onClick={() => eliminarZona(z.id)}
                    >
                      <Trash2 size={14} color="#dc2626" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Crear/Editar Zona */}
      {modalZona && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleGuardarZona}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                  {modalZona.id ? `Editar Zona ${modalZona.id}` : 'Registrar Nueva Zona de Riesgo'}
                </h3>
                <span style={{ fontSize: 12, color: '#64748b' }}>Geometría Circular WGS84</span>
              </div>
              <button
                type="button"
                onClick={() => setModalZona(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Nombre de la Zona *
                  </label>
                  <input
                    className="input-field"
                    required
                    value={modalZona.nombre}
                    onChange={(e) => setModalZona({ ...modalZona, nombre: e.target.value })}
                    placeholder="Ej: Campus UTN FRLP"
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Nivel de Riesgo *
                  </label>
                  <select
                    className="select-field"
                    value={modalZona.nivelRiesgo}
                    onChange={(e) => setModalZona({ ...modalZona, nivelRiesgo: e.target.value })}
                  >
                    {NIVELES_RIESGO.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Descripción
                </label>
                <textarea
                  className="textarea-field"
                  rows={2}
                  value={modalZona.descripcion}
                  onChange={(e) => setModalZona({ ...modalZona, descripcion: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Latitud *
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    className="input-field"
                    required
                    value={modalZona.lat}
                    onChange={(e) => setModalZona({ ...modalZona, lat: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Longitud *
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    className="input-field"
                    required
                    value={modalZona.lng}
                    onChange={(e) => setModalZona({ ...modalZona, lng: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Diámetro (m) *
                  </label>
                  <input
                    type="number"
                    min="50"
                    className="input-field"
                    required
                    value={modalZona.diametro}
                    onChange={(e) => setModalZona({ ...modalZona, diametro: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    Radio Calc.
                  </label>
                  <div
                    className="input-field"
                    style={{
                      background: '#eff6ff',
                      color: '#0369a1',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {calcularRadio(modalZona.diametro)} m
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalZona(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Guardar Zona
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Asociar Sensores */}
      {modalAsociar && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 680 }}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                  Asociar Sensores: {modalAsociar.nombre}
                </h3>
                <span style={{ fontSize: 12, color: '#64748b' }}>
                  Radio: {calcularRadio(modalAsociar.diametro)} m · Centro: {modalAsociar.lat},{' '}
                  {modalAsociar.lng}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalAsociar(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: 0 }}>
              <table className="sigri-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}></th>
                    <th>Código</th>
                    <th>Tipo</th>
                    <th>Proximidad al Radio</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sensores.map((s) => {
                    const prox = estaDentroDeZona(s.lat, s.lng, modalAsociar);
                    return (
                      <tr key={s.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={seleccionSensores.includes(s.id)}
                            onChange={() => toggleSensor(s.id)}
                          />
                        </td>
                        <td style={{ fontWeight: 700 }}>{s.codigo}</td>
                        <td>{s.tipo}</td>
                        <td>
                          {prox.dentro ? (
                            <span className="badge badge-bajo">
                              Dentro del radio ({prox.distancia} m)
                            </span>
                          ) : (
                            <span className="badge badge-inactivo">
                              Fuera del radio ({prox.distancia} m)
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalAsociar(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  asociarSensoresAZona(modalAsociar.id, seleccionSensores);
                  setModalAsociar(null);
                }}
              >
                Guardar Asociación ({seleccionSensores.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
