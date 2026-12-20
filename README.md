# Nela · Tienda de mascotas 🐾

> Hecho con amor de peludo. Inspirada en el amor eterno de Canela.

Tienda virtual estática (HTML + CSS + JavaScript, sin servidor) lista para **GitHub Pages**.

## Qué hace

- Catálogo con filtros, buscador y orden por precio
- Ficha de producto con tallas/tamaños, cantidad y botón “Pregunta por la talla” a WhatsApp
- Carrito que se guarda en el navegador del cliente
- Checkout en 3 pasos: datos → pago y envío → comprobante
- **Comprobante de pedido** con código único `NELA-AAMMDD-XXXXX`, descargable como PDF o imagen
- Envío del pedido completo a WhatsApp (+57 314 255 9814) con un toque
- “Mis pedidos”: el cliente vuelve a ver sus comprobantes desde el mismo dispositivo
- Canela animada acompaña toda la compra (parpadea, mueve las orejas, celebra)
- Pagos: transferencia y contraentrega (solo Cali). Envío: tarifa fija en Cali, nacional por cotizar
- Optimizada para celular, accesible y con animaciones suaves (se reducen si el usuario lo pide)

## Cómo editar (sin tocar el diseño)

| Quiero cambiar… | Archivo |
|---|---|
| Precios, productos, fotos, tallas | `assets/js/productos.js` |
| WhatsApp, tarifa de envío, cuentas de pago, Instagram, horario | `assets/js/config.js` |
| Textos de secciones (historia, pilares, tallas) | `index.html` |
| Preguntas frecuentes y políticas | `assets/js/app.js` (busca `FAQ` e `INFO`) |

Busca las líneas marcadas con **✏️ EDITAR**. Los precios actuales son **de referencia**.

Para agregar un producto: copia un bloque `{ ... }` en `productos.js`, cambia sus datos y sube la foto a `assets/img/`.

## Publicar en GitHub Pages

1. Repositorio: `nelastore/nelastore` (público).
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Elige la rama `main` y la carpeta `/ (root)`. Guarda.
4. En 1–2 minutos la tienda queda en `https://nelastore.github.io/nelastore/`.

## Importante

- La página no tiene servidor: el pedido llega a tu WhatsApp cuando el cliente toca “Enviar mi pedido”. Confírmalo siempre por ahí.
- El comprobante dice “no constituye factura de venta”. Valida con tu contador si necesitas otra leyenda.
- Si vendes premios comestibles, confirma con tu maquilador el registro ICA.
