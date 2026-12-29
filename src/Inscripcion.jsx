import "@fontsource-variable/urbanist";
import { useEffect, useRef, useState } from "react";
import { rangoFechas, haTerminado, semanasDe } from "./fechas.js";

// ── Página de familias (/inscripcion) ─────────────────────────────────────────
// VERSIÓN DE PRUEBA: recorre la preinscripción completa pero no guarda ni envía
// nada. Los datos viven en memoria y se pierden al cerrar la página.
// Solo lee los datos públicos del evento principal (nombre, fechas, lugar, horario).

const GRADOS = [
  { id: "Huevito", nota: "Los más pequeños" },
  { id: "Grado 1" }, { id: "Grado 2" }, { id: "Grado 3" },
  { id: "Prejuvenil", nota: "Los mayores" },
  { id: "No lo sé", nota: "Lo vemos juntos" },
];
const PARENTESCOS = ["Madre", "Padre", "Abuela", "Abuelo", "Otro"];
const NINO_VACIO = { nombre: "", edad: "", grado: "", alergias: "", semanas: [] };

const URL_BASE = "https://uufznuiclxuevcpznwll.supabase.co";
const CLAVE_PUBLICA = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1ZnpudWljbHh1ZXZjcHpud2xsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3MDA4NjIsImV4cCI6MjA5ODI3Njg2Mn0.cqi5XePwSu7q192PZ2L15hOoRqmMvbQOpO3uZ8qwHvU";

// ── Dibujos ───────────────────────────────────────────────────────────────────

function Arbol({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#1c1613" strokeWidth="3.5" strokeLinejoin="round">
      <path d="M0-120 -26-62 -14-68 -40-22 -24-28 -50 20 -28 12 -10 22 8 12 28 22 50 14 26-28 40-22 15-68 27-62Z" fill="#cf6231" />
      <path d="M-26-62 -14-68 0-58 15-68 27-62M-40-22-24-28-4-16 26-28 40-22" fill="none" />
    </g>
  );
}

function Paisaje() {
  return (
    <svg className="fixed inset-0 w-full h-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <filter id="trazo"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="5" /></filter>
        <filter id="grano" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="8" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 1.05" /></filter>
      </defs>
      <rect width="1200" height="800" fill="#ecd0f1" />
      <g filter="url(#trazo)">
        <path d="M0 0H1200V70Q800 95 500 60T0 90Z" fill="#efc4cf" />
        <g fill="#e2bbea"><path d="M0 150q300-22 620 0t580-6v26q-300 14-600 0T0 176Z" /><path d="M0 262q240 16 560 0t640 8v18q-320-12-640 0T0 284Z" /><path d="M0 372q300-16 600 0t600-4v26q-300 10-600 0T0 396Z" /></g>
        <g fill="#fbf8f6" stroke="#1c1613" strokeWidth="4" strokeLinejoin="round">
          <path d="M40 176q10-46 58-36 26-44 74-12 50-6 50 48Z" />
          <path d="M880 250q12-44 56-34 34-40 76-6 56-2 54 40Z" />
        </g>
        <path d="M-40 640 210 212q26-34 60 6L560 700H-40Z" fill="#eeb283" stroke="#1c1613" strokeWidth="5" />
        <path d="M236 200q20 0 34 18L560 700H380Q330 420 236 200Z" fill="#dd8a58" />
        <path d="M640 700 930 172q26-30 64 4L1260 560V700Z" fill="#eeb283" stroke="#1c1613" strokeWidth="5" />
        <path d="M960 162q20 0 34 14L1260 560V700H1090Q1050 400 960 162Z" fill="#dd8a58" />
        <g fill="none" stroke="#f6cfae" strokeWidth="3"><path d="M200 260q-10 160-70 360M170 310q-14 150-70 300M930 210q-14 200-90 430M895 270q-16 160-84 360" /></g>
        <path d="M-20 590q320-60 640-10t600-20v280H-20Z" fill="#e3b9ea" stroke="#1c1613" strokeWidth="4" />
        <path d="M0 640q300 24 640 0t560 6v24q-300-14-600 0T0 662Z" fill="#d6a3e0" />
        <path d="M-20 724q360-50 720-10t520-14v160H-20Z" fill="#efb68b" stroke="#1c1613" strokeWidth="4" />
        <Arbol x={90} y={640} s={1.1} /><Arbol x={190} y={610} s={0.7} /><Arbol x={330} y={625} s={0.6} />
        <Arbol x={880} y={606} s={0.7} /><Arbol x={960} y={628} s={0.85} /><Arbol x={1110} y={690} s={1.9} />
        <Arbol x={30} y={760} s={1.5} /><Arbol x={478} y={775} s={0.6} /><Arbol x={705} y={782} s={0.8} />
      </g>
      <rect width="1200" height="800" filter="url(#grano)" opacity=".5" />
    </svg>
  );
}

