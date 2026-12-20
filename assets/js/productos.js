/* =========================================================
   NELA · CATÁLOGO
   Para agregar un producto copia un bloque { ... } y cambia sus datos.
   - id: sin espacios ni tildes (se usa en el enlace del producto)
   - categorias: una o varias de "paseo" | "cuidado" | "combos" | "regalar"
   - precio: precio base en pesos, sin puntos
   - imgs: la primera es la foto principal; las demás salen en la galería
   - opciones: lo que el cliente elige. Cada grupo tiene un título y sus valores.
       "extra" suma al precio base. "color" pinta un circulito (tipo: "color").
   - nota: texto pequeño opcional que sale en la ficha (advertencias, uso, etc.)
   ✏️ EDITAR: los precios de abajo son de REFERENCIA. Cámbialos por los reales antes de vender.
   ========================================================= */
(function () {
  const TALLAS = [
    { nombre: "XS" }, { nombre: "S" }, { nombre: "M", extra: 3000 }, { nombre: "L", extra: 6000 }
  ];
  const TALLAS_PANOLETA = [{ nombre: "XS" }, { nombre: "S" }, { nombre: "M" }, { nombre: "L", extra: 3000 }];

  window.NELA_PRODUCTOS = [
    /* ---------------- COMBOS Y PARA REGALAR ---------------- */
    {
      id: "combo-bienvenida",
      nombre: "Combo Bienvenida",
      categorias: ["combos", "regalar"],
      etiqueta: "Combo estrella",
      precio: 119900,
      imgs: [{ src: "assets/img/combo-bienvenida.jpg", alt: "Caja kraft abierta con pañoleta canela, juguete de cuerda, bálsamo para patitas y sticker de Nela" }],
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
      opciones: [{ titulo: "Talla de la pañoleta", valores: TALLAS_PANOLETA }],
      destacado: 1
    },
    {
      id: "combo-spa-en-casa",
      nombre: "Combo Spa en Casa",
      categorias: ["combos", "regalar"],
      etiqueta: "Nuevo combo",
      precio: 89900,
      imgs: [{ src: "assets/img/combo-spa-en-casa.jpg", alt: "Caja kraft con cepillo de cerdas, cremita para patitas, toalla waffle azul y cepillos de dientes" }],
      resumen: "Cepillo, cremita, toalla y kit dental para una tarde de mimos en casa.",
      copy: "Una tarde de spa sin salir de casa. Cepíllalo, consiente sus patitas y cuida su sonrisa con todo lo necesario en una caja lista para regalar.",
      incluye: [
        "Cepillo de cerdas naturales",
        "Cremita para patitas",
        "Toalla waffle azul cielo",
        "Kit dental: cepillos de doble cabezal y dedales de silicona",
        "Caja kraft con cinta, etiqueta y sticker de Nela"
      ],
      destacado: 2
    },
    {
      id: "caja-detalle-de-amigo",
      nombre: "Caja \u201cDetalle de Amigo\u201d",
      categorias: ["regalar", "combos"],
      etiqueta: "Para regalar",
      precio: 99900,
      imgs: [{ src: "assets/img/caja-detalle-amigo.jpg", alt: "Caja con papel seda de hocicos, collar canela, pañoleta azul, cremita, cuerda de juego y tarjeta" }],
      resumen: "Collar, pañoleta, cremita y juguete en caja con papel seda y tarjeta dedicatoria.",
      copy: "El regalo perfecto para ese peludo que quieres como de la familia. Va envuelto en papel seda con nuestro patrón de hocicos y una tarjeta para que escribas tu dedicatoria.",
      incluye: [
        "Collar Nela canela miel",
        "Pañoleta azul cielo",
        "Cremita para patitas",
        "Cuerda de juego",
        "Papel seda de hocicos, sticker y tarjeta dedicatoria"
      ],
      opciones: [{ titulo: "Talla", valores: TALLAS }],
      destacado: 3
    },
    {
      id: "bolsa-detalle-nela",
      nombre: "Bolsa de Regalo \u201cDetalle Nela\u201d",
      categorias: ["regalar"],
      etiqueta: "Para regalar",
      precio: 49900,
      imgs: [{ src: "assets/img/bolsa-detalle-nela.jpg", alt: "Bolsa de regalo kraft de Nela con pañoleta de hocicos y cremita para patitas" }],
      resumen: "Un detalle sencillo y tierno: pañoleta y cremita en bolsa de regalo.",
      copy: "Para cumpleaños, visitas o simplemente porque sí. Una bolsa kraft de Nela con papel seda, lista para entregar con su etiqueta de dedicatoria.",
      incluye: [
        "Bolsa kraft de Nela con papel seda",
        "Pañoleta patrón de hocicos",
        "Cremita para patitas",
        "Etiqueta para tu dedicatoria"
      ],
      opciones: [{ titulo: "Talla de la pañoleta", valores: TALLAS_PANOLETA }]
    },

    /* ---------------- PASEO ---------------- */
    {
      id: "collar-nela",
      nombre: "Collar Nela",
      categorias: ["paseo"],
      etiqueta: "Dos colores",
      precio: 34900,
      imgs: [
        { src: "assets/img/collar-lona.jpg", alt: "Collar de lona color canela con hebilla dorada" },
        { src: "assets/img/collar-en-uso.jpg", alt: "Perro con el collar Nela canela puesto" }
      ],
      resumen: "Lona de algodón con hebilla y argolla resistentes, en canela o azul cielo.",
      copy: "Suave al contacto y firme en cada salida. Lona de algodón con herrajes dorados pensados para el uso diario, en nuestros dos colores de marca.",
      incluye: ["Collar en lona de algodón", "Hebilla y argolla metálicas"],
      opciones: [
        { titulo: "Color", tipo: "color", valores: [{ nombre: "Canela", color: "#C98344" }, { nombre: "Azul cielo", color: "#7EB2DA" }] },
        { titulo: "Talla", valores: TALLAS }
      ],
      destacado: 4
    },
    {
      id: "panoleta-nela",
      nombre: "Pañoleta Nela",
      categorias: ["paseo"],
      etiqueta: "",
      precio: 24900,
      imgs: [
        { src: "assets/img/panoleta-firma.jpg", alt: "Pañoleta crema con el patrón de hocicos de Nela" },
        { src: "assets/img/panoleta-en-uso.jpg", alt: "Perro con la pañoleta azul cielo de Nela" },
        { src: "assets/img/set-paseo.jpg", alt: "Collar, correa trenzada y pañoleta de hocicos de Nela" }
      ],
      resumen: "Tela suave y transpirable, con patrón de hocicos o azul cielo lisa.",
      copy: "La pieza más fotografiada de la casa. Tela suave y transpirable para que luzca su mejor sonrisa en cada paseo.",
      incluye: ["Pañoleta en tela de algodón"],
      opciones: [
        { titulo: "Estilo", tipo: "color", valores: [{ nombre: "Patrón de hocicos", color: "#F5EFE6" }, { nombre: "Azul cielo lisa", color: "#7EB2DA" }] },
        { titulo: "Talla", valores: TALLAS_PANOLETA }
      ]
    },

    /* ---------------- CUIDADO E HIGIENE ---------------- */
    {
      id: "cepillos-mascotas",
      nombre: "Cepillos para mascotas",
      categorias: ["cuidado"],
      etiqueta: "",
      precio: 29900,
      imgs: [{ src: "assets/img/cepillo-en-uso.jpg", alt: "Mano cepillando el lomo de un perro con un cepillo de madera y cerdas naturales" }],
      resumen: "Carda de pines, cepillo de cerdas naturales o guante de silicona.",
      copy: "Cepillarlo es otra forma de consentirlo. Elige el cepillo según su pelaje: la carda para desenredar, las cerdas naturales para dar brillo y el guante de silicona para el baño.",
      incluye: ["Un cepillo del tipo que elijas"],
      opciones: [{ titulo: "Tipo", valores: [
        { nombre: "Carda de pines" }, { nombre: "Cerdas naturales" }, { nombre: "Guante de silicona", extra: -5000 }
      ]}]
    },
    {
      id: "kit-dental",
      nombre: "Kit dental",
      categorias: ["cuidado"],
      etiqueta: "",
      precio: 19900,
      imgs: [{ src: "assets/img/kit-dental.jpg", alt: "Dos cepillos de dientes de doble cabezal azul y canela, y dedales de silicona" }],
      resumen: "Cepillos de doble cabezal y dedales de silicona para cuidar su sonrisa.",
      copy: "Una rutina de dientes sin estrés. Los dedales de silicona son ideales para acostumbrarlo y los cepillos de doble cabezal para el día a día.",
      incluye: ["2 cepillos de doble cabezal (azul cielo y canela)", "2 dedales de silicona"]
    },
    {
      id: "kit-limpieza",
      nombre: "Kit de limpieza",
      categorias: ["cuidado"],
      etiqueta: "Completo",
      precio: 69900,
      imgs: [{ src: "assets/img/kit-limpieza.jpg", alt: "Toalla waffle azul, limpiapatas, guante de goma, rodillo quitapelos y bolsa kraft de Nela" }],
      resumen: "Todo para volver del paseo: toalla, limpiapatas, guante, rodillo y más.",
      copy: "Para que el paseo no termine en el sofá. Limpia sus patitas, recoge el pelo suelto y ten siempre a mano paños y bolsas para la calle.",
      incluye: [
        "Toalla waffle azul cielo",
        "Limpiapatas",
        "Guante de goma para quitar pelo",
        "Rodillo quitapelos",
        "Bolsa kraft con paños secos de algodón sin fragancia y rollos de bolsas biodegradables"
      ]
    },
    {
      id: "cremita-patitas",
      nombre: "Cremita para patitas",
      categorias: ["cuidado"],
      etiqueta: "",
      precio: 24900,
      imgs: [{ src: "assets/img/cremita-patitas.jpg", alt: "Frasco ámbar de cremita para patitas junto a las patas de un perro" }],
      resumen: "Cremita para consentir sus almohadillas después de cada paseo.",
      copy: "Después de caminar por la ciudad, sus almohadillas también merecen mimos. Aplica una capa delgada con la paletica y deja que se absorba.",
      incluye: ["Frasco de vidrio ámbar", "Paletica de madera"],
      nota: "Uso externo. Producto elaborado por un proveedor aliado: pregúntanos por WhatsApp sus ingredientes antes de comprar."
    }
  ];

  window.NELA_CATEGORIAS = [
    { id: "todo", nombre: "Todo" },
    { id: "paseo", nombre: "Paseo" },
    { id: "cuidado", nombre: "Cuidado e higiene" },
    { id: "combos", nombre: "Combos" },
    { id: "regalar", nombre: "Para regalar" }
  ];
})();
