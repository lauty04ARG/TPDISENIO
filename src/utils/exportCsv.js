export function descargarCsv(nombreArchivo, encabezados, filas) {
  const escapar = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const lineas = [
    encabezados.map(escapar).join(';'),
    ...filas.map((fila) => fila.map(escapar).join(';')),
  ];
  const blob = new Blob(['\uFEFF' + lineas.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(url);
}
