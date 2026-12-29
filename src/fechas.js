// Fechas de un evento, en texto. Se usan mediodías para que no baile el día por la zona horaria.
const dia = (f) => new Date(`${f}T12:00:00`);

export function rangoFechas(e) {
  if (!e?.fecha_inicio) return "Fechas por confirmar";
  const a = dia(e.fecha_inicio), b = dia(e.fecha_fin || e.fecha_inicio);
  const largo = (d) => d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  if (+a === +b) return largo(a);
  if (a.getFullYear() !== b.getFullYear()) return `${largo(a)} – ${largo(b)}`;
  const mismoMes = a.getMonth() === b.getMonth();
  return `${a.toLocaleDateString("es-ES", mismoMes ? { day: "numeric" } : { day: "numeric", month: "long" })} – ${largo(b)}`;
}

export const haTerminado = (e) => !!(e?.fecha_fin || e?.fecha_inicio) && dia(e.fecha_fin || e.fecha_inicio) < new Date(new Date().setHours(0, 0, 0, 0));

// Semanas de lunes a domingo que toca el evento: [{ id, nota }]
export function semanasDe(e) {
  if (!e?.fecha_inicio) return [];
  const fin = dia(e.fecha_fin || e.fecha_inicio), corta = (d) => d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  const lista = [];
  for (let d = dia(e.fecha_inicio); d <= fin && lista.length < 20;) {
    const domingo = new Date(d); domingo.setDate(d.getDate() + ((7 - d.getDay()) % 7));
    const hasta = domingo < fin ? domingo : fin;
    lista.push({ id: `Semana ${lista.length + 1}`, nota: `${corta(d)} – ${corta(hasta)}` });
    d = new Date(domingo); d.setDate(d.getDate() + 1);
  }
  return lista;
}
