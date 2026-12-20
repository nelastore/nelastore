/* =========================================================
   NELA · CATÁLOGO
   Para agregar un producto copia un bloque { ... } y cambia sus datos.
   - id: sin espacios ni tildes (se usa en el enlace del producto)
   - categoria: "paseo" | "premios" | "combos" | "descanso"
   - precio: en pesos, sin puntos
   - variantes: opciones que el cliente elige (talla, tamaño...). "extra" suma al precio.
   ✏️ EDITAR: los precios de abajo son de REFERENCIA. Cámbialos por los reales antes de publicar.
   ========================================================= */
window.NELA_PRODUCTOS = [
  {
    id: "combo-bienvenida",
    nombre: "Combo Bienvenida",
    categoria: "combos",
    etiqueta: "Combo estrella",
    precio: 119900,
    img: "assets/img/combo-bienvenida.jpg",
    alt: "Caja kraft abierta con pañoleta canela, juguete de cuerda, bálsamo para patitas, premios de corazón y sticker de Nela",
    resumen: "Todo lo esencial para sus primeros días, en una caja lista para sorprender.",
    copy: "¿Estrenan integrante en casa o quieres hacer un regalo inolvidable? El Combo Bienvenida reúne todo lo esencial para sus primeros días de juegos, paseos y cuidados en una caja lista para sorprender.",
    incluye: [
      "Caja de regalo kraft",
      "Pañoleta canela miel",
      "Juguete de cuerda trenzada crema y azul cielo",
      "Bálsamo natural para patitas",
      "Bolsa de premios en forma de corazón",
      "Sticker festoneado de Nela sonriendo"
    ],
    variantes: { titulo: "Talla de la pañoleta", opciones: [
      { nombre: "XS", extra: 0 }, { nombre: "S", extra: 0 }, { nombre: "M", extra: 0 }, { nombre: "L", extra: 0 }
    ]},
    destacado: 1
  },
  {
    id: "set-paseo-nela",
    nombre: "Set de Paseo Nela",
    categoria: "paseo",
    etiqueta: "Producto estrella",
    precio: 89900,
    img: "assets/img/set-paseo.jpg",
    alt: "Collar de lona canela, correa trenzada con herrajes dorados y pañoleta crema con patrón de hocicos",
    resumen: "Collar, correa trenzada y pañoleta con el patrón oficial de hocicos.",
    copy: "Cada salida es su momento favorito del día. Nuestro Set de Paseo combina suavidad, resistencia y el diseño más tierno para que caminen juntos con estilo y total comodidad.",
    incluye: [
      "Collar en lona de algodón canela miel",
      "Correa trenzada con herrajes dorados",
      "Pañoleta crema con el patrón oficial de hocicos"
    ],
    variantes: { titulo: "Talla", opciones: [
      { nombre: "XS", extra: 0 }, { nombre: "S", extra: 0 }, { nombre: "M", extra: 4000 }, { nombre: "L", extra: 8000 }
    ]},
    destacado: 2
  },
  {
    id: "snacks-naturales",
    nombre: "Snacks Naturales Nela",
    categoria: "premios",
    etiqueta: "Producto estrella",
    precio: 18900,
    img: "assets/img/snacks-naturales.jpg",
    alt: "Bolsa resellable de premios Nela con galletas en forma de hueso y corazón",
    resumen: "Galletas horneadas en forma de corazón y huesito, en bolsa resellable.",
    copy: "Premios pensados para celebrar cada truco, cada saludo y cada mirada tierna. Horneados en pequeños lotes y empacados para conservar su frescura desde el primer hasta el último bocado.",
    incluye: [
      "Bolsa resellable",
      "Galletas horneadas en forma de corazón y huesito",
      "Ideales para entrenamiento o mimos diarios"
    ],
    variantes: { titulo: "Tamaño", opciones: [
      { nombre: "Bolsa pequeña", extra: 0 }, { nombre: "Bolsa grande", extra: 12000 }
    ]},
    destacado: 3
  },
  {
    id: "combo-paseo-y-mimos",
    nombre: "Combo Paseo y Mimos",
    categoria: "descanso",
    etiqueta: "Combo estrella",
    precio: 149900,
    img: "assets/img/combo-paseo-mimos.jpg",
    alt: "Perrita color canela con pañoleta azul sentada en un tapete acolchado crema, junto a un tazón y una cuerda",
    resumen: "Tapete acolchado, pañoleta azul cielo, tazón cerámico y cuerda de juego.",
    copy: "Después de un buen paseo, nada como su rincón favorito en casa. El Combo Paseo y Mimos está pensado para acompañarlo en sus horas de juego y en esas siestas largas que derriten el corazón.",
    incluye: [
      "Tapete acolchado de descanso crema avena con borde canela",
      "Pañoleta azul cielo suave",
      "Tazón cerámico minimalista",
      "Cuerda de juego"
    ],
    variantes: { titulo: "Tamaño del tapete", opciones: [
      { nombre: "S", extra: 0 }, { nombre: "M", extra: 15000 }, { nombre: "L", extra: 30000 }
    ]},
    destacado: 4
  },
  {
    id: "panoleta-patron-firma",
    nombre: "Pañoleta Patrón Firma",
    categoria: "paseo",
    etiqueta: "Nuevo",
    precio: 24900,
    img: "assets/img/panoleta-firma.jpg",
    alt: "Pañoleta crema con el patrón de hocicos de Nela",
    resumen: "Pañoleta crema con nuestro patrón de hocicos. Suave y transpirable.",
    copy: "La pieza más fotografiada de la casa. Tela suave y transpirable con el patrón de hocicos de Nela, para que luzca su mejor sonrisa en cada paseo.",
    incluye: ["Pañoleta en tela de algodón", "Patrón oficial de hocicos"],
    variantes: { titulo: "Talla", opciones: [
      { nombre: "XS", extra: 0 }, { nombre: "S", extra: 0 }, { nombre: "M", extra: 0 }, { nombre: "L", extra: 3000 }
    ]}
  },
  {
    id: "collar-lona-canela",
    nombre: "Collar de Lona Canela",
    categoria: "paseo",
    etiqueta: "",
    precio: 34900,
    img: "assets/img/collar-lona.jpg",
    alt: "Collar de lona color canela con hebilla dorada",
    resumen: "Lona de algodón canela miel con hebilla y argolla resistentes.",
    copy: "Suave al contacto y firme en cada salida. Lona de algodón color canela miel con herrajes dorados pensados para el uso diario.",
    incluye: ["Collar en lona de algodón", "Hebilla y argolla metálicas"],
    variantes: { titulo: "Talla", opciones: [
      { nombre: "XS", extra: 0 }, { nombre: "S", extra: 0 }, { nombre: "M", extra: 3000 }, { nombre: "L", extra: 6000 }
    ]}
  }
];

window.NELA_CATEGORIAS = [
  { id: "todo", nombre: "Todo" },
  { id: "combos", nombre: "Combos" },
  { id: "paseo", nombre: "Paseo" },
  { id: "premios", nombre: "Premios" },
  { id: "descanso", nombre: "Descanso" }
];
