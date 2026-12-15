// Datos públicos del proyecto de Supabase (Project Settings > API Keys).
// La clave "publishable" está hecha para ir en el navegador: los permisos los controla la base de datos (RLS).
window.IPU_CONFIG = {
  SUPABASE_URL: "https://vpfimdrtnrxejismabzg.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_eBTIXHlFCNnYHbyKHquR9g_ScrEOTgV",
  // Worker de Cloudflare que guarda y sirve los atriles (bucket R2 "atriles-ipu"). Código en cloudflare/worker.js
  R2_URL: "https://atriles-ipu.andersonreyesortiz.workers.dev"
};
