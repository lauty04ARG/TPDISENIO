import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { calcularRadio, estaDentroDeZona } from '../utils/geo';

const STORAGE_KEY = 'sigri_state_v1';
const CHANNEL_NAME = 'sigri_realtime_sync';

export const ESTADOS_SENSOR = [
  'Activo',
  'Inactivo',
  'En mantenimiento',
  'Desconectado',
  'Baja',
];

export const ESTADOS_ALERTA = [
  'Activa',
  'En análisis',
  'Atendida',
  'Cerrada',
  'Descartada',
];

export const NIVELES_RIESGO = ['Crítico', 'Alto', 'Medio', 'Bajo'];

export const TIPOS_SENSOR = [
  { nombre: 'Nivel Fluvial (m)', unidad: 'm', minSim: 0.5, maxSim: 5.5 },
  { nombre: 'Pluviómetro (mm/h)', unidad: 'mm/h', minSim: 0, maxSim: 95 },
  { nombre: 'Caudalímetro (m/s)', unidad: 'm/s', minSim: 0.2, maxSim: 5.0 },
];

// Coordenadas reales: UTN Facultad Regional La Plata (Av. 60 y 124) y alrededores
const INITIAL_DATA = {
  zonas: [
    {
      id: 'ZR-01',
      nombre: 'Campus UTN FRLP - Av. 60 y 124',
      descripcion: 'Sector universitario y calle 124 con riesgo de anegamiento pluvial rápido.',
      nivelRiesgo: 'Crítico',
      lat: -34.9035,
      lng: -57.9378,
      diametro: 900,
      sensoresIds: ['H-01', 'PLUV-01'],
    },
    {
      id: 'ZR-02',
      nombre: 'Arroyo del Gato - Sector Norte',
      descripcion: 'Cuenca urbana con crecidas súbitas ante lluvias intensas.',
      nivelRiesgo: 'Alto',
      lat: -34.8945,
      lng: -57.9585,
      diametro: 1400,
      sensoresIds: ['H-02', 'H-03'],
    },
    {
      id: 'ZR-03',
      nombre: 'Parque Saavedra / Casco Urbano',
      descripcion: 'Zona de amortiguación hídrica y drenaje pluvial.',
      nivelRiesgo: 'Medio',
      lat: -34.9315,
      lng: -57.9425,
      diametro: 1000,
      sensoresIds: ['H-04'],
    },
  ],
  sensores: [
    {
      id: 'H-01',
      codigo: 'H-01',
      tipo: 'Nivel Fluvial (m)',
      lat: -34.9042,
      lng: -57.9385,
      estado: 'Activo',
      ubicacion: 'Av. 60 y 124 (Frente UTN FRLP)',
    },
    {
      id: 'PLUV-01',
      codigo: 'PLUV-01',
      tipo: 'Pluviómetro (mm/h)',
      lat: -34.9022,
      lng: -57.9362,
      estado: 'Activo',
      ubicacion: 'Estación Meteorológica Bosque Este',
    },
    {
      id: 'H-02',
      codigo: 'H-02',
      tipo: 'Nivel Fluvial (m)',
      lat: -34.8952,
      lng: -57.9570,
      estado: 'Activo',
      ubicacion: 'Puente Arroyo del Gato',
    },
    {
      id: 'H-03',
      codigo: 'H-03',
      tipo: 'Caudalímetro (m/s)',
      lat: -34.8975,
      lng: -57.9610,
      estado: 'En mantenimiento',
      ubicacion: 'Derivador Norte',
    },
    {
      id: 'H-04',
      codigo: 'H-04',
      tipo: 'Nivel Fluvial (m)',
      lat: -34.9318,
      lng: -57.9430,
      estado: 'Desconectado',
      ubicacion: 'Parque Saavedra',
    },
    {
      id: 'RAD-05',
      codigo: 'RAD-05',
      tipo: 'Nivel Fluvial (m)',
      lat: -34.9150,
      lng: -57.9250,
      estado: 'Baja',
      ubicacion: 'Canal Este (Retirado)',
    },
  ],
  umbrales: [
    {
      id: 'UMB-01',
      zonaId: 'ZR-01',
      tipoSensor: 'Nivel Fluvial (m)',
      minimo: 0.2,
      maximo: 2.5,
    },
    {
      id: 'UMB-02',
      zonaId: 'ZR-01',
      tipoSensor: 'Pluviómetro (mm/h)',
      minimo: null,
      maximo: 45,
    },
    {
      id: 'UMB-03',
      zonaId: 'ZR-02',
      tipoSensor: 'Nivel Fluvial (m)',
      minimo: 0.4,
      maximo: 3.2,
    },
  ],
  mediciones: [
    {
      id: 'MED-101',
      sensorId: 'H-01',
      valor: 2.85,
      unidad: 'm',
      fechaHora: new Date(Date.now() - 12 * 60000).toISOString(),
      origen: 'Simulación Manual',
      superaUmbral: true,
    },
    {
      id: 'MED-100',
      sensorId: 'PLUV-01',
      valor: 38.0,
      unidad: 'mm/h',
      fechaHora: new Date(Date.now() - 25 * 60000).toISOString(),
      origen: 'Simulación Automática',
      superaUmbral: false,
    },
    {
      id: 'MED-099',
      sensorId: 'H-02',
      valor: 2.1,
      unidad: 'm',
      fechaHora: new Date(Date.now() - 40 * 60000).toISOString(),
      origen: 'Simulación Automática',
      superaUmbral: false,
    },
  ],
  alertas: [
    {
      id: 'ALT-2026-001',
      zonaId: 'ZR-01',
      sensorId: 'H-01',
      valorDetectado: '2.85 m',
      nivel: 'Crítico',
      descripcion: 'Superación de umbral máximo (2.50 m) en Campus UTN FRLP.',
      estado: 'Activa',
      fechaHora: new Date(Date.now() - 12 * 60000).toISOString(),
      observaciones: 'Generada automáticamente al evaluar medición simulada.',
    },
  ],
  refugios: [
    {
      id: 'REF-01',
      nombre: 'Polideportivo Municipal',
      descripcion: 'Centro municipal de referencia informativa en cota alta.',
      lat: -34.9098,
      lng: -57.9345,
    },
    {
      id: 'REF-02',
      nombre: 'Escuela Primaria N° 18',
      descripcion: 'Edificio escolar habilitado como punto de referencia vecinal.',
      lat: -34.8995,
      lng: -57.9490,
    },
  ],
  jobActivo: false,
  ultimaSincronizacion: new Date().toISOString(),
};

