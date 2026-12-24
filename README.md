# Repertorio IPU

App web del ministerio de alabanza: lista de canciones (tipo hoja de cálculo), tablero con
estadísticas, ensayos (kanban), setlist del servicio y atril de stems por canción.
Funciona en cualquier navegador (celular o computadora) en
**https://andersonreyesortiz.github.io/repertorio-ipu/**

- Página: GitHub Pages (este repositorio, sin compilar nada).
- Datos, inicio de sesión y atriles: [Supabase](https://supabase.com) (plan gratis).

## Puesta en marcha (una sola vez)

1. **Crear el proyecto en Supabase**: supabase.com → *New project* (nombre `repertorio-ipu`,
   región más cercana, contraseña cualquiera guardada en un lugar seguro).
2. **Crear tablas y permisos**: *SQL Editor* → *New query* → pegar todo
   [`supabase/setup.sql`](supabase/setup.sql) → *Run* (carga también las 21 canciones). Luego, igual, [`supabase/02_pestanas_y_lectura_publica.sql`](supabase/02_pestanas_y_lectura_publica.sql).
3. **Permitir el enlace de inicio de sesión**: *Authentication* → *URL Configuration*:
   - Site URL: `https://andersonreyesortiz.github.io/repertorio-ipu/`
   - Redirect URLs: agregar la misma dirección.
4. **Copiar las claves públicas**: *Project Settings* → *API* (o *Data API*): copiar
   *Project URL* y la clave *anon public* en [`config.js`](config.js).
5. Abrir la app, escribir tu correo y entrar con el enlace que llega. **La primera persona
   que entra queda como editor.** Después, en la pestaña *Banda*, agregas los correos de los
   músicos.

## Entrar con Google e invitaciones

El correo incluido en Supabase solo llega a miembros de la organización de Supabase, así que los
músicos entran con Google:

1. **Google Cloud** (proyecto `repertorio-ipu`) → *Google Auth Platform*: en *Branding*, página principal y
   `privacidad.html` como política de privacidad; audiencia *External*, publicada (*In production*), permisos
   `openid`, `email` y `profile`. Crear un cliente *Web application* con origen
   `https://andersonreyesortiz.github.io` y URI de redirección
   `https://vpfimdrtnrxejismabzg.supabase.co/auth/v1/callback`.
2. **Supabase** → *Authentication* → *Sign In / Providers* → *Google*: activar y pegar el Client ID y el
   Client Secret. El secreto va solo ahí, nunca en este repositorio.

La app consulta `/auth/v1/settings` y muestra **Entrar con Google** solo cuando el proveedor está activo.
El correo de la cuenta de Google debe ser el mismo que se agregó en *Banda*. Los botones de invitar
abren WhatsApp con el mensaje escrito; la app no envía nada por su cuenta.

No desactivar el proveedor *Email*: IPU_Stems lo usa en "Publicar en el ERP".

## Roles

| Rol | Puede |
|---|---|
| Músico | ver todo, editar canciones, armar el setlist, reproducir atriles |
| Editor | además: borrar canciones, subir atriles y administrar la banda |

## Atriles

En cada canción (columna ATRIL → ✎ / +) el editor elige el archivo `… - Atril.html`.
La app separa las pistas en MP3 y las guarda en Supabase Storage (bucket `atriles`);
el botón **▶ Atril** lo reproduce dentro de la app.

Límites del plan gratis de Supabase: 1 GB de almacenamiento y 50 MB por archivo (cada pista
se guarda por separado, así que un atril de 85 MB sí entra). Un medley largo ocupa ~65 MB.

## Notas

- Supabase pausa los proyectos gratis tras ~1 semana sin uso; se reactiva desde el panel.
- El correo de inicio de sesión del plan gratis tiene un límite de envíos por hora.
  Para los músicos se usa Google (ver arriba); la alternativa es un SMTP propio.

## Atriles en Cloudflare R2 (desde dic. 2026)
Los atriles (MP3 de cada pista + atril.txt) se guardan en el bucket R2 `atriles-ipu` de Cloudflare (10 GB gratis).
El Worker `atriles-ipu` (código en `cloudflare/worker.js`, binding R2 `ATRILES`) los sirve a cualquiera y solo
deja subir o borrar a quien Supabase reconozca como editor (`mi_rol()`). La app lo usa si `config.js` tiene `R2_URL`.
Para editar el Worker desde el panel, pega el código en una sola línea (el editor web agrega llaves al escribir saltos de línea).
