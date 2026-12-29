import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  "https://uufznuiclxuevcpznwll.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1ZnpudWljbHh1ZXZjcHpud2xsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3MDA4NjIsImV4cCI6MjA5ODI3Njg2Mn0.cqi5XePwSu7q192PZ2L15hOoRqmMvbQOpO3uZ8qwHvU"
);

// Evento abierto en este momento. Todo lo que se guarda o se consulta va ligado a él.
export const EVENTO = { id: null, nombre: "" };

// Llama a las funciones de IA identificando a quien pregunta (solo personas aprobadas).
export async function pedirIA(ruta, datos) {
  const { data: { session } } = await supabase.auth.getSession();
  return fetch(ruta, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token || ""}` },
    body: JSON.stringify({ ...datos, evento: EVENTO.nombre }),
  });
}