const Dibujo = ({ children, className }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" stroke="#17120f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><g filter="url(#trazo)">{children}</g></svg>
);
const DibujoMochila = (p) => (
  <Dibujo {...p}>
    <path d="M34 48q0-26 26-26t26 26v46q0 8-8 8H42q-8 0-8-8ZM48 24q0-12 12-12t12 12M46 70h28v32H46ZM46 82h28M60 78v8M34 62q-12 2-12 14v16h12M86 62q12 2 12 14v16H86M48 46h24" />
    <path d="M98 26l8-8M104 38l11-3M90 17l3-10" />
  </Dibujo>
);
const DibujoRecibo = (p) => (
  <Dibujo {...p}>
    <path d="M38 28h44v68l-7-6-8 6-7-6-7 6-8-6-7 6ZM48 44h24M48 56h24M48 68h12" />
    <path d="M60 18V7M26 32l-9-6M94 32l9-6M22 58H11M98 58h11" />
  </Dibujo>
);

function Trazo({ d, className = "w-6 h-6" }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
const ATRAS = "M15 5l-7 7 7 7", ENVIAR = "M5 12h14M13 6l6 6-6 6", MAS = "M12 5v14M5 12h14";

// ── Piezas de formulario ──────────────────────────────────────────────────────

const CAMPO = "w-full bg-white border-2 border-[#dedbd8] rounded-[20px] px-4 h-14 text-[17px] text-black placeholder:text-[#77716c] focus:border-black focus:outline-none";
const NEGRO = "w-full h-16 rounded-full bg-black text-white text-[19px] font-semibold flex items-center justify-center gap-2 active:scale-[.98] transition-transform";

function Campo({ label, ayuda, error, children }) {
  return (
    <label className="block">
      <span className="block text-[16px] font-semibold mb-1.5">{label}</span>
      {children}
      {error ? <span className="block text-[14px] text-[#b3261e] font-medium mt-1.5">{error}</span> : ayuda && <span className="block text-[14px] text-[#65605b] mt-1.5">{ayuda}</span>}
    </label>
  );
}

function Opciones({ label, opciones, valor, multiple, onChange, error }) {
  const elegido = (o) => multiple ? valor.includes(o) : valor === o;
  return (
    <fieldset>
      <legend className="text-[16px] font-semibold mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map(o => {
          const { id, nota } = typeof o === "string" ? { id: o } : o;
          return (
            <button type="button" key={id} aria-pressed={elegido(id)}
              onClick={() => onChange(multiple ? (elegido(id) ? valor.filter(x => x !== id) : [...valor, id]) : id)}
              className={`min-h-12 rounded-full px-5 py-2 text-[16px] font-medium leading-tight transition-colors ${elegido(id) ? "bg-black text-white" : "bg-[#e9e7e5] text-black"}`}>
              {id}{nota && <span className={`block text-[13px] ${elegido(id) ? "text-white/80" : "text-[#65605b]"}`}>{nota}</span>}
            </button>
          );
        })}
      </div>
      {error && <p className="text-[14px] text-[#b3261e] font-medium mt-1.5">{error}</p>}
    </fieldset>
  );
}

function Cabecera({ titulo, paso, onAtras }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, [titulo]);
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-5">
        <button type="button" onClick={onAtras} aria-label="Volver" className="w-12 h-12 -ml-1 rounded-full bg-[#e9e7e5] flex items-center justify-center"><Trazo d={ATRAS} /></button>
        {paso && <span className="text-[16px] font-medium text-[#65605b]">Paso {paso} de 3</span>}
      </div>
      <h1 ref={ref} tabIndex={-1} className="text-[34px] leading-[1.05] font-semibold tracking-tight outline-none">{titulo}</h1>
    </div>
  );
}