const SigriContext = createContext(null);

export function SigriProvider({ children }) {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_DATA;
  });

  const persistAndBroadcast = useCallback((nextData) => {
    const stamped = { ...nextData, ultimaSincronizacion: new Date().toISOString() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.postMessage(stamped);
      bc.close();
    } catch {
      // ignore
    }
    return stamped;
  }, []);

  const updateState = useCallback(
    (updater) => {
      setData((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        return persistAndBroadcast(next);
      });
    },
    [persistAndBroadcast]
  );

  // Escucha cambios en tiempo real desde otras pestañas/ventanas
  useEffect(() => {
    let bc;
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (ev) => {
        if (ev.data) setData(ev.data);
      };
    } catch {
      // ignore
    }
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setData(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      if (bc) bc.close();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const recargarDesdeStorage = useCallback(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setData(JSON.parse(saved));
        return;
      }
    } catch {
      // ignore
    }
    setData((prev) => ({ ...prev, ultimaSincronizacion: new Date().toISOString() }));
  }, []);

  // Evaluar umbrales y generar alertas automáticamente al registrar una medición
  const procesarMedicion = useCallback(
    (sensorId, valorNumerico, origen = 'Simulación Manual') => {
      updateState((prev) => {
        const sensor = prev.sensores.find((s) => s.id === sensorId);
        if (!sensor) return prev;
        const tipoMeta = TIPOS_SENSOR.find((t) => t.nombre === sensor.tipo);
        const unidad = tipoMeta ? tipoMeta.unidad : '';
        const ahora = new Date().toISOString();

        // Buscar zonas asociadas al sensor (manualmente o por proximidad)
        const zonasAsociadas = prev.zonas.filter(
          (z) =>
            z.sensoresIds.includes(sensor.id) ||
            estaDentroDeZona(sensor.lat, sensor.lng, z).dentro
        );

        let superaAlguno = false;
        const nuevasAlertas = [];

        zonasAsociadas.forEach((zona) => {
          const umbralesAplicables = prev.umbrales.filter(
            (u) => u.zonaId === zona.id && u.tipoSensor === sensor.tipo
          );
          umbralesAplicables.forEach((u) => {
            const pasaMin = u.minimo !== null && u.minimo !== '' && valorNumerico < Number(u.minimo);
            const pasaMax = u.maximo !== null && u.maximo !== '' && valorNumerico > Number(u.maximo);
            if (pasaMin || pasaMax) {
              superaAlguno = true;
              const motivo = pasaMax
                ? `Superó el límite máximo (${u.maximo} ${unidad})`
                : `Por debajo del límite mínimo (${u.minimo} ${unidad})`;
              nuevasAlertas.push({
                id: `ALT-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
                zonaId: zona.id,
                sensorId: sensor.id,
                valorDetectado: `${valorNumerico} ${unidad}`,
                nivel: zona.nivelRiesgo === 'Bajo' ? 'Medio' : zona.nivelRiesgo,
                descripcion: `${motivo} en ${zona.nombre}.`,
                estado: 'Activa',
                fechaHora: ahora,
                observaciones: `Origen: ${origen}.`,
              });
            }
          });
        });

        const nuevaMedicion = {
          id: `MED-${Date.now().toString().slice(-6)}`,
          sensorId: sensor.id,
          valor: Number(valorNumerico),
          unidad,
          fechaHora: ahora,
          origen,
          superaUmbral: superaAlguno,
        };

        return {
          ...prev,
          mediciones: [nuevaMedicion, ...prev.mediciones].slice(0, 200),
          alertas: [...nuevasAlertas, ...prev.alertas],
        };
      });
    },
    [updateState]
  );

  // Job automático de simulación periódica para sensores Activos
  useEffect(() => {
    if (!data.jobActivo) return;
    const interval = setInterval(() => {
      setData((prev) => {
        const activos = prev.sensores.filter((s) => s.estado === 'Activo');
        if (activos.length === 0) return prev;
        const elegido = activos[Math.floor(Math.random() * activos.length)];
        const tipoMeta = TIPOS_SENSOR.find((t) => t.nombre === elegido.tipo) || TIPOS_SENSOR[0];
        const valor = Number(
          (tipoMeta.minSim + Math.random() * (tipoMeta.maxSim - tipoMeta.minSim)).toFixed(2)
        );
        const ahora = new Date().toISOString();
        const zonasAsociadas = prev.zonas.filter(
          (z) =>
            z.sensoresIds.includes(elegido.id) ||
            estaDentroDeZona(elegido.lat, elegido.lng, z).dentro
        );
        let supera = false;
        const nuevasAlertas = [];
        zonasAsociadas.forEach((zona) => {
          prev.umbrales
            .filter((u) => u.zonaId === zona.id && u.tipoSensor === elegido.tipo)
            .forEach((u) => {
              const pasaMin = u.minimo !== null && u.minimo !== '' && valor < Number(u.minimo);
              const pasaMax = u.maximo !== null && u.maximo !== '' && valor > Number(u.maximo);
              if (pasaMin || pasaMax) {
                supera = true;
                nuevasAlertas.push({
                  id: `ALT-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
                  zonaId: zona.id,
                  sensorId: elegido.id,
                  valorDetectado: `${valor} ${tipoMeta.unidad}`,
                  nivel: zona.nivelRiesgo === 'Bajo' ? 'Medio' : zona.nivelRiesgo,
                  descripcion: `Lectura automática fuera de umbral en ${zona.nombre}.`,
                  estado: 'Activa',
                  fechaHora: ahora,
                  observaciones: 'Generada por Job Automático de Simulación.',
                });
              }
            });
        });
        const med = {
          id: `MED-${Date.now().toString().slice(-6)}`,
          sensorId: elegido.id,
          valor,
          unidad: tipoMeta.unidad,
          fechaHora: ahora,
          origen: 'Simulación Automática',
          superaUmbral: supera,
        };
        const next = {
          ...prev,
          mediciones: [med, ...prev.mediciones].slice(0, 200),
          alertas: [...nuevasAlertas, ...prev.alertas],
        };
        return persistAndBroadcast(next);
      });
    }, 6000);
    return () => clearInterval(interval);
  }, [data.jobActivo, persistAndBroadcast]);

  // CRUD Zonas
  const guardarZona = (zona) => {
    updateState((prev) => {
      const existe = prev.zonas.some((z) => z.id === zona.id);
      const zonas = existe
        ? prev.zonas.map((z) => (z.id === zona.id ? { ...z, ...zona } : z))
        : [{ ...zona, id: zona.id || `ZR-0${prev.zonas.length + 1}`, sensoresIds: zona.sensoresIds || [] }, ...prev.zonas];
      return { ...prev, zonas };
    });
  };
  const eliminarZona = (id) =>
    updateState((prev) => ({ ...prev, zonas: prev.zonas.filter((z) => z.id !== id) }));
  const asociarSensoresAZona = (zonaId, sensoresIds) =>
    updateState((prev) => ({
      ...prev,
      zonas: prev.zonas.map((z) => (z.id === zonaId ? { ...z, sensoresIds } : z)),
    }));

  // CRUD Sensores
  const guardarSensor = (sensor) => {
    updateState((prev) => {
      const existe = prev.sensores.some((s) => s.id === sensor.id);
      const sensores = existe
        ? prev.sensores.map((s) => (s.id === sensor.id ? { ...s, ...sensor } : s))
        : [{ ...sensor, id: sensor.codigo }, ...prev.sensores];
      return { ...prev, sensores };
    });
  };
  const eliminarSensor = (id) =>
    updateState((prev) => ({ ...prev, sensores: prev.sensores.filter((s) => s.id !== id) }));

  // CRUD Umbrales (no modifica historial de alertas ya generadas)
  const guardarUmbral = (umbral) => {
    updateState((prev) => {
      const existe = prev.umbrales.some((u) => u.id === umbral.id);
      const umbrales = existe
        ? prev.umbrales.map((u) => (u.id === umbral.id ? { ...u, ...umbral } : u))
        : [{ ...umbral, id: `UMB-0${prev.umbrales.length + 1}` }, ...prev.umbrales];
      return { ...prev, umbrales };
    });
  };
  const eliminarUmbral = (id) =>
    updateState((prev) => ({ ...prev, umbrales: prev.umbrales.filter((u) => u.id !== id) }));

  // Actualizar Alerta
  const actualizarAlerta = (id, estado, observaciones) => {
    updateState((prev) => ({
      ...prev,
      alertas: prev.alertas.map((a) =>
        a.id === id ? { ...a, estado, observaciones: observaciones ?? a.observaciones } : a
      ),
    }));
  };

  // CRUD Refugios (solo informativo)
  const guardarRefugio = (refugio) => {
    updateState((prev) => {
      const existe = prev.refugios.some((r) => r.id === refugio.id);
      const refugios = existe
        ? prev.refugios.map((r) => (r.id === refugio.id ? { ...r, ...refugio } : r))
        : [{ ...refugio, id: `REF-0${prev.refugios.length + 1}` }, ...prev.refugios];
      return { ...prev, refugios };
    });
  };
  const eliminarRefugio = (id) =>
    updateState((prev) => ({ ...prev, refugios: prev.refugios.filter((r) => r.id !== id) }));

  const toggleJob = () => updateState((prev) => ({ ...prev, jobActivo: !prev.jobActivo }));
  const resetDemo = () => updateState(INITIAL_DATA);

  return (
    <SigriContext.Provider
      value={{
        data,
        calcularRadio,
        estaDentroDeZona,
        recargarDesdeStorage,
        procesarMedicion,
        guardarZona,
        eliminarZona,
        asociarSensoresAZona,
        guardarSensor,
        eliminarSensor,
        guardarUmbral,
        eliminarUmbral,
        actualizarAlerta,
        guardarRefugio,
        eliminarRefugio,
        toggleJob,
        resetDemo,
      }}
    >
      {children}
    </SigriContext.Provider>
  );
}

export function useSigri() {
  return useContext(SigriContext);
}
