import { useEffect, useRef, useState } from "react";
import { rangoFechas, haTerminado } from "./fechas.js";

// ── Vista de ordenador: menú lateral, barra superior y panel de inicio ────────

const TRAZOS = {
  inicio: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  familias: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.3 3.3 0 0 1 0 6.3M18 14.5c2.1.8 3.5 2.8 3.5 5.5",
  participantes: "M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5",
  voluntarios: "M12 20s-8-4.7-8-10.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6C20 15.3 12 20 12 20Z",
  servicios: "M4 5h16v11H4zM12 16v4M8 20h8M12 2v3",
  visitas: "M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2ZM12 6v14",
  comunicado: "M4 10v4h3l8 5V5L7 10H4ZM18.5 9a4 4 0 0 1 0 6",
  ia: "M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3ZM19 16v4M17 18h4",
  ajustes: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  mas: "M12 5v14M5 12h14",
  enlace: "M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1-1",
  buscar: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20.5 20.5 16 16",
  flecha: "M7 17 17 7M9 7h8v8",
  salir: "M14 4H5v16h9M10 12h11M17.5 8.5 21 12l-3.5 3.5",
};

export function Icono({ nombre, className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}

export function MenuLateral({ evento, onEventos, activo, onIr, onComunicados, onAsistente, onAdmin, onSalir }) {
  const principal = [
    { id: "home", label: "Inicio", icono: "inicio" },
    { id: "familias", label: "Familias", icono: "familias" },
    { id: "participantes", label: "Participantes", icono: "participantes" },
    { id: "voluntarios", label: "Voluntarios", icono: "voluntarios" },
    { id: "servicios", label: "Talleres y servicios", icono: "servicios" },
    { id: "actividad", label: "Visitas", icono: "visitas" },
  ];
  const herramientas = [
    onComunicados && { label: "Comunicados", icono: "comunicado", accion: onComunicados },
    onAsistente && { label: "Preguntar a la IA", icono: "ia", accion: onAsistente },
    onAdmin && { label: "Administración", icono: "ajustes", accion: onAdmin },
  ].filter(Boolean);
  const base = "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[15px] font-medium text-left transition-colors";

  return (
    <aside className="hidden lg:flex w-64 flex-shrink-0 flex-col bg-white rounded-[28px] m-5 mr-0 p-3 overflow-y-auto">
      <button onClick={onEventos} aria-label={`Evento abierto: ${evento?.nombre || "ninguno"}. Cambiar o crear evento`} className="group text-left px-4 pt-4 pb-4 mb-3 rounded-[20px] hover:bg-violet-50 transition-colors">
        <span className="titulo-ancho block text-[22px] leading-[1.08] font-bold text-tinta break-words">{evento?.nombre || "Eventos"}</span>
        <span className="block text-[13px] text-gray-500 mt-1.5">{rangoFechas(evento)}</span>
        <span className="flex items-center gap-1.5 text-[14px] font-semibold text-violet-600 mt-3">Cambiar evento<svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 9l4-4 4 4M8 15l4 4 4-4" /></svg></span>
      </button>
      <nav className="space-y-1" aria-label="Secciones">
        {principal.map(i => (
          <button key={i.id} onClick={() => onIr(i.id)} aria-current={activo === i.id ? "page" : undefined}
            className={`${base} ${activo === i.id ? "bg-violet-600 text-white" : "text-tinta hover:bg-violet-50"}`}>
            <Icono nombre={i.icono} />{i.label}
          </button>
        ))}
      </nav>
      {herramientas.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-1">
          {herramientas.map(i => (
            <button key={i.label} onClick={i.accion} className={`${base} text-tinta hover:bg-violet-50`}><Icono nombre={i.icono} />{i.label}</button>
          ))}
        </div>
      )}
      <div className="mt-auto pt-6 space-y-1">
        <a href="/inscripcion" target="_blank" rel="noopener noreferrer" className={`${base} text-violet-600 hover:bg-violet-50`}><Icono nombre="enlace" />Página de familias</a>
        {onSalir && <button onClick={onSalir} className={`${base} text-gray-500 hover:bg-gray-100`}><Icono nombre="salir" />Cerrar sesión</button>}
      </div>
    </aside>
  );
}

