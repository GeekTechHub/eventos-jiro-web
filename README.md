# EVENTOS JIRO — eventosjiro.com

Sitio estático en GitHub Pages + panel administrativo en `/admin/` conectado a Supabase.

- **Web pública** (`index.html`, `assets/`): lee productos, galería y datos de contacto desde Supabase. Si Supabase no responde, usa las copias de `data/*.json`. Cada solicitud de cotización se guarda en el panel con un folio (COT-xxxx) y se envía por WhatsApp.
- **Panel** (`admin/`): cotizaciones, reservas, entregas y recogidas, productos e inventario (precios, fotos, stock y disponibilidad por fecha), galería, clientes y ajustes (horario, ubicación, usuarios).
- **Acceso al panel**: solo por invitación. Un administrador crea la invitación en Ajustes; la persona entra a `/admin/`, toca "Crear cuenta" y usa su correo con el código de 6 dígitos.
- **Fotos**: se suben desde el panel al bucket `fotos` de Supabase, optimizadas a WEBP de 1600 px.
