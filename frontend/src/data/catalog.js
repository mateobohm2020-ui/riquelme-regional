// Catálogo local de la tienda — edítalo acá para cambiar productos, fotos, precios y categorías.
// Para cambiar el número de WhatsApp de los pedidos, modificá "whatsapp_number" en SETTINGS.

export const SETTINGS = {
  whatsapp_number: "2644538202",
  logo_url: "",
  announcement:
    "ENVÍOS DESDE SAN JUAN A TODO EL PAÍS • ATENCIÓN PERSONALIZADA POR WHATSAPP • PEDIDOS AL 264 453-8202",
};

export const CATEGORIES = [
  {
    id: "aceitunas",
    key: "aceitunas",
    name: "ACEITUNAS",
    description:
      "Aceitunas sanjuaninas preparadas con recetas de familia: dulces, al ají y rellenas con morrón asado.",
    sort_order: 1,
  },
  {
    id: "dulces-artesanales",
    key: "dulces-artesanales",
    name: "DULCES ARTESANALES",
    description: "Frutas de la estación cocidas a fuego lento, con la paciencia de las pailas de siempre.",
    sort_order: 2,
  },
  {
    id: "picles-conservas",
    key: "picles-conservas",
    name: "PICLES Y CONSERVAS",
    description: "Encurtidos crocantes y conservas en aceite de oliva y vinagre artesanal.",
    sort_order: 3,
  },
];

export const PRODUCTS = [
  {
    id: "aceitunas-dulces",
    category_key: "aceitunas",
    name: "Aceitunas Dulces Artesanales",
    price: 4800,
    weight: "800g escurrido",
    badge: "Edición Limitada",
    sort_order: 1,
    description:
      "Receta tradicional de los valles sanjuaninos. Maceradas pacientemente en almíbar especiado con toques de canela y clavo, logrando un equilibrio agridulce noble para tablas gourmet.",
    image_url:
      "https://images.unsplash.com/photo-1706378398576-57a21244ef7a?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
  {
    id: "aceitunas-aji",
    category_key: "aceitunas",
    name: "Aceitunas al Ají Criollo & Pimentón",
    price: 4500,
    weight: "850g frasco",
    badge: "Favorito Cuyano",
    sort_order: 2,
    description:
      "Variedad Arauco carnosa marinada en aceite de primera prensa con trozos de ají calahorra secado al sol y hojas de laurel silvestre.",
    image_url:
      "https://images.unsplash.com/photo-1708949124687-8de24592d365?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
  {
    id: "aceitunas-morron",
    category_key: "aceitunas",
    name: "Aceitunas Rellenas con Morrón Asado",
    price: 5200,
    weight: "800g frasco",
    badge: "Tradición Riquelme",
    sort_order: 3,
    description:
      "Descarozadas a mano y rellenas con pimiento morrón asado a fuego lento en salmuera suave al punto de sal marina de puna.",
    image_url:
      "https://images.unsplash.com/photo-1622341357129-c460d41da93d?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
  {
    id: "dulce-membrillo",
    category_key: "dulces-artesanales",
    name: "Dulce de Membrillo Rubio Sanjuanino",
    price: 4200,
    weight: "750g barra artesanal",
    badge: "El Clásico",
    sort_order: 1,
    description:
      "Elaborado con membrillos seleccionados cocidos en pailas de cobre con azúcar justa, color ámbar cristalino y textura firme inolvidable.",
    image_url:
      "https://images.unsplash.com/photo-1645871317023-00ca188755de?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
  {
    id: "dulce-alcayota",
    category_key: "dulces-artesanales",
    name: "Dulce de Alcayota con Nueces",
    price: 4900,
    weight: "450g frasco vidrio",
    badge: "Joya Cordillerana",
    sort_order: 2,
    description:
      "Hebras doradas de alcayota cuyana confitadas con tropezones crocantes de nueces peladas a mano de la precordillera.",
    image_url:
      "https://images.unsplash.com/photo-1691480208637-6ed63aac6694?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
  {
    id: "mermelada-higos",
    category_key: "dulces-artesanales",
    name: "Mermelada de Higos Blancos en Almíbar",
    price: 4600,
    weight: "500g frasco vidrio",
    badge: "Cosecha Temprana",
    sort_order: 3,
    description:
      "Higos enteros macerados en almíbar denso con aromas a vainilla natural y un toque sutil de limón.",
    image_url:
      "https://images.unsplash.com/photo-1632848129232-f816b590e5e3?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
  {
    id: "picles-mixtos",
    category_key: "picles-conservas",
    name: "Picles Mixtos Crocantes en Vinagre de Manzana",
    price: 4100,
    weight: "650g frasco",
    badge: "Receta Ancestral",
    sort_order: 1,
    description:
      "Zanahorias de huerta, coliflor, pepinillos y cebollitas perla encurtidos con vinagre artesanal aromático y granos de pimienta negra.",
    image_url:
      "https://images.unsplash.com/photo-1612151387873-c8ac8578d4cb?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
  {
    id: "berenjenas-escabeche",
    category_key: "picles-conservas",
    name: "Berenjenas al Escabeche en Aceite de Oliva",
    price: 4700,
    weight: "600g frasco",
    badge: "Bestseller",
    sort_order: 2,
    description:
      "Tiernas láminas de berenjena desaguadas con sal gruesa, perfumadas con orégano fresco de montaña, ajo morado y ají molido suave.",
    image_url:
      "https://images.unsplash.com/photo-1760368104013-3a52a7f4e07b?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
  {
    id: "tomates-secos",
    category_key: "picles-conservas",
    name: "Tomates Secos al Sol en Aceite de Oliva",
    price: 5400,
    weight: "480g frasco",
    badge: "Selección Oro",
    sort_order: 3,
    description:
      "Tomates perita hidratados y reposados en aceite virgen extra con romero y tomillo silvestre.",
    image_url:
      "https://images.unsplash.com/photo-1788517810996-e4fe31aab066?crop=entropy&cs=srgb&fm=jpg&q=85",
    available: true,
  },
];