// ── Pantallas ─────────────────────────────────────────────────────────────────

function Portada({ evento, ninos, enviado, onEmpezar, onIr }) {
  const [nombre, setNombre] = useState("");
  const hoy = new Date();
  const dia = hoy.toLocaleDateString("es-ES", { weekday: "long" });
  const fecha = hoy.toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  const hayBorrador = ninos.some(n => n.nombre.trim());

  return (
    <>
      <p className="text-[28px] leading-tight text-[#77716c]">¡Hola!</p>
      <h1 className="text-[clamp(34px,11vw,46px)] leading-[1.02] whitespace-nowrap font-semibold tracking-tight">Mi campamento</h1>
      {evento && !haTerminado(evento) && <p className="text-[18px] font-semibold mt-1">{evento.nombre}</p>}
      <p className="text-[21px] font-semibold mt-3"><span className="text-[#77716c] first-letter:uppercase inline-block">{dia}</span> {fecha}</p>

      <div className="mt-5"><AvisoPrueba /></div>
      <form onSubmit={(e) => { e.preventDefault(); onEmpezar(nombre.trim()); }} className="mt-5 rounded-full p-[3px] bg-gradient-to-r from-[#e4763b] via-[#f0a884] to-[#e6b3ec]">
        <div className="flex items-center gap-2 bg-[#f7f6f5] rounded-full pl-5 pr-1.5 h-[68px]">
          <input value={nombre} onChange={e => setNombre(e.target.value)} aria-label="Nombre de tu hijo o hija" placeholder="¿Cómo se llama tu peque?" autoComplete="off"
            className="flex-1 min-w-0 bg-transparent text-[17px] placeholder:text-[#65605b] outline-none focus-visible:outline-none" />
          <button aria-label="Empezar la preinscripción" className="w-14 h-14 rounded-full bg-black text-white flex items-center justify-center flex-shrink-0"><Trazo d={ENVIAR} /></button>
        </div>
      </form>

      <div className="grid grid-cols-2 gap-2 mt-4">
        <button onClick={() => onIr("info")} className="h-14 rounded-full bg-[#e9e7e5] text-[17px] font-medium">Fechas y lugar</button>
        <button onClick={() => onIr("dia")} className="h-14 rounded-full bg-[#e9e7e5] text-[17px] font-medium">Un día allí</button>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <button onClick={() => onEmpezar("")} className="row-span-2 min-h-[280px] rounded-[32px] bg-[#e6743a] p-5 flex flex-col text-left active:scale-[.98] transition-transform">
          <DibujoMochila className="w-full max-w-[150px] mx-auto my-auto" />
          <span className="text-[25px] leading-[1.05] font-semibold">Apuntar a un peque</span>
        </button>
        <button onClick={() => onIr("pagos")} className="rounded-[32px] bg-[#ebbdef] p-5 flex flex-col text-left active:scale-[.98] transition-transform">
          <DibujoRecibo className="w-24 mx-auto my-auto" />
          <span className="text-[25px] leading-[1.05] font-semibold">Pagos</span>
        </button>
        <button onClick={() => enviado ? onIr("fin") : onEmpezar("")} className="h-[76px] rounded-full bg-black text-white text-[18px] font-semibold">
          {enviado ? "Ver resumen" : hayBorrador ? "Continuar" : "Empezar"}
        </button>
      </div>
    </>
  );
}