export function BarraSuperior({ titulo, subtitulo, busqueda, onBuscar, nombre, rol, offline }) {
  const ref = useRef(null);
  useEffect(() => {
    const atajo = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener("keydown", atajo);
    return () => window.removeEventListener("keydown", atajo);
  }, []);

  return (
    <div className="hidden lg:block">
      <div className="flex items-center justify-between gap-6 mb-7">
        <label className="flex items-center gap-3 bg-white rounded-2xl px-4 h-12 w-full max-w-md text-gray-500 focus-within:ring-2 focus-within:ring-violet-300">
          <Icono nombre="buscar" />
          <input ref={ref} type="search" value={busqueda} onChange={e => onBuscar(e.target.value)} placeholder="Buscar familia o hijo"
            className="flex-1 min-w-0 bg-transparent text-[15px] text-tinta placeholder:text-gray-500 outline-none focus-visible:outline-none" />
          <kbd className="font-sans text-[13px] bg-gray-100 rounded-lg px-2 py-1">⌘ K</kbd>
        </label>
        {nombre && (
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="w-11 h-11 rounded-full bg-violet-600 text-white flex items-center justify-center font-semibold">{nombre[0].toUpperCase()}</div>
            <div><p className="text-[15px] font-semibold text-tinta leading-tight">{nombre}</p><p className="text-[13px] text-gray-500">{rol}</p></div>
          </div>
        )}
      </div>
      <h1 className="titulo-ancho text-[28px] leading-tight font-semibold text-tinta">{titulo}</h1>
      {subtitulo && <p className="text-[15px] text-gray-600 mt-1">{subtitulo}</p>}
      {offline && <p className="text-sm text-amber-700 mt-2">Sin conexión: puede que no veas los últimos cambios.</p>}
    </div>
  );
}

function Tarjeta({ titulo, nota, className = "", children }) {
  return (
    <section className={`bg-white rounded-[28px] p-6 min-w-0 ${className}`}>
      <div className="mb-4">
        <h2 className="titulo-ancho text-[17px] font-semibold text-tinta">{titulo}</h2>
        {nota && <p className="text-[13px] text-gray-500 mt-0.5">{nota}</p>}
      </div>
      {children}
    </section>
  );
}

const listaHijos = (f) => (f.hijos || []).map(h => typeof h === "string" ? { nombre: h, curso: "Huevito" } : h);
const DIA = 24 * 60 * 60 * 1000;
const fechaCorta = (d) => new Date(d).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
// Textos como "no" o "ninguna" en alergias no cuentan como alergia
const tieneAlergia = (h) => !!h.alergias?.trim() && !/^(no|ninguna?|nada|sin alergias?|n\/a|-+)[.\s]*$/i.test(h.alergias.trim());

// Seis semanas que terminan en la de la última conversación registrada
function conversacionesPorSemana(conversaciones) {
  if (!conversaciones.length) return [];
  const ultima = new Date(Math.max(...conversaciones.map(c => new Date(c.created_at).getTime())));
  const lunes = new Date(ultima.getFullYear(), ultima.getMonth(), ultima.getDate() - ((ultima.getDay() + 6) % 7));
  return Array.from({ length: 6 }, (_, i) => {
    const desde = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() - 7 * (5 - i));
    const hasta = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() + 7);
    const dentro = conversaciones.filter(c => { const t = new Date(c.created_at); return t >= desde && t < hasta; });
    const familias = dentro.filter(c => !c.autor_id).length;
    return { etiqueta: fechaCorta(desde), equipo: dentro.length - familias, familias };
  });
}

