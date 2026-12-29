// Solo las personas aprobadas pueden usar la IA. Supabase valida la sesión y sus permisos.
const URL_BASE = "https://uufznuiclxuevcpznwll.supabase.co";
const CLAVE_PUBLICA = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1ZnpudWljbHh1ZXZjcHpud2xsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3MDA4NjIsImV4cCI6MjA5ODI3Njg2Mn0.cqi5XePwSu7q192PZ2L15hOoRqmMvbQOpO3uZ8qwHvU";

export async function exigirAprobado(req, res) {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  try {
    const { sub } = JSON.parse(Buffer.from(token.split(".")[1] || "", "base64url").toString());
    const r = await fetch(`${URL_BASE}/rest/v1/profiles?select=aprobado,is_admin&id=eq.${encodeURIComponent(sub)}`, {
      headers: { apikey: CLAVE_PUBLICA, Authorization: `Bearer ${token}` },
    });
    const [perfil] = r.ok ? await r.json() : [];
    if (perfil?.aprobado || perfil?.is_admin) return true;
  } catch { /* sesión ausente o mal formada */ }
  res.status(401).json({ error: "Inicia sesión con una cuenta aprobada para usar la IA." });
  return false;
}