function PasoNinos({ semanas, ninos, setNinos, onSeguir, onAtras }) {
  const [intentado, setIntentado] = useState(false);
  const cambiar = (i, cambio) => setNinos(ninos.map((n, j) => j === i ? { ...n, ...cambio } : n));
  const edadValida = (n) => Number(n.edad) >= 1 && Number(n.edad) <= 17;
  const seguir = (e) => {
    e.preventDefault();
    setIntentado(true);
    if (ninos.every(n => n.nombre.trim() && edadValida(n) && (!semanas.length || n.semanas.length))) onSeguir();
  };

  return (
    <form onSubmit={seguir} noValidate>
      <Cabecera titulo="¿Quién viene al campamento?" paso={1} onAtras={onAtras} />
      <div className="space-y-8">
        {ninos.map((n, i) => (
          <div key={i} className={`space-y-5 ${i > 0 ? "pt-7 border-t-2 border-[#dedbd8]" : ""}`}>
            {ninos.length > 1 && (
              <div className="flex items-center justify-between">
                <h2 className="text-[22px] font-semibold">{n.nombre.trim() || `Peque ${i + 1}`}</h2>
                <button type="button" onClick={() => setNinos(ninos.filter((_, j) => j !== i))} className="h-11 px-3 text-[16px] font-medium underline underline-offset-4">Quitar</button>
              </div>
            )}
            <Campo label="Nombre" error={intentado && !n.nombre.trim() && "Escribe su nombre"}>
              <input className={CAMPO} value={n.nombre} onChange={e => cambiar(i, { nombre: e.target.value })} autoComplete="off" />
            </Campo>
            <Campo label="Edad" error={intentado && !edadValida(n) && "Escribe una edad entre 1 y 17"}>
              <input className={`${CAMPO} max-w-[130px]`} inputMode="numeric" maxLength={2} value={n.edad} onChange={e => cambiar(i, { edad: e.target.value.replace(/\D/g, "") })} />
            </Campo>
            <Opciones label="Grupo" opciones={GRADOS} valor={n.grado} onChange={grado => cambiar(i, { grado })} />
            {semanas.length > 1 && <Opciones label="¿Qué semanas viene?" multiple opciones={semanas} valor={n.semanas} onChange={semanas => cambiar(i, { semanas })} error={intentado && !n.semanas.length && "Elige al menos una semana"} />}
            <Campo label="Alergias o cuidados" ayuda="Déjalo vacío si no hay nada que debamos saber.">
              <textarea rows={2} className={`${CAMPO} h-auto py-3.5 resize-none`} value={n.alergias} onChange={e => cambiar(i, { alergias: e.target.value })} />
            </Campo>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setNinos([...ninos, NINO_VACIO])} className="w-full h-14 mt-7 rounded-full bg-[#ebbdef] text-[17px] font-semibold flex items-center justify-center gap-2"><Trazo d={MAS} className="w-5 h-5" />Añadir otro peque</button>
      <button className={`${NEGRO} mt-3`}>Seguir</button>
    </form>
  );
}

function PasoContacto({ adulto, setAdulto, onSeguir, onAtras }) {
  const [intentado, setIntentado] = useState(false);
  const cambiar = (c) => setAdulto({ ...adulto, ...c });
  const telefonoValido = adulto.telefono.replace(/\D/g, "").length >= 9;
  const correoValido = !adulto.correo.trim() || /^\S+@\S+\.\S+$/.test(adulto.correo.trim());
  const seguir = (e) => {
    e.preventDefault();
    setIntentado(true);
    if (adulto.nombre.trim() && adulto.parentesco && telefonoValido && correoValido) onSeguir();
  };
  return (
    <form onSubmit={seguir} noValidate>
      <Cabecera titulo="¿Con quién hablamos?" paso={2} onAtras={onAtras} />
      <div className="space-y-5">
        <Campo label="Tu nombre y apellidos" error={intentado && !adulto.nombre.trim() && "Escribe tu nombre"}>
          <input className={CAMPO} autoComplete="name" value={adulto.nombre} onChange={e => cambiar({ nombre: e.target.value })} />
        </Campo>
        <Opciones label="Eres su…" opciones={PARENTESCOS} valor={adulto.parentesco} onChange={parentesco => cambiar({ parentesco })} error={intentado && !adulto.parentesco && "Elige una opción"} />
        <Campo label="Teléfono con WhatsApp" ayuda="Te escribiremos aquí." error={intentado && !telefonoValido && "Escribe un teléfono de al menos 9 cifras"}>
          <input className={CAMPO} type="tel" autoComplete="tel" value={adulto.telefono} onChange={e => cambiar({ telefono: e.target.value })} />
        </Campo>
        <Campo label="Correo (opcional)" error={intentado && !correoValido && "Revisa el correo: falta la @ o el final"}>
          <input className={CAMPO} type="email" autoComplete="email" value={adulto.correo} onChange={e => cambiar({ correo: e.target.value })} />
        </Campo>
      </div>
      <button className={`${NEGRO} mt-8`}>Seguir</button>
    </form>
  );
}

function Resumen({ ninos, adulto }) {
  return (
    <div className="space-y-3">
      {ninos.map((n, i) => (
        <div key={i} className="rounded-[28px] bg-[#e6743a] p-5">
          <p className="text-[24px] font-semibold leading-tight">{n.nombre}, {n.edad} {n.edad === "1" ? "año" : "años"}</p>
          <p className="text-[16px] font-medium mt-1">{n.grado && n.grado !== "No lo sé" ? n.grado : "Grupo por decidir"}</p>
          {n.semanas.length > 0 && <p className="text-[16px] font-medium">{[...n.semanas].sort().join(", ")}</p>}
          {n.alergias.trim() && <p className="text-[16px] font-medium mt-2 pt-2 border-t-2 border-black/20">Cuidados: {n.alergias}</p>}
        </div>
      ))}
      <div className="rounded-[28px] bg-[#ebbdef] p-5">
        <p className="text-[20px] font-semibold leading-tight">{adulto.nombre}</p>
        <p className="text-[16px] font-medium mt-1">{adulto.parentesco} · {adulto.telefono}</p>
        {adulto.correo.trim() && <p className="text-[16px] font-medium break-all">{adulto.correo}</p>}
      </div>
    </div>
  );
}

const AvisoPrueba = () => (
  <p className="rounded-[20px] border-2 border-black px-4 py-3 text-[15px] font-medium leading-snug">Página de prueba: lo que escribas no se guarda ni nos llega.</p>
);

function PasoRevision({ ninos, adulto, onTerminar, onAtras }) {
  return (
    <>
      <Cabecera titulo="¿Está todo bien?" paso={3} onAtras={onAtras} />
      <Resumen ninos={ninos} adulto={adulto} />
      <div className="mt-5"><AvisoPrueba /></div>
      <button onClick={onTerminar} className={`${NEGRO} mt-5`}>Terminar la prueba</button>
    </>
  );
}

function Fin({ ninos, adulto, onIr }) {
  return (
    <>
      <Cabecera titulo="Así quedaría tu preinscripción" onAtras={() => onIr("portada")} />
      <Resumen ninos={ninos} adulto={adulto} />
      <div className="mt-5"><AvisoPrueba /></div>
      <button onClick={() => onIr("pagos")} className={`${NEGRO} mt-5`}>Ver pagos</button>
    </>
  );
}

function Pagos({ ninos, enviado, onIr, onEmpezar }) {
  return (
    <>
      <Cabecera titulo="Pagos" onAtras={() => onIr("portada")} />
      {enviado ? (
        <div className="space-y-3">
          {ninos.map((n, i) => (
            <div key={i} className="rounded-[28px] bg-[#ebbdef] p-5 flex items-center justify-between gap-3">
              <div><p className="text-[21px] font-semibold leading-tight">{n.nombre}</p>{n.semanas.length > 0 && <p className="text-[16px] font-medium">{n.semanas.length} {n.semanas.length === 1 ? "semana" : "semanas"}</p>}</div>
              <span className="rounded-full bg-black/10 px-4 py-2 text-[15px] font-semibold text-center">Importe por confirmar</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[28px] bg-[#ebbdef] p-6">
          <DibujoRecibo className="w-24 mb-4" />
          <p className="text-[21px] font-semibold leading-tight">Aún no tienes pagos</p>
          <p className="text-[16px] font-medium mt-1.5">Aparecerán aquí cuando apuntes a un peque.</p>
        </div>
      )}
      <p className="text-[16px] text-[#4f4a46] mt-5">La organización confirmará el importe y la forma de pago. Desde esta página todavía no se puede pagar.</p>
      {!enviado && <button onClick={() => onEmpezar("")} className={`${NEGRO} mt-6`}>Apuntar a un peque</button>}
    </>
  );
}

function Lista({ titulo, filas, nota, onAtras }) {
  return (
    <>
      <Cabecera titulo={titulo} onAtras={onAtras} />
      <dl className="divide-y-2 divide-[#e4e1de]">
        {filas.map(([k, v]) => <div key={k} className="py-3.5 flex gap-4"><dt className="w-24 flex-shrink-0 text-[17px] text-[#65605b]">{k}</dt><dd className="text-[18px] font-semibold leading-snug">{v}</dd></div>)}
      </dl>
      {nota && <p className="text-[16px] text-[#4f4a46] mt-4">{nota}</p>}
    </>
  );
}

export default function Inscripcion() {
  const [pantalla, setPantalla] = useState("portada");
  const [ninos, setNinos] = useState([NINO_VACIO]);
  const [adulto, setAdulto] = useState({ nombre: "", parentesco: "", telefono: "", correo: "" });
  const [enviado, setEnviado] = useState(false);
  const [evento, setEvento] = useState(null);

  useEffect(() => {
    fetch(`${URL_BASE}/rest/v1/eventos?select=nombre,fecha_inicio,fecha_fin,lugar,horario,programa&principal=is.true`, { headers: { apikey: CLAVE_PUBLICA } })
      .then(r => r.ok ? r.json() : []).then(([e]) => { if (e) setEvento(e); }).catch(() => {});
  }, []);

  // Si el evento principal ya pasó, el siguiente aún no tiene fechas
  const pasado = haTerminado(evento);
  const todas = pasado ? [] : semanasDe(evento);
  const semanas = todas.length > 1 ? todas : [];

  const ir = (p) => { setPantalla(p); window.scrollTo(0, 0); };
  const empezar = (nombre) => {
    if (nombre) setNinos(prev => prev[0].nombre.trim() ? [...prev, { ...NINO_VACIO, nombre }] : [{ ...prev[0], nombre }, ...prev.slice(1)]);
    ir("ninos");
  };

  return (
    <div className="font-familias text-black min-h-screen">
      <Paisaje />
      <main className="relative min-h-screen flex items-start sm:items-center justify-center px-3 py-6 sm:py-10">
        <div className="w-full max-w-[430px] bg-[#f7f6f5] rounded-[44px] px-6 pt-9 pb-6">
          {pantalla === "portada" && <Portada evento={evento} ninos={ninos} enviado={enviado} onEmpezar={empezar} onIr={ir} />}
          {pantalla === "ninos" && <PasoNinos semanas={semanas} ninos={ninos} setNinos={setNinos} onSeguir={() => ir("contacto")} onAtras={() => ir("portada")} />}
          {pantalla === "contacto" && <PasoContacto adulto={adulto} setAdulto={setAdulto} onSeguir={() => ir("revision")} onAtras={() => ir("ninos")} />}
          {pantalla === "revision" && <PasoRevision ninos={ninos} adulto={adulto} onTerminar={() => { setEnviado(true); ir("fin"); }} onAtras={() => ir("contacto")} />}
          {pantalla === "fin" && <Fin ninos={ninos} adulto={adulto} onIr={ir} />}
          {pantalla === "pagos" && <Pagos ninos={ninos} enviado={enviado} onIr={ir} onEmpezar={empezar} />}
          {pantalla === "info" && (
            <Lista titulo="Fechas y lugar" onAtras={() => ir("portada")}
filas={[["Dónde", evento?.lugar || "Por confirmar"], ["Horario", evento?.horario || "Por confirmar"], ["Fechas", pasado ? "Por confirmar" : rangoFechas(evento)]]}
              nota={pasado ? `La última edición, ${evento.nombre}, fue del ${rangoFechas(evento).replace(" – ", " al ")}.` : null} />
          )}
          {pantalla === "dia" && (
            <Lista titulo="Un día en el campamento" onAtras={() => ir("portada")}
              filas={(evento?.programa || []).map(p => [p.hora, p.titulo])}
              nota={evento?.programa?.length ? "Es un horario orientativo. Los días de excursión cambia." : "Todavía estamos preparando el horario."} />
          )}
        </div>
      </main>
    </div>
  );
}
