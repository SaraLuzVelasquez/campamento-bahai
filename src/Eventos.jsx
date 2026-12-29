import { useState } from "react";
import { supabase, EVENTO } from "./supabase.js";
import { rangoFechas } from "./fechas.js";

const CAMPO = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-300";
const PRINCIPAL = "bg-violet-600 text-white py-3 px-5 rounded-xl text-sm font-semibold hover:bg-violet-700 disabled:opacity-40";
const Campo = ({ label, ayuda, children }) => (
  <label className="block"><span className="text-[13px] font-medium text-gray-600 mb-1 block">{label}</span>{children}{ayuda && <span className="text-[13px] text-gray-500 mt-1 block">{ayuda}</span>}</label>
);

const aTexto = (programa) => (programa || []).map(p => `${p.hora} ${p.titulo}`.trim()).join("\n");
const aPrograma = (texto) => texto.split("\n").map(l => l.trim()).filter(Boolean).map(l => {
  const m = l.match(/^(\d{1,2}[:.]\d{2})\s*[-–]?\s*(.*)$/);
  return m ? { hora: m[1].replace(".", ":"), titulo: m[2] } : { hora: "", titulo: l };
});

function EventoForm({ evento, eventos, onGuardado, onCancelar }) {
  const anterior = eventos.find(e => e.id === EVENTO.id);
  const base = evento || { nombre: "", fecha_inicio: "", fecha_fin: "", lugar: anterior?.lugar, horario: anterior?.horario, programa: anterior?.programa, talleres_objetivo: anterior?.talleres_objetivo, principal: true };
  const [f, setF] = useState({ ...base, fecha_inicio: base.fecha_inicio || "", fecha_fin: base.fecha_fin || "", lugar: base.lugar || "", horario: base.horario || "", talleres_objetivo: String(base.talleres_objetivo ?? 0) });
  const [programa, setPrograma] = useState(aTexto(base.programa));
  const [origen, setOrigen] = useState(EVENTO.id || "");
  const [familias, setFamilias] = useState(true);
  const [voluntarios, setVoluntarios] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const pon = (k) => (e) => setF(p => ({ ...p, [k]: e.target.value }));

  const guardar = async (e) => {
    e.preventDefault();
    if (!f.nombre.trim()) return setError("Escribe un nombre para el evento.");
    if (f.fecha_fin && !f.fecha_inicio) return setError("Pon también la fecha de inicio.");
    if (f.fecha_fin && f.fecha_fin < f.fecha_inicio) return setError("La fecha de fin es anterior a la de inicio.");
    setGuardando(true); setError("");
    const datos = {
      nombre: f.nombre.trim(), fecha_inicio: f.fecha_inicio || null, fecha_fin: f.fecha_fin || f.fecha_inicio || null,
      lugar: f.lugar.trim() || null, horario: f.horario.trim() || null, programa: aPrograma(programa),
      talleres_objetivo: Number(f.talleres_objetivo) || 0, principal: f.principal,
    };
    const { data, error: err } = evento
      ? await supabase.from("eventos").update(datos).eq("id", evento.id).select().single()
      : await supabase.rpc("crear_evento", { p: datos, p_voluntarios_de: voluntarios && origen ? origen : null }).select().single();
    if (err) { setGuardando(false); return setError("No se ha podido guardar el evento. Inténtalo de nuevo."); }
    let faltanFamilias = false;
    if (!evento && familias && origen) {
      const { data: partes, error: e1 } = await supabase.from("evento_familias").select("familia_id, hijos").eq("evento_id", origen);
      const { error: e2 } = !e1 && partes.length
        ? await supabase.from("evento_familias").insert(partes.map(p => ({ evento_id: data.id, familia_id: p.familia_id, hijos: p.hijos, servicio: null })))
        : { error: null };
      faltanFamilias = !!(e1 || e2);
    }
    setGuardando(false);
    onGuardado(data, !evento, faltanFamilias);
  };

  return (
    <form onSubmit={guardar} className="space-y-4">
      <Campo label="Nombre"><input className={CAMPO} value={f.nombre} onChange={pon("nombre")} placeholder="Ej: Campamento Urbano 2027" autoFocus /></Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo label="Empieza"><input type="date" className={CAMPO} value={f.fecha_inicio} onChange={pon("fecha_inicio")} /></Campo>
        <Campo label="Termina"><input type="date" className={CAMPO} min={f.fecha_inicio} value={f.fecha_fin} onChange={pon("fecha_fin")} /></Campo>
      </div>
      <Campo label="Lugar"><input className={CAMPO} value={f.lugar} onChange={pon("lugar")} /></Campo>
      <Campo label="Horario"><input className={CAMPO} value={f.horario} onChange={pon("horario")} placeholder="Ej: De 9 a 14 h" /></Campo>
      <Campo label="Un día en el evento" ayuda="Una línea por actividad, empezando por la hora."><textarea rows={6} className={CAMPO} value={programa} onChange={e => setPrograma(e.target.value)} placeholder={"9:00 Oraciones\n9:30 Sesión"} /></Campo>
      <Campo label="Talleres que hacen falta"><input type="number" min="0" className={`${CAMPO} max-w-[120px]`} value={f.talleres_objetivo} onChange={pon("talleres_objetivo")} /></Campo>
      <label className="flex items-start gap-3 bg-white rounded-2xl border border-gray-100 p-4">
        <input type="checkbox" className="w-5 h-5 mt-0.5 accent-violet-600" checked={f.principal} disabled={evento?.principal} onChange={e => setF(p => ({ ...p, principal: e.target.checked }))} />
        <span className="text-sm text-gray-800"><b className="font-semibold">Evento principal</b><span className="block text-[13px] text-gray-500">Es el que se abre al entrar y el que ven las familias en su página.{evento?.principal ? " Para cambiarlo, marca otro evento." : ""}</span></span>
      </label>
      {!evento && eventos.length > 0 && (
        <fieldset className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4">
          <legend className="sr-only">Qué traer de otro evento</legend>
          <Campo label="Para no empezar de cero, traer de"><select className={CAMPO} value={origen} onChange={e => setOrigen(e.target.value)}>{eventos.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></Campo>
          {[["Todas las familias", "Padres, teléfonos e hijos. Los chats se quedan en su evento.", familias, setFamilias], ["Todos los voluntarios", "Con su teléfono y sus tareas.", voluntarios, setVoluntarios]].map(([t, nota, v, pon]) => (
            <label key={t} className="flex items-start gap-3">
              <input type="checkbox" className="w-5 h-5 mt-0.5 accent-violet-600" checked={v} onChange={e => pon(e.target.checked)} />
              <span className="text-sm text-gray-800"><b className="font-semibold">{t}</b><span className="block text-[13px] text-gray-500">{nota}</span></span>
            </label>
          ))}
        </fieldset>
      )}
      {error && <p role="alert" className="text-red-600 text-sm bg-red-50 rounded-xl px-3 py-2">{error}</p>}
      <div className="flex gap-2">
        <button disabled={guardando} className={`${PRINCIPAL} flex-1`}>{guardando ? "Guardando..." : evento ? "Guardar cambios" : "Crear evento"}</button>
        <button type="button" onClick={onCancelar} className="px-4 py-3 rounded-xl text-sm text-gray-500">Cancelar</button>
      </div>
    </form>
  );
}

export function EventosScreen({ eventos, esAdmin, onElegir, onGuardado }) {
  const [editando, setEditando] = useState(null); // null | "nuevo" | evento
  if (editando) return (
    <EventoForm evento={editando === "nuevo" ? null : editando} eventos={eventos} onCancelar={() => setEditando(null)}
      onGuardado={(...a) => { setEditando(null); onGuardado(...a); }} />
  );
  return (
    <div className="space-y-3">
      {esAdmin && <button onClick={() => setEditando("nuevo")} className={PRINCIPAL}>+ Nuevo evento</button>}
      {eventos.map(e => {
        const abierto = e.id === EVENTO.id;
        return (
          <div key={e.id} className={`bg-white rounded-2xl border flex items-center ${abierto ? "border-violet-600 ring-1 ring-violet-600" : "border-gray-100"}`}>
            <button onClick={() => onElegir(e.id)} aria-current={abierto || undefined} className="flex-1 min-w-0 text-left px-4 py-4">
              <span className="font-semibold text-gray-900">{e.nombre}</span>
              <span className="block text-[13px] text-gray-500 mt-0.5">{rangoFechas(e)}</span>
              {(abierto || e.principal) && <span className="block text-[13px] text-violet-600 font-medium mt-1">{[abierto && "Abierto ahora", e.principal && "Principal"].filter(Boolean).join(" · ")}</span>}
            </button>
            {esAdmin && <button onClick={() => setEditando(e)} aria-label={`Editar ${e.nombre}`} className="text-sm text-violet-600 font-semibold px-4 py-4">Editar</button>}
          </div>
        );
      })}
    </div>
  );
}

// Familias que ya tienen ficha pero todavía no participan en el evento abierto
export function TraerFamilias({ fichas, participaciones, eventos, onTraidas }) {
  const [origen, setOrigen] = useState("");
  const yaEstan = new Set(participaciones.filter(p => p.evento_id === EVENTO.id).map(p => p.familia_id));
  const libres = fichas.filter(f => !yaEstan.has(f.id));
  // De un evento concreto se traen los hijos tal y como estaban en él
  const disponibles = !origen ? libres : libres.flatMap(f => {
    const p = participaciones.find(x => x.evento_id === origen && x.familia_id === f.id);
    return p ? [{ ...f, hijos: p.hijos }] : [];
  });
  const otros = eventos.filter(e => e.id !== EVENTO.id);
  const [elegidas, setElegidas] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const traer = async (ids) => {
    setGuardando(true); setError("");
    const filas = disponibles.filter(f => ids.includes(f.id)).map(f => ({ evento_id: EVENTO.id, familia_id: f.id, hijos: f.hijos || [], servicio: null }));
    const { data, error: err } = await supabase.from("evento_familias").insert(filas).select();
    setGuardando(false);
    if (err) return setError("No se han podido añadir. Inténtalo de nuevo.");
    onTraidas(data);
  };
  if (!libres.length) return <p className="text-sm text-gray-500 py-6 text-center">Todas las familias ya están en este evento.</p>;
  return (
    <div className="space-y-2.5">
      <p className="text-sm text-gray-600">Se conservan sus datos de contacto. Revisa después la edad y el grado de los hijos, que pueden haber cambiado.</p>
      {otros.length > 0 && (
        <Campo label="Del evento"><select className={CAMPO} value={origen} onChange={e => { setOrigen(e.target.value); setElegidas([]); }}>
          <option value="">Todos los eventos</option>{otros.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select></Campo>
      )}
      {disponibles.length > 0
        ? <button onClick={() => traer(disponibles.map(f => f.id))} disabled={guardando} className={`${PRINCIPAL} w-full`}>{guardando ? "Trayendo..." : `Traer a todas (${disponibles.length})`}</button>
        : <p className="text-sm text-gray-500 py-4 text-center">Las familias de ese evento ya están en este.</p>}
      {disponibles.length > 0 && <p className="text-[13px] text-gray-500 pt-2">O marca solo algunas:</p>}
      {disponibles.map(f => (
        <label key={f.id} className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 px-4 py-3 cursor-pointer hover:border-violet-300">
          <input type="checkbox" className="w-5 h-5 accent-violet-600" checked={elegidas.includes(f.id)} onChange={() => setElegidas(p => p.includes(f.id) ? p.filter(x => x !== f.id) : [...p, f.id])} />
          <span className="min-w-0"><span className="block font-semibold text-gray-800">{f.nombre}</span><span className="block text-[13px] text-gray-500 truncate">{(f.hijos || []).map(h => h.nombre).join(" · ") || "Sin hijos registrados"}</span></span>
        </label>
      ))}
      {error && <p role="alert" className="text-red-600 text-sm bg-red-50 rounded-xl px-3 py-2">{error}</p>}
      {elegidas.length > 0 && <button onClick={() => traer(elegidas)} disabled={guardando} className={`${PRINCIPAL} w-full sticky bottom-0`}>{guardando ? "Trayendo..." : `Traer a las ${elegidas.length} marcadas`}</button>}
    </div>
  );
}
