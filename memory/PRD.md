# PRD — PRODUCTOS REGIONALES DON RIQUELME

## Problema original
Tienda online profesional, moderna y elegante para PRODUCTOS REGIONALES DON RIQUELME: que los clientes puedan conocer los productos regionales, ver fotos, consultar precios y realizar pedidos desde celulares o computadoras. Identidad: verde oscuro, dorado y blanco, estilo artesanal premium. Portada con logo, título, frase "Tradición, calidad y sabor en cada producto", foto principal y botones "VER PRODUCTOS" / "HACER MI PEDIDO". Catálogo con categorías independientes: ACEITUNAS (dulces, ají, morrón), DULCES ARTESANALES, PICLES Y CONSERVAS.

## Decisiones del usuario (ask_human)
- Pedidos: por WhatsApp (2644538202 → wa.me/542644538202)
- Logo: lo subirá el dueño después (sellos SVG "DR" provisorio + campo URL de logo en Ajustes)
- Precios: sí, de ejemplo (editables)
- Panel de administración: sí
- Dato extra: teléfono WhatsApp 2644538202

## Arquitectura
- Frontend: React (CRA) + Tailwind + framer-motion + lenis + sonner. Rutas: / (home), /catalogo, /admin.
- Backend: FastAPI (0.0.0.0:8001, rutas /api/*) + MongoDB (motor). Auth JWT bcrypt con cookies httpOnly (SameSite=None; Secure), lockout 5 intentos/15 min, seed admin + 3 categorías + 9 productos al arranque (solo si no existen).
- Colecciones: users, categories, products, orders, settings (_id "site"), login_attempts.
- Modelos con BaseDocument (PyObjectId, to_mongo/from_mongo); orders recalculan total server-side.

## Implementado (2026-12-03)
- Home: héroe cinético con revelado enmascarado línea por línea (PRODUCTOS / REGIONALES / DON RIQUELME), tagline oficial, CTAs "VER PRODUCTOS" y "HACER MI PEDIDO", foto héroe en arco dorado con parallax + tilt 3D, sello circular giratorio, marquee editorial lento, tarjetas de categoría con conteos, sección de historia con 3 pilares, banda CTA WhatsApp, footer monumental.
- Catálogo: pestañas por categoría + buscador en vivo con contadores, grilla con reveal, estados vacíos, carrito con drawer lateral (cantidad +/-, total ARS en vivo, nombre/dirección/notas) que guarda el pedido en Mongo y abre WhatsApp con mensaje prellenado.
- Admin (/admin): login (email+contraseña), gestión de productos (crear/editar/eliminar, precio inline, disponibilidad), pedidos recibidos con estados (pendiente/en preparación/despachado/cancelado), ajustes (número de WhatsApp, URL del logo, cintillo superior).
- Favicon SVG monograma DR dorado sobre verde; Google Fonts Bodoni Moda, Cinzel, Plus Jakarta Sans, Space Mono.

## Personas
- Cliente final: navega desde el celular, filtra por categoría, arma su pedido y lo confirma por WhatsApp.
- Don Riquelme (dueño): entra a /admin, actualiza precios y stock, ve pedidos entrantes y cambia su estado, ajusta el número de WhatsApp y pega la URL de su logo definitivo.

## Cambio de arquitectura (2026-12-03)
- El frontend pasó a ser 100% local: productos, fotos, precios, categorías y número de WhatsApp viven en `frontend/src/data/catalog.js` (sin llamadas al backend ni a MongoDB).
- El carrito envía el pedido directo por WhatsApp (sin guardar en la base).
- El panel de admin y el backend quedan en el código pero no se usan; toda la gestión del catálogo se hace editando `catalog.js` y subiendo a GitHub.

## Pendientes / backlog
- P1: Subir logo definitivo (reemplazar `logo_url` en `catalog.js`)
- P1: Fotos reales de los productos (reemplazar las URLs de muestra)
- P2: Envíos y zonas de cobertura, horarios de atención reales (datos que el dueño debe aportar)
- P2: Si se necesita registro de pedidos nuevamente, reactivar el backend y el panel