export function PanelInicio({
  evento, onTraerFamilias, familias, voluntarios, talleres, conversaciones = [], perfiles = [], cursos, esAdmin, semanaPorGrado = [],
  onIr, onVerCurso, onVerFamilia, onVerLista, onNuevaFamilia, onComunicados, onAsistente, onAdmin,
}) {
  const [copiado, setCopiado] = useState("");
  const enlace = `${window.location.origin}/inscripcion`;
  const copiar = async () => {
    try { await navigator.clipboard.writeText(enlace); setCopiado("Enlace copiado"); }
    catch { setCopiado("No se pudo copiar"); }
    setTimeout(() => setCopiado(""), 2500);
  };

  const participantes = familias.flatMap(f => listaHijos(f).map(h => ({ ...h, familia: f })));
  const porCurso = cursos.map(c => ({ curso: c, n: participantes.filter(p => (p.curso || "Huevito") === c).length }));
  const maxCurso = Math.max(1, ...porCurso.map(c => c.n));

  const ultima = {};
  conversaciones.forEach(c => { if (!ultima[c.familia_id] || c.created_at > ultima[c.familia_id].created_at) ultima[c.familia_id] = c; });
  const respondieron = familias.filter(f => ultima[f.id] && !ultima[f.id].autor_id).length;
  const esperando = familias.filter(f => ultima[f.id]?.autor_id).length;
  const sinHablar = familias.length - respondieron - esperando;
  const estados = [
    { n: respondieron, label: "Han respondido", clase: "bg-violet-600 text-white", ver: () => onVerLista("Han respondido", familias.filter(f => ultima[f.id] && !ultima[f.id].autor_id)) },
    { n: esperando, label: "Esperan respuesta", clase: "bg-tinta rayado text-white", ver: () => onVerLista("Esperan respuesta", familias.filter(f => ultima[f.id]?.autor_id)) },
    { n: sinHablar, label: "Sin conversación", clase: "bg-gray-300 text-tinta", ver: () => onVerLista("Sin conversación", familias.filter(f => !ultima[f.id])) },
  ];
  const semanas = conversacionesPorSemana(conversaciones);
  const maxSemana = Math.max(1, ...semanas.flatMap(s => [s.equipo, s.familias]));
  const recientes = [...conversaciones].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5)
    .map(c => ({ ...c, familia: familias.find(f => f.id === c.familia_id), autor: perfiles.find(p => p.id === c.autor_id)?.nombre }))
    .filter(c => c.familia);

  const pendientes = perfiles.filter(p => !p.aprobado && !p.is_admin).length;
  const conAlergias = familias.filter(f => listaHijos(f).some(tieneAlergia));
  const sinTelefono = familias.filter(f => !f.telefono);
  const sinEdad = familias.filter(f => listaHijos(f).some(h => !h.edad));
  const atencion = [
    { n: conAlergias.length, label: "Familias con alergias", nota: "Tenlas a mano en meriendas y salidas", ver: () => onVerLista("Familias con alergias", conAlergias) },
    { n: sinTelefono.length, label: "Familias sin teléfono", nota: "No les llegan los comunicados", ver: () => onVerLista("Familias sin teléfono", sinTelefono) },
    { n: sinEdad.length, label: "Familias con edades por completar", nota: "Falta la edad de algún hijo", ver: () => onVerLista("Edades por completar", sinEdad) },
    esAdmin && { n: pendientes, label: "Cuentas por aprobar", nota: "Personas que han pedido acceso", ver: onAdmin },
  ].filter(a => a && a.n > 0);

  const acciones = [
    { label: "Nueva familia", icono: "mas", accion: onNuevaFamilia },
    { label: "Nuevo comunicado", icono: "comunicado", accion: onComunicados },
    { label: "Preguntar a la IA", icono: "ia", accion: onAsistente },
    { label: "Visitas", icono: "visitas", accion: () => onIr("actividad") },
    { label: "Talleres", icono: "servicios", accion: () => onIr("servicios") },
    { label: copiado || "Copiar enlace familias", icono: "enlace", accion: copiar },
  ];

  const cifras = [
    { label: "Familias", n: familias.length, icono: "familias", ir: "familias" },
    { label: "Participantes", n: participantes.length, icono: "participantes", ir: "participantes" },
    { label: "Voluntarios", n: voluntarios.length, icono: "voluntarios", ir: "voluntarios" },
  ];

  return (
    <div className="hidden lg:block space-y-5 pb-6">
      {familias.length === 0 && (
        <section className="bg-violet-600 text-white rounded-[28px] p-6 flex items-center justify-between gap-6">
          <div><h2 className="titulo-ancho text-[20px] font-semibold">{evento?.nombre} aún no tiene familias</h2>
            <p className="text-[15px] text-white/85 mt-1">{onTraerFamilias ? "Trae las que ya conocéis o añade una nueva." : "Añade la primera para empezar."}</p></div>
          {onTraerFamilias && <button onClick={onTraerFamilias} className="bg-white text-tinta rounded-2xl px-5 py-3.5 text-[15px] font-semibold hover:bg-violet-50 flex-shrink-0">Traer familias</button>}
        </section>
      )}
      <div className={`grid gap-4 grid-cols-3 xl:grid-cols-6`}>
        {acciones.map((a, i) => {
          const clase = `h-[92px] rounded-[24px] flex flex-col items-center justify-center gap-2 px-2 text-[15px] font-medium transition-colors ${i === 0 ? "bg-tinta text-white hover:bg-black" : "bg-white text-tinta hover:bg-violet-50"}`;
          const dentro = <><Icono nombre={a.icono} className={`w-6 h-6 ${i === 0 ? "" : "text-violet-600"}`} /><span aria-live="polite" className="text-center leading-tight">{a.label}</span></>;
          return a.href ? <a key={a.icono} href={a.href} className={clase}>{dentro}</a> : <button key={a.icono} onClick={a.accion} className={clase}>{dentro}</button>;
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.75fr_1fr] gap-5">
        <Tarjeta titulo={evento && haTerminado(evento) ? "Así fue el evento" : "El evento"}>
          <div className="grid grid-cols-3 gap-3 mb-3">
            {cifras.map(c => (
              <button key={c.label} onClick={() => onIr(c.ir)} className="relative text-left bg-[#f1f4fb] hover:bg-violet-100 transition-colors rounded-[22px] p-4">
                <Icono nombre={c.icono} className="absolute right-4 top-4 w-8 h-8 text-violet-300" />
                <span className="block text-[14px] text-gray-600">{c.label}</span>
                <span className="titulo-ancho block text-[38px] leading-tight font-semibold text-tinta">{c.n}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-violet-600 text-white rounded-[22px] p-5">
              <h3 className="font-semibold text-[16px] mb-3">Participantes por grado</h3>
              <div className="space-y-1">
                {porCurso.map(c => (
                  <button key={c.curso} onClick={() => onVerCurso(c.curso)} className="w-[calc(100%+1rem)] flex items-center gap-3 py-1.5 px-2 -mx-2 rounded-xl hover:bg-white/10 text-left text-[14px]">
                    <span className="w-20 flex-shrink-0">{c.curso}</span>
                    <span className="flex-1 h-2 rounded-full bg-white/20 overflow-hidden"><span className="block h-full rounded-full bg-white" style={{ width: `${(c.n / maxCurso) * 100}%` }} /></span>
                    <span className="w-6 text-right font-semibold tabular-nums">{c.n}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="border border-gray-200 rounded-[22px] p-5 min-w-0">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-[16px] text-tinta">Talleres</h3>
                <button onClick={() => onIr("servicios")} aria-label="Ver todos los talleres" className="w-9 h-9 rounded-full bg-gray-100 hover:bg-violet-100 flex items-center justify-center"><Icono nombre="flecha" className="w-4 h-4" /></button>
              </div>
              {talleres.length === 0 ? <p className="text-[14px] text-gray-500">Aún no hay talleres.</p> : (
                <ul className="space-y-3">
                  {talleres.slice(0, 4).map(t => (
                    <li key={t.id} className="flex items-start justify-between gap-3">
                      <div className="min-w-0"><p className="text-[14px] font-medium text-tinta truncate">{t.descripcion}</p><p className="text-[13px] text-gray-500 truncate">{t.quien}</p></div>
                      <span className="text-[13px] bg-[#f1f4fb] rounded-lg px-2 py-1 whitespace-nowrap">{t.fecha ? fechaCorta(`${t.fecha}T12:00:00`) : "Sin fecha"}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Tarjeta>

          <Tarjeta titulo="Últimas conversaciones">
            {recientes.length === 0 ? <p className="text-[14px] text-gray-500">Cuando habléis con una familia, lo verás aquí.</p> : (
              <ul className="space-y-2">
                {recientes.map((c, i) => (
                  <li key={i}>
                    <button onClick={() => onVerFamilia(c.familia)} className="w-full flex items-center gap-3 bg-[#f6f8fc] hover:bg-violet-50 rounded-2xl px-3 py-3 text-left">
                      <span className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${c.autor_id ? "bg-tinta text-white" : "bg-violet-600 text-white"}`}>{(c.autor_id ? (c.autor || "?") : c.familia.nombre)[0].toUpperCase()}</span>
                      <span className="flex-1 min-w-0 text-[14px] leading-snug text-gray-600">
                        {c.autor_id
                          ? <><b className="font-semibold text-tinta">{c.autor || "El equipo"}</b> escribió a <b className="font-semibold text-tinta">{c.familia.nombre}</b></>
                          : <><b className="font-semibold text-tinta">{c.familia.nombre}</b> respondió</>}
                      </span>
                      <span className="text-[13px] text-gray-500 whitespace-nowrap">{fechaCorta(c.created_at)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <h3 className="font-semibold text-[15px] text-tinta mt-5 mb-2">Han respondido en los últimos 7 días</h3>
            <div className="flex flex-wrap gap-2">
              {semanaPorGrado.map(g => (
                <button key={g.curso} onClick={() => onVerCurso(g.curso)} className="bg-[#f1f4fb] hover:bg-violet-100 rounded-xl px-3 py-1.5 text-[13px] text-gray-600">
                  {g.curso} <b className="font-semibold text-tinta tabular-nums">{g.respondieron}/{g.total}</b>
                </button>
              ))}
            </div>
          </Tarjeta>
      </div>

        <div className="grid grid-cols-2 xl:grid-cols-[1.55fr_1fr_.85fr] gap-5">
          <Tarjeta titulo="Mensajes por semana" nota="Últimas seis semanas con actividad" className="col-span-2 xl:col-span-1 flex flex-col">
            {semanas.length === 0 ? <p className="text-[14px] text-gray-500">Todavía no hay mensajes registrados.</p> : (
              <div className="bg-[#f6f8fc] rounded-[22px] p-5 flex-1 flex flex-col">
                <div className="flex gap-5 text-[13px] text-gray-600 mb-4">
                  <span className="flex items-center gap-2"><i className="w-3 h-3 rounded bg-violet-600 rayado" />Del equipo</span>
                  <span className="flex items-center gap-2"><i className="w-3 h-3 rounded bg-tinta" />De las familias</span>
                </div>
                <div className="grid grid-cols-6 gap-3 flex-1">
                  {semanas.map(s => (
                    <div key={s.etiqueta} className="min-w-0 flex flex-col">
                      <div className="flex-1 min-h-44 flex items-stretch justify-center gap-1.5 border-b border-gray-300">
                        {[["equipo", "bg-violet-600 rayado"], ["familias", "bg-tinta"]].map(([k, clase]) => (
                          <div key={k} className="flex-1 max-w-[34px] flex flex-col justify-end items-center">
                            <span className="text-[13px] font-medium text-tinta tabular-nums mb-1">{s[k]}</span>
                            <div className={`w-full rounded-t-lg ${clase}`} style={{ height: `${(s[k] / maxSemana) * 84}%` }} />
                          </div>
                        ))}
                      </div>
                      <p className="text-center text-[13px] text-gray-500 mt-2 whitespace-nowrap">{s.etiqueta}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Tarjeta>

          <div className="flex flex-col gap-5 min-w-0">
            <Tarjeta titulo="Estado de las familias" nota="Según el último mensaje de cada una">
              <div className="flex h-9 rounded-xl overflow-hidden gap-0.5 mb-4">
                {estados.filter(e => e.n > 0).map(e => <div key={e.label} className={e.clase} style={{ width: `${(e.n / Math.max(1, familias.length)) * 100}%` }} />)}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {estados.map(e => (
                  <button key={e.label} onClick={e.ver} className="text-left rounded-xl p-1.5 -m-1.5 hover:bg-violet-50">
                    <span className="flex items-center gap-2"><i className={`w-3 h-3 rounded flex-shrink-0 ${e.clase}`} /><b className="text-[22px] font-semibold text-tinta tabular-nums">{e.n}</b></span>
                    <span className="block text-[13px] leading-tight text-gray-600">{e.label}</span>
                  </button>
                ))}
              </div>
            </Tarjeta>
            <Tarjeta titulo="Necesita atención" className="flex-1">
              {atencion.length === 0 ? <p className="text-[14px] text-gray-500">Todo al día.</p> : (
                <ul className="space-y-2">
                  {atencion.map(a => (
                    <li key={a.label}>
                      <button onClick={a.ver} className="w-full flex items-center gap-3 bg-[#f6f8fc] hover:bg-violet-50 rounded-2xl px-3 py-2.5 text-left">
                        <b className="w-6 text-[16px] text-red-600 tabular-nums">{a.n}</b>
                        <span className="flex-1 min-w-0"><span className="block text-[14px] font-medium text-tinta leading-tight">{a.label}</span><span className="block text-[13px] text-gray-500 leading-tight mt-0.5">{a.nota}</span></span>
                        <Icono nombre="flecha" className="w-4 h-4 flex-shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Tarjeta>
          </div>

          <section className="bg-violet-600 text-white rounded-[28px] p-6 flex flex-col min-w-0">
            <h2 className="titulo-ancho text-[17px] font-semibold">Página de familias</h2>
            <p className="text-[14px] text-white/85 mt-2">Preinscripción de niños y pagos, pensada para el móvil.</p>
            <div className="mt-5 border border-white/40 rounded-[20px] p-4">
              <p className="font-semibold text-[15px]">En preparación</p>
              <p className="text-[14px] text-white/85 mt-1">Se puede recorrer, pero todavía no guarda solicitudes ni cobra.</p>
            </div>
            <div className="mt-auto pt-6 space-y-2">
              <a href="/inscripcion" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between bg-white text-tinta rounded-2xl px-4 py-3 text-[15px] font-semibold hover:bg-violet-50">Verla<Icono nombre="flecha" className="w-4 h-4" /></a>
              <button onClick={copiar} className="w-full text-left bg-white/15 hover:bg-white/25 rounded-2xl px-4 py-3 text-[15px] font-semibold">{copiado || "Copiar enlace"}</button>
            </div>
          </section>
        </div>
    </div>
  );
}
