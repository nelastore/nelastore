/* =========================================================
   NELA · LÓGICA DE LA TIENDA
   Catálogo, carrito, checkout, comprobante y Canela.
   Para cambiar precios o productos no necesitas tocar este archivo:
   usa productos.js y config.js
   ========================================================= */
(function () {
  "use strict";

  const CFG = window.NELA_CONFIG;
  const PRODUCTOS = window.NELA_PRODUCTOS;
  const CATS = window.NELA_CATEGORIAS;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const movReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- plantillas seguras ----------
     html`...` escapa automáticamente TODO valor interpolado
     (datos del cliente incluidos). Solo otro html`` o ico() pasa sin escapar. */
  class Seguro { constructor(s) { this.s = s; } toString() { return this.s; } }
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const valor = (v) => v instanceof Seguro ? v.s : Array.isArray(v) ? v.map(valor).join("") : (v === null || v === undefined || v === false) ? "" : escapar(v);
  const html = (partes, ...vals) => new Seguro(partes.reduce((a, p, i) => a + p + (i < vals.length ? valor(vals[i]) : ""), ""));
  function pintar(el, contenido) {
    if (!(contenido instanceof Seguro)) contenido = html`${contenido}`;
    el.replaceChildren(document.createRange().createContextualFragment(contenido.s));
  }
  const ico = (id) => new Seguro(`<svg aria-hidden="true"><use href="#i-${id.replace(/[^a-z-]/g, "")}"/></svg>`);

  /* ---------- utilidades ---------- */
  const fmt = (n) => "$" + Math.round(n).toLocaleString("es-CO");
  const waUrl = (txt) => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(txt)}`;
  const abrirWa = (txt) => window.open(waUrl(txt), "_blank", "noopener");
  // Convierte cada <a data-wa="mensaje"> en un enlace real a WhatsApp (funciona aunque se bloqueen ventanas emergentes)
  function enlazarWa(raiz = document) {
    $$("a[data-wa]", raiz).forEach((a) => { a.href = waUrl(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
  }
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
  const prod = (id) => PRODUCTOS.find((p) => p.id === id);
  // Opciones del producto: grupos (Color, Talla...) con valores. sel = { "Color": "Canela", "Talla": "M" }
  const grupos = (p) => p.opciones || [];
  const selInicial = (p) => Object.fromEntries(grupos(p).map((g) => [g.titulo, g.valores[0].nombre]));
  const valorDe = (p, titulo, nombre) => grupos(p).find((g) => g.titulo === titulo)?.valores.find((v) => v.nombre === nombre);
  const precioCon = (p, sel = {}) => p.precio + Object.entries(sel).reduce((t, [k, v]) => t + (valorDe(p, k, v)?.extra || 0), 0);
  const precioMin = (p) => p.precio + grupos(p).reduce((t, g) => t + Math.min(0, ...g.valores.map((v) => v.extra || 0)), 0);
  const variaPrecio = (p) => grupos(p).some((g) => g.valores.some((v) => v.extra));
  const selTexto = (sel = {}) => Object.entries(sel).map(([k, v]) => `${k}: ${v}`).join(" · ");
  const foto = (p, i = 0) => (p.imgs && p.imgs[i]) || p.imgs?.[0] || { src: "", alt: "" };
  const fechaLarga = (d) => d.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }) +
    " · " + d.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" });
  const sinTildes = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  /* ---------- estado ---------- */
  let carrito = leer("nela_carrito_v2", []).filter((i) => prod(i.id) && i.sel);
  let pedidos = leer("nela_pedidos", []);
  let filtro = "todo", busqueda = "", orden = "rel";
  let modalAbierto = false, cajonAbierto = false;

  /* Canela ya no flota en pantalla: acompaña en el checkout y en la confirmación.
     Los mensajes importantes salen como aviso (toast). */
  const canelaDice = (msg, ms, importante) => { if (importante === true) toast(msg); };
  const canelaFeliz = () => {};

  /* =========================================================
     CATÁLOGO
     ========================================================= */
  const desde = (p) => (variaPrecio(p) ? "Desde " : "");

  function renderDestacados() {
    const lista = PRODUCTOS.filter((p) => p.destacado).sort((a, b) => a.destacado - b.destacado);
    pintar($("#destacados"), html`${lista.map((p, n) => html`
      <button class="dest reveal" data-ver="${p.id}" aria-label="Ver ${p.nombre}">
        <div class="dest__img"><img src="${foto(p).src}" alt="${foto(p).alt}" loading="lazy"></div>
        <div class="dest__txt">
          ${p.etiqueta ? html`<span class="etiqueta">${ico("destello")} ${p.etiqueta}</span>` : ""}
          <h3>${p.nombre}</h3>
          <p>${p.resumen}</p>
          ${n === 0 && p.incluye?.length ? html`<ul class="incluye incluye--dest">${p.incluye.slice(0, 4).map((x) => html`<li>${ico("check")}<span>${x}</span></li>`)}</ul>` : ""}
          <div class="dest__pie"><span class="precio">${desde(p)}${fmt(precioMin(p))}</span>
            <span class="btn btn--canela" style="padding:.7em 1.1em;min-height:42px">Ver ${ico("flecha")}</span></div>
        </div>
      </button>`)}`);
  }

  function renderChips() {
    pintar($("#chips"), html`${CATS.map((c) =>
      html`<button class="chip" role="tab" data-cat="${c.id}" aria-selected="${String(c.id === filtro)}">${c.nombre}</button>`)}`);
  }
  function renderGrid() {
    const q = sinTildes(busqueda.trim());
    const lista = PRODUCTOS.filter((p) => (filtro === "todo" || p.categorias.includes(filtro)) &&
      (!q || sinTildes(p.nombre + " " + p.resumen + " " + (p.incluye || []).join(" ")).includes(q)));
    if (orden === "asc") lista.sort((a, b) => precioMin(a) - precioMin(b));
    if (orden === "desc") lista.sort((a, b) => precioMin(b) - precioMin(a));
    pintar($("#grid"), html`${lista.map((p, i) => html`
      <article class="card" style="animation-delay:${i * 60}ms">
        <button class="card__img ${p.imgs.length > 1 ? "card__img--doble" : ""}" data-ver="${p.id}" aria-label="Ver ${p.nombre}">
          ${p.etiqueta ? html`<span class="etiqueta etiqueta--img">${p.etiqueta}</span>` : ""}
          <img src="${foto(p).src}" alt="${foto(p).alt}" loading="lazy">
          ${p.imgs.length > 1 ? html`<img class="card__img2" src="${foto(p, 1).src}" alt="" loading="lazy">` : ""}
        </button>
        <div class="card__body">
          <h3>${p.nombre}</h3>
          <p>${p.resumen}</p>
          ${grupos(p).filter((g) => g.tipo === "color").map((g) => html`<div class="mini-colores" aria-label="${g.titulo}">${g.valores.map((v) => html`<i style="--c:${v.color}" title="${v.nombre}"></i>`)}</div>`)}
          <div class="card__pie">
            <span class="precio">${desde(p)}${fmt(precioMin(p))}</span>
            <button class="agregar" data-ver="${p.id}" aria-label="Elegir ${p.nombre}">${ico("mas")} Elegir</button>
          </div>
        </div>
      </article>`)}`);
    $("#vacio").hidden = lista.length > 0;
  }

  $("#chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    filtro = c.dataset.cat; renderChips(); renderGrid();
  });
  $("#buscar").addEventListener("input", (e) => { busqueda = e.target.value; renderGrid(); });
  $("#orden").addEventListener("change", (e) => { orden = e.target.value; renderGrid(); });

  /* =========================================================
     MODAL GENÉRICO
     ========================================================= */
  const modal = $("#modal"), modalCont = $("#modalContenido"), velo = $("#velo");
  let ultimoFoco = null;

  function abrirModal(contenido, { estrecho = false } = {}) {
    if (cajonAbierto) cerrarCarrito(true);
    if (!modalAbierto) ultimoFoco = document.activeElement;
    pintar(modalCont, contenido);
    modal.classList.toggle("modal--estrecho", estrecho);
    modal.classList.add("abierto"); modal.setAttribute("aria-hidden", "false");
    velo.hidden = false; document.body.classList.add("bloqueado");
    modalAbierto = true;
    enlazarWa(modalCont);
    $("#modalCaja").scrollTop = 0;
    setTimeout(() => modal.querySelector(".modal__x")?.focus({ preventScroll: true }), 50);
  }
  function cerrarModal() {
    if (!modalAbierto) return;
    modal.classList.remove("abierto"); modal.setAttribute("aria-hidden", "true");
    velo.hidden = true; document.body.classList.remove("bloqueado");
    modalAbierto = false;
    if (/^#(producto|pedido)=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
    ultimoFoco?.focus?.({ preventScroll: true });
  }

  /* ---------- ficha de producto ---------- */
  function abrirProducto(id) {
    const p = prod(id); if (!p) return;
    const sel = selInicial(p);
    let cant = 1;
    const tieneTalla = grupos(p).some((g) => /talla/i.test(g.titulo));
    const imgs = p.imgs || [];
    abrirModal(html`
      <div class="ficha">
        <div class="ficha__galeria">
          <div class="galeria" id="galeria" tabindex="0" aria-label="Fotos de ${p.nombre}">
            ${imgs.map((im) => html`<img src="${im.src}" alt="${im.alt}">`)}
          </div>
          ${imgs.length > 1 ? html`<div class="galeria__puntos" id="puntos">${imgs.map((im, i) => html`<button data-foto="${i}" aria-label="Foto ${i + 1}" aria-current="${String(i === 0)}"><img src="${im.src}" alt=""></button>`)}</div>` : ""}
        </div>
        <div class="ficha__txt">
          ${p.etiqueta ? html`<span class="etiqueta">${ico("destello")} ${p.etiqueta}</span>` : ""}
          <h2>${p.nombre}</h2>
          <div class="ficha__precio" id="fichaPrecio">${fmt(precioCon(p, sel))}</div>
          <p class="ficha__copy">${p.copy}</p>
          ${p.incluye?.length ? html`<p class="opciones__tit" style="margin:.3rem 0 0">Qué incluye</p>
            <ul class="incluye">${p.incluye.map((x) => html`<li>${ico("check")}<span>${x}</span></li>`)}</ul>` : ""}
          ${grupos(p).map((g) => html`<div class="grupo">
            <div class="opciones__tit"><span>${g.titulo}: <b data-elegido="${g.titulo}">${sel[g.titulo]}</b></span>${/talla/i.test(g.titulo) ? html`<a href="#tallas" data-cerrar-ir>Guía de tallas</a>` : ""}</div>
            <div class="opciones ${g.tipo === "color" ? "opciones--color" : ""}" role="group" aria-label="${g.titulo}">
              ${g.valores.map((v, i) => g.tipo === "color"
                ? html`<button class="swatch" data-grupo="${g.titulo}" data-valor="${v.nombre}" aria-pressed="${String(i === 0)}" aria-label="${v.nombre}" title="${v.nombre}" style="--c:${v.color}"></button>`
                : html`<button class="opcion" data-grupo="${g.titulo}" data-valor="${v.nombre}" aria-pressed="${String(i === 0)}">${v.nombre}${v.extra ? html`<small>${v.extra > 0 ? "+" : "−"}${fmt(Math.abs(v.extra))}</small>` : ""}</button>`)}
            </div></div>`)}
          ${p.nota ? html`<p class="ficha__nota">${ico("hoja")} ${p.nota}</p>` : ""}
          <div class="ficha__acciones">
            <div class="qty" aria-label="Cantidad"><button data-q="-1" aria-label="Menos">${ico("menos")}</button><span id="fichaCant">1</span><button data-q="1" aria-label="Más">${ico("mas")}</button></div>
            <button class="btn btn--canela" id="btnAgregar">${ico("bolsa")} Añadir al carrito</button>
          </div>
          <a href="#" class="btn btn--suave btn--bloque" id="btnPreguntar" data-wa="">${ico("wa")} ${tieneTalla ? "Pregunta por la talla de tu peludo" : "Pregúntanos por WhatsApp"}</a>
          <div class="ficha__mini"><span>${ico("camion")} Domicilio en Cali: ${CFG.envio.tiempoCali}</span><span>${ico("regalo")} Empaque de regalo Nela</span></div>
        </div>
      </div>`);
    history.replaceState(null, "", "#producto=" + p.id);
    const btnPreg = $("#btnPreguntar");
    const actualizar = () => {
      $("#fichaPrecio").textContent = fmt(precioCon(p, sel) * cant);
      $("#fichaCant").textContent = cant;
      $$("[data-elegido]", modalCont).forEach((b) => (b.textContent = sel[b.dataset.elegido]));
      const det = selTexto(sel);
      btnPreg.dataset.wa = `Hola Nela 🐾 Me interesa el *${p.nombre}*${det ? ` (${det})` : ""}. ${tieneTalla ? "¿Me ayudas a elegir la talla? Mi peludo mide ___ cm de cuello." : "¿Me das más información?"}`;
      enlazarWa(modalCont);
    };
    actualizar();
    $$("[data-grupo]", modalCont).forEach((b) => b.addEventListener("click", () => {
      $$(`[data-grupo="${CSS.escape(b.dataset.grupo)}"]`, modalCont).forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", "true"); sel[b.dataset.grupo] = b.dataset.valor; actualizar();
    }));
    $$("[data-q]", modalCont).forEach((b) => b.addEventListener("click", () => {
      cant = Math.max(1, Math.min(20, cant + Number(b.dataset.q))); actualizar();
    }));
    // galería: miniaturas y deslizamiento
    const gal = $("#galeria");
    $$("[data-foto]", modalCont).forEach((b) => b.addEventListener("click", () => {
      gal.scrollTo({ left: gal.clientWidth * Number(b.dataset.foto), behavior: "smooth" });
    }));
    gal.addEventListener("scroll", () => {
      const i = Math.round(gal.scrollLeft / gal.clientWidth);
      $$("[data-foto]", modalCont).forEach((b) => b.setAttribute("aria-current", String(Number(b.dataset.foto) === i)));
    }, { passive: true });
    gal.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); gal.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * gal.clientWidth, behavior: "smooth" }); }
    });
    $("#btnAgregar").addEventListener("click", (e) => {
      agregar(p.id, { ...sel }, cant, e.currentTarget);
      cerrarModal();
    });
  }

  /* =========================================================
     CARRITO
     ========================================================= */
  const cajon = $("#cajon");

  function guardarCarrito() { guardar("nela_carrito_v2", carrito); renderCarrito(); }
  const contar = () => carrito.reduce((s, i) => s + i.cant, 0);
  const subtotal = () => carrito.reduce((s, i) => { const p = prod(i.id); return p ? s + precioCon(p, i.sel) * i.cant : s; }, 0);

  function agregar(id, sel, cant, origen) {
    const key = id + "|" + Object.values(sel).join("|");
    const it = carrito.find((i) => i.key === key);
    if (it) it.cant = Math.min(20, it.cant + cant); else carrito.push({ key, id, sel, cant });
    guardarCarrito();
    volarCorazon(origen);
    const b = $("#badge"); b.classList.remove("salta"); void b.offsetWidth; b.classList.add("salta");
    const frases = ["¡Uy, buena elección! Lo guardé en tu carrito 🛍️", "¡Eso huele a paseo! Ya está en tu carrito 🐾", "¡Me encanta! Tu peludo va a estar feliz 💛"];
    setTimeout(() => { canelaDice(frases[Math.floor(Math.random() * frases.length)], 4200); canelaFeliz(1800); }, 350);
    toast(html`${ico("check")} Añadido: ${prod(id).nombre} <button class="btn btn--crema" style="padding:.3em .9em;min-height:34px;margin-left:.4rem" data-abrir-carrito>Ver</button>`, true);
  }

  function volarCorazon(origen) {
    if (!origen || movReducido) return;
    const r1 = origen.getBoundingClientRect(), r2 = $("#btnCarrito").getBoundingClientRect();
    const h = document.createElement("div");
    h.className = "vuela";
    pintar(h, html`<svg style="width:100%;height:100%"><use href="#i-corazon"/></svg>`);
    h.style.left = r1.left + r1.width / 2 - 13 + "px"; h.style.top = r1.top + r1.height / 2 - 13 + "px";
    document.body.appendChild(h);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      h.style.transform = `translate(${r2.left + r2.width / 2 - (r1.left + r1.width / 2)}px, ${r2.top + r2.height / 2 - (r1.top + r1.height / 2)}px) scale(.6)`;
      h.style.opacity = ".3";
    }));
    setTimeout(() => h.remove(), 850);
  }

  function costoEnvio(enCali, sub) {
    if (!enCali) return null; // se cotiza con la transportadora
    if (CFG.envio.gratisCaliDesde && sub >= CFG.envio.gratisCaliDesde) return 0;
    return CFG.envio.tarifaCali;
  }
  const textoEnvio = (v) => (v === null ? CFG.envio.textoNacional : v === 0 ? "Gratis" : fmt(v));

  function renderCarrito() {
    $("#badge").textContent = contar();
    const lista = $("#carritoLista"), pie = $("#carritoPie");
    if (!carrito.length) {
      pintar(lista, html`<div class="carrito-vacio">
        <svg class="grande" aria-hidden="true"><use href="#i-hocico"/></svg>
        <h3>Tu carrito está vacío</h3>
        <p>Canela te recomienda empezar por el Combo Bienvenida.</p>
        <a href="#combos" class="btn btn--canela" data-cerrar>Ver combos ${ico("flecha")}</a></div>`);
      pintar(pie, ""); pie.hidden = true; return;
    }
    pie.hidden = false;
    pintar(lista, html`${carrito.map((i) => {
      const p = prod(i.id);
      return html`<div class="item">
        <img src="${foto(p).src}" alt="">
        <div><h4>${p.nombre}</h4>${selTexto(i.sel) ? html`<small>${selTexto(i.sel)}</small>` : ""}
          <div class="qty"><button data-cq="-1" data-key="${i.key}" aria-label="Menos">${ico("menos")}</button><span>${i.cant}</span><button data-cq="1" data-key="${i.key}" aria-label="Más">${ico("mas")}</button></div></div>
        <div class="item__der"><span class="precio">${fmt(precioCon(p, i.sel) * i.cant)}</span>
          <button class="quitar" data-quitar="${i.key}" aria-label="Quitar ${p.nombre}">${ico("basura")}</button></div>
      </div>`;
    })}`);
    const sub = subtotal();
    let barra = "";
    if (CFG.envio.gratisCaliDesde) {
      const falta = CFG.envio.gratisCaliDesde - sub;
      const pct = Math.min(100, (sub / CFG.envio.gratisCaliDesde) * 100);
      barra = html`<div class="barra-envio">${falta > 0 ? html`Te faltan <b>${fmt(falta)}</b> para domicilio gratis en Cali 🐾` : "¡Tienes domicilio gratis en Cali! 🎉"}
        <div class="barra-envio__pista"><i style="width:${pct}%"></i></div></div>`;
    }
    pintar(pie, html`${barra}
      <div class="fila"><span>Subtotal</span><b class="precio">${fmt(sub)}</b></div>
      <div class="fila"><small>Domicilio en Cali</small><small>${textoEnvio(costoEnvio(true, sub))}</small></div>
      <div class="fila"><small>Otras ciudades</small><small>${CFG.envio.textoNacional}</small></div>
      <button class="btn btn--primario btn--bloque" id="btnCheckout" style="margin-top:.8rem">Finalizar compra ${ico("flecha")}</button>
      <a href="#" class="btn btn--suave btn--bloque" style="margin-top:.5rem" data-cerrar>Seguir comprando</a>`);
  }

  $("#carritoLista").addEventListener("click", (e) => {
    const q = e.target.closest("[data-cq]"), x = e.target.closest("[data-quitar]");
    if (q) {
      const it = carrito.find((i) => i.key === q.dataset.key);
      if (it) { it.cant = Math.min(20, it.cant + Number(q.dataset.cq)); if (it.cant < 1) carrito = carrito.filter((i) => i !== it); }
      guardarCarrito();
    }
    if (x) {
      carrito = carrito.filter((i) => i.key !== x.dataset.quitar); guardarCarrito();
      if (!carrito.length) canelaDice("¡Oh! Tu carrito quedó vacío… ¿te muestro los combos?", 4000);
    }
  });
  $("#carritoPie").addEventListener("click", (e) => { if (e.target.closest("#btnCheckout")) abrirCheckout(); });

  function abrirCarrito() {
    if (modalAbierto) cerrarModal();
    cajon.classList.add("abierto"); cajon.setAttribute("aria-hidden", "false");
    velo.hidden = false; document.body.classList.add("bloqueado"); cajonAbierto = true;
    ocultarToast();
    setTimeout(() => cajon.querySelector("[data-cerrar]")?.focus({ preventScroll: true }), 60);
  }
  function cerrarCarrito(silencioso) {
    cajon.classList.remove("abierto"); cajon.setAttribute("aria-hidden", "true"); cajonAbierto = false;
    if (!silencioso) { velo.hidden = true; document.body.classList.remove("bloqueado"); }
  }
  $("#btnCarrito").addEventListener("click", abrirCarrito);

  /* =========================================================
     CHECKOUT · 3 pasos
     ========================================================= */
  let datos = leer("nela_cliente", {});
  const v = (k) => datos[k] || "";

  function pasosHtml(n) {
    const et = [["huella", "Datos"], ["bolsa", "Pago"], ["corazon", "Listo"]];
    return html`<div class="pasos" aria-label="Paso ${n} de 3">${et.map(([ic, t], i) => html`
      ${i ? html`<span class="pasos__linea ${i < n ? "hecho" : ""}"><b></b></span>` : ""}
      <span class="paso ${i + 1 < n ? "hecho" : ""} ${i + 1 === n ? "activo" : ""}"><i>${i + 1 < n ? ico("check") : ico(ic)}</i>${t}</span>`)}</div>`;
  }

  function abrirCheckout() { if (carrito.length) pasoDatos(); }

  function pasoDatos() {
    const otra = datos.ciudadTipo === "Otra";
    abrirModal(html`<div class="checkout">
      <h2>Finalizar compra</h2>
      ${pasosHtml(1)}
      <div class="canela-tip"><span class="canela-tip__cara"><svg viewBox="12 10 186 186" aria-hidden="true"><use href="#canela-cara"/></svg></span><span><b>Canela te acompaña:</b> cuéntame a quién y a dónde llevamos el pedido. Solo usamos estos datos para tu entrega.</span></div>
      <form class="form" id="formDatos" novalidate>
        <div class="campo campo--ancho"><label for="f-nombre">Nombre completo <em>*</em></label><input id="f-nombre" name="nombre" autocomplete="name" required value="${v("nombre")}"><span class="msg"></span></div>
        <div class="campo"><label for="f-cel">Celular / WhatsApp <em>*</em></label><input id="f-cel" name="celular" type="tel" inputmode="tel" autocomplete="tel" placeholder="300 123 4567" required value="${v("celular")}"><span class="msg"></span></div>
        <div class="campo"><label for="f-correo">Correo</label><input id="f-correo" name="correo" type="email" autocomplete="email" placeholder="opcional" value="${v("correo")}"><span class="msg"></span></div>
        <div class="campo"><label for="f-doc">Cédula</label><input id="f-doc" name="documento" inputmode="numeric" placeholder="opcional" value="${v("documento")}"><small class="ayuda">Solo si la transportadora la pide.</small></div>
        <div class="campo"><label for="f-ciudad">Ciudad <em>*</em></label>
          <select id="f-ciudad" name="ciudadTipo"><option value="Cali">Cali</option><option value="Otra" ${otra ? "selected" : ""}>Otra ciudad de Colombia</option></select></div>
        <div class="campo campo--ancho" id="campoOtraCiudad" ${otra ? "" : "hidden"}><label for="f-otra">¿Cuál ciudad y departamento? <em>*</em></label><input id="f-otra" name="otraCiudad" placeholder="Ej: Palmira, Valle del Cauca" value="${v("otraCiudad")}"><span class="msg"></span></div>
        <div class="campo campo--ancho"><label for="f-barrio">Barrio <em>*</em></label><input id="f-barrio" name="barrio" required value="${v("barrio")}"><span class="msg"></span></div>
        <div class="campo campo--ancho"><label for="f-dir">Dirección <em>*</em></label><input id="f-dir" name="direccion" autocomplete="street-address" placeholder="Calle 5 # 66-20, apto 301" required value="${v("direccion")}"><span class="msg"></span></div>
        <div class="campo campo--ancho"><label for="f-ind">Indicaciones para la entrega</label><input id="f-ind" name="indicaciones" placeholder="Portería, horario, punto de referencia…" value="${v("indicaciones")}"></div>
      </form>
      <div class="checkout__nav">
        <button class="btn btn--suave" data-volver-carrito>${ico("atras")} Carrito</button>
        <button class="btn btn--primario" id="btnPaso2">Continuar ${ico("flecha")}</button>
      </div></div>`, { estrecho: true });
    canelaDice("Cuéntame a dónde llevamos el pedido 🏡", 4200);
    const sel = $("#f-ciudad");
    sel.addEventListener("change", () => { $("#campoOtraCiudad").hidden = sel.value !== "Otra"; });
    $("#btnPaso2").addEventListener("click", () => { if (validarDatos()) pasoPago(); });
  }

  function marcar(id, msg) {
    const c = $("#" + id).closest(".campo");
    c.classList.toggle("error", !!msg); c.querySelector(".msg").textContent = msg || "";
    return !msg;
  }
  function normalizarCel(x) {
    let d = String(x).replace(/\D/g, "");
    if (d.length === 12 && d.startsWith("57")) d = d.slice(2);
    return d;
  }
  function validarDatos() {
    const f = Object.fromEntries(new FormData($("#formDatos")));
    let ok = true, primero = null;
    const chk = (id, cond, msg) => { const r = marcar(id, cond ? "" : msg); if (!r && !primero) primero = id; ok = ok && r; };
    chk("f-nombre", f.nombre.trim().length >= 3, "Escribe tu nombre completo.");
    const cel = normalizarCel(f.celular);
    chk("f-cel", /^3\d{9}$/.test(cel), "Revisa el celular: 10 dígitos, empieza por 3.");
    chk("f-correo", !f.correo.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo.trim()), "Este correo no parece válido.");
    if (f.ciudadTipo === "Otra") chk("f-otra", (f.otraCiudad || "").trim().length >= 3, "Cuéntanos la ciudad de entrega.");
    chk("f-barrio", f.barrio.trim().length >= 2, "Escribe el barrio.");
    chk("f-dir", f.direccion.trim().length >= 5, "Escribe la dirección completa.");
    if (!ok) { $("#" + primero).focus(); canelaDice("Uy, falta un datico. Te lo marqué en rojo 🐾", 3500, true); return false; }
    datos = { ...datos, ...f, celular: cel, ciudad: f.ciudadTipo === "Otra" ? f.otraCiudad.trim() : "Cali" };
    guardar("nela_cliente", datos);
    return true;
  }

  function pasoPago() {
    const enCali = datos.ciudadTipo !== "Otra";
    const sub = subtotal();
    const envio = costoEnvio(enCali, sub);
    const pg = CFG.pagos;
    if (!enCali && datos.metodo === "contraentrega") datos.metodo = "transferencia";
    const metodo = datos.metodo || "transferencia";
    const req = html`<em style="color:var(--coral);font-style:normal">*</em>`;
    abrirModal(html`<div class="checkout">
      <h2>Pago y envío</h2>
      ${pasosHtml(2)}
      <form class="form" id="formPago" novalidate>
        <div class="metodos" role="radiogroup" aria-label="Forma de pago">
          <span class="leyenda">¿Cómo quieres pagar? ${req}</span>
          ${pg.transferencia.activo ? html`<label class="metodo"><input type="radio" name="metodo" value="transferencia" ${metodo === "transferencia" ? "checked" : ""}><span><b>${pg.transferencia.titulo}</b><small>${pg.transferencia.detalle}</small></span></label>` : ""}
          ${pg.contraentrega.activo ? html`<label class="metodo ${enCali ? "" : "desactivado"}"><input type="radio" name="metodo" value="contraentrega" ${metodo === "contraentrega" && enCali ? "checked" : ""} ${enCali ? "" : "disabled"}><span><b>${pg.contraentrega.titulo}</b><small>${enCali ? pg.contraentrega.detalle : "Disponible solo para entregas en Cali"}</small></span></label>` : ""}
        </div>
        <label class="check"><input type="checkbox" name="regalo" id="f-regalo" ${datos.regalo ? "checked" : ""}> <span><b>¿Es un regalo?</b> · lo envolvemos con papel seda Nela y una tarjeta dedicatoria con tu mensaje.</span></label>
        <div class="campo campo--ancho" id="campoMensaje" ${datos.regalo ? "" : "hidden"}><label for="f-msg">Tarjeta dedicatoria</label><textarea id="f-msg" name="mensajeRegalo" maxlength="180" placeholder="¡Bienvenido a casa, Toby! Con amor, la tía Sofi">${v("mensajeRegalo")}</textarea></div>
        <div class="campo campo--ancho"><label for="f-notas">Notas del pedido</label><textarea id="f-notas" name="notas" maxlength="300" placeholder="Raza, color preferido, cualquier detalle…">${v("notas")}</textarea></div>
        <div class="resumen">
          ${carrito.map((i) => { const p = prod(i.id); return html`<div class="resumen__item"><span>${i.cant} × ${p.nombre}${selTexto(i.sel) ? html` <small>(${Object.values(i.sel).join(", ")})</small>` : ""}</span><b>${fmt(precioCon(p, i.sel) * i.cant)}</b></div>`; })}
          <hr>
          <div class="resumen__item"><span>Subtotal</span><b>${fmt(sub)}</b></div>
          <div class="resumen__item"><span>Envío a ${datos.ciudad}</span><b>${textoEnvio(envio)}</b></div>
          <div class="resumen__item fila--total" style="margin:.4rem 0 0"><span>Total</span><span>${fmt(sub + (envio || 0))}${envio === null ? " + envío" : ""}</span></div>
        </div>
        <label class="check" id="checkDatos"><input type="checkbox" name="acepta" id="f-acepta"> <span>Autorizo a Nela a usar mis datos solo para gestionar y entregar este pedido, según la <a href="#" data-modal="politica">política de tratamiento de datos</a> (Ley 1581 de 2012). ${req}</span></label>
      </form>
      <div class="checkout__nav">
        <button class="btn btn--suave" id="btnVolver1">${ico("atras")} Mis datos</button>
        <button class="btn btn--primario" id="btnConfirmar">Confirmar pedido ${ico("check")}</button>
      </div></div>`, { estrecho: true });
    canelaDice("Elige cómo pagar. ¡Ya casi! 🐾", 4200);
    $("#f-regalo").addEventListener("change", (e) => { $("#campoMensaje").hidden = !e.target.checked; });
    $("#btnVolver1").addEventListener("click", () => { leerPago(); pasoDatos(); });
    $("#btnConfirmar").addEventListener("click", () => {
      if (!$("#f-acepta").checked) {
        $("#checkDatos").animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 350 });
        canelaDice("Marca la autorización de datos para continuar 🙏", 4000, true); return;
      }
      leerPago(); confirmarPedido(envio);
    });
  }
  function leerPago() {
    const f = new FormData($("#formPago"));
    datos.metodo = f.get("metodo") || "transferencia";
    datos.regalo = !!f.get("regalo");
    datos.mensajeRegalo = String(f.get("mensajeRegalo") || "").trim();
    datos.notas = String(f.get("notas") || "").trim();
  }

  /* ---------- código único de pedido: NELA-AAMMDD-XXXXX ---------- */
  function generarCodigo() {
    const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sin 0/O, 1/I/L para evitar confusiones
    const d = new Date();
    const fecha = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    let cod;
    do {
      const r = new Uint32Array(5); window.crypto.getRandomValues(r);
      cod = `NELA-${fecha}-` + [...r].map((x) => abc[x % abc.length]).join("");
    } while (pedidos.some((p) => p.codigo === cod));
    return cod;
  }

  function confirmarPedido(envio) {
    const pedido = {
      codigo: generarCodigo(),
      fecha: new Date().toISOString(),
      cliente: {
        nombre: datos.nombre.trim(), celular: datos.celular, correo: v("correo").trim(), documento: v("documento").trim(),
        ciudad: datos.ciudad, barrio: datos.barrio.trim(), direccion: datos.direccion.trim(), indicaciones: v("indicaciones").trim()
      },
      items: carrito.map((i) => { const p = prod(i.id); return { nombre: p.nombre, detalle: selTexto(i.sel), cant: i.cant, unit: precioCon(p, i.sel) }; }),
      subtotal: subtotal(),
      envio, metodo: datos.metodo, regalo: datos.regalo, mensajeRegalo: datos.mensajeRegalo, notas: datos.notas
    };
    pedido.total = pedido.subtotal + (envio || 0);
    pedidos.unshift(pedido); pedidos = pedidos.slice(0, 30); guardar("nela_pedidos", pedidos);
    // se recuerdan los datos de contacto para la próxima compra, no los del regalo
    datos = { ...datos, regalo: false, mensajeRegalo: "", notas: "" }; guardar("nela_cliente", datos);
    carrito = []; guardarCarrito();
    mostrarComprobante(pedido, true);
  }

  /* =========================================================
     COMPROBANTE
     ========================================================= */
  const detalleItem = (i) => i.detalle || (i.variante ? `${i.varTitulo}: ${i.variante}` : "");

  function textoWhatsApp(p) {
    const c = p.cliente, l = [];
    l.push(`¡Hola Nela! 🐾 Quiero confirmar mi pedido *${p.codigo}*`, `📅 ${fechaLarga(new Date(p.fecha))}`, "");
    l.push(`👤 *${c.nombre}*`, `📱 ${c.celular}`);
    if (c.correo) l.push(`✉️ ${c.correo}`);
    if (c.documento) l.push(`🪪 CC ${c.documento}`);
    l.push(`📍 ${c.direccion}, ${c.barrio}, ${c.ciudad}`);
    if (c.indicaciones) l.push(`    ${c.indicaciones}`);
    l.push("", "🛍️ *Productos*");
    p.items.forEach((i) => l.push(`• ${i.cant} × ${i.nombre}${detalleItem(i) ? ` (${detalleItem(i)})` : ""} — ${fmt(i.unit * i.cant)}`));
    l.push("", `Subtotal: ${fmt(p.subtotal)}`, `Envío: ${textoEnvio(p.envio)}`, `*Total: ${fmt(p.total)}${p.envio === null ? " + envío" : ""}*`);
    l.push("", `💳 Pago: ${p.metodo === "contraentrega" ? "Contraentrega" : "Transferencia"}`);
    if (p.regalo) l.push(`🎁 Para regalo${p.mensajeRegalo ? `: "${p.mensajeRegalo}"` : ""}`);
    if (p.notas) l.push(`📝 ${p.notas}`);
    return l.join("\n");
  }

  function instruccionesPago(p) {
    if (p.metodo === "contraentrega") return html`<p><b>Contraentrega:</b> pagas al recibir tu pedido en ${p.cliente.ciudad}. Ten listo el valor exacto, por favor.</p>`;
    const cuentas = CFG.pagos.transferencia.cuentas || [];
    const total = p.envio === null ? `${fmt(p.total)} + valor del envío (te lo confirmamos por WhatsApp)` : fmt(p.total);
    return html`<p><b>Transferencia:</b> ${total}.</p>${cuentas.length
      ? html`${cuentas.map((c) => html`<p>${c.banco}: <b>${c.numero}</b>${c.titular ? ` · ${c.titular}` : ""}</p>`)}<p>Envía el soporte por WhatsApp con tu código <b>${p.codigo}</b>.</p>`
      : html`<p>Al recibir tu pedido por WhatsApp te enviamos los datos para transferir. Luego compartes el soporte con tu código <b>${p.codigo}</b>.</p>`}`;
  }

  function comprobanteHtml(p) {
    const c = p.cliente;
    return html`<div class="comprobante" id="comprobante">
      <div class="cp__cab">
        <div class="logo"><svg class="logo__hocico" aria-hidden="true"><use href="#i-hocico"/></svg><span class="logo__txt">Nela</span></div>
        <div class="cp__codigo"><small>COMPROBANTE DE PEDIDO</small><b>${p.codigo}</b><small>${fechaLarga(new Date(p.fecha))}</small></div>
      </div>
      <div class="cp__patron"></div>
      <div class="cp__cuerpo">
        <span class="cp__estado">${ico("huella")} Pendiente de confirmar por WhatsApp</span>
        <p class="cp__tit" style="margin-top:1rem">Cliente</p>
        <div class="cp__grid">
          <div><span>Nombre</span>${c.nombre}</div>
          <div><span>Celular</span>${c.celular}</div>
          ${c.correo ? html`<div><span>Correo</span>${c.correo}</div>` : ""}
          ${c.documento ? html`<div><span>Cédula</span>${c.documento}</div>` : ""}
          <div><span>Dirección</span>${c.direccion}</div>
          <div><span>Barrio · Ciudad</span>${c.barrio} · ${c.ciudad}</div>
          ${c.indicaciones ? html`<div style="grid-column:1/-1"><span>Indicaciones</span>${c.indicaciones}</div>` : ""}
        </div>
        <p class="cp__tit">Detalle del pedido</p>
        <table class="cp__tabla">
          <thead><tr><th>Producto</th><th class="num">Cant.</th><th class="num">Valor</th></tr></thead>
          <tbody>${p.items.map((i) => html`<tr><td>${i.nombre}${detalleItem(i) ? html`<br><small style="color:var(--cafe-60)">${detalleItem(i)}</small>` : ""}</td><td class="num">${i.cant}</td><td class="num">${fmt(i.unit * i.cant)}</td></tr>`)}</tbody>
        </table>
        <div class="cp__tot">
          <div class="fila"><span>Subtotal</span><span>${fmt(p.subtotal)}</span></div>
          <div class="fila"><span>Envío</span><span>${p.envio === null ? "Por cotizar" : textoEnvio(p.envio)}</span></div>
          <div class="fila fila--total"><span>Total</span><span>${fmt(p.total)}${p.envio === null ? " + envío" : ""}</span></div>
        </div>
        ${p.regalo ? html`<p class="cp__tit">Regalo</p><p style="margin:0">🎁 Empaque de regalo Nela${p.mensajeRegalo ? html` · Tarjeta: “${p.mensajeRegalo}”` : ""}</p>` : ""}
        ${p.notas ? html`<p class="cp__tit">Notas</p><p style="margin:0">${p.notas}</p>` : ""}
        <div class="cp__pago"><p class="cp__tit" style="margin-top:0">Forma de pago</p>${instruccionesPago(p)}</div>
      </div>
      <div class="cp__pie">
        Este documento es un <b>comprobante de pedido</b> y no constituye factura de venta.<br>
        Nela · Tienda de mascotas · Cali, Colombia · WhatsApp ${CFG.whatsappVisible}<br>
        Hecho con amor de peludo 🐾
      </div>
    </div>`;
  }

  function mostrarComprobante(p, recien) {
    abrirModal(html`
      ${recien ? html`<div class="exito">
        <div class="exito__pasos">${pasosHtml(3)}</div>
        <div class="exito__canela"><svg viewBox="12 10 186 186" aria-hidden="true"><use href="#canela-feliz"/></svg></div>
        <h2>¡Pedido creado!</h2>
        <p>Tu código es <b>${p.codigo}</b>. Último paso: envíanos el pedido por WhatsApp para confirmarlo y empezar a prepararlo con amor.</p>
      </div>` : ""}
      <div class="comprobante-wrap">
        ${comprobanteHtml(p)}
        <div class="acciones-cp">
          <a class="btn btn--wa" href="${waUrl(textoWhatsApp(p))}" target="_blank" rel="noopener" id="btnEnviarWa">${ico("wa")} ${recien ? "Enviar mi pedido por WhatsApp" : "Reenviar por WhatsApp"}</a>
          <button class="btn btn--suave" id="btnImagen">${ico("descargar")} Guardar imagen</button>
          <button class="btn btn--suave" id="btnPdf">${ico("descargar")} Guardar PDF</button>
          <button class="btn btn--suave" id="btnCopiar" style="grid-column:1/-1">${ico("copiar")} Copiar código ${p.codigo}</button>
        </div>
      </div>`);
    if (recien) {
      lanzarConfeti();
      canelaFeliz(4000);
      setTimeout(() => canelaDice("¡Pedido listo! Envíalo por WhatsApp y lo preparamos con amor 💛", 7000), 600);
    }
    history.replaceState(null, "", "#pedido=" + p.codigo);
    $("#btnEnviarWa").addEventListener("click", () => setTimeout(() => canelaDice("¡Gracias! Te respondemos muy pronto por WhatsApp 🐾", 6000), 800));
    $("#btnPdf").addEventListener("click", imprimir);
    $("#btnImagen").addEventListener("click", () => descargarImagen(p.codigo));
    $("#btnCopiar").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(p.codigo); toast(html`${ico("check")} Código copiado`); }
      catch (e) { toast(html`Tu código: <b>${p.codigo}</b>`); }
    });
  }

  function imprimir() {
    document.body.classList.add("imprimiendo");
    const fin = () => { document.body.classList.remove("imprimiendo"); window.removeEventListener("afterprint", fin); };
    window.addEventListener("afterprint", fin);
    setTimeout(() => { window.print(); setTimeout(fin, 1500); }, 50);
  }

  function cargarScript(src) {
    return new Promise((ok, mal) => {
      if (document.querySelector(`script[src="${src}"]`)) return ok();
      const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s);
    });
  }
  async function descargarImagen(codigo) {
    const btn = $("#btnImagen"), antes = [...btn.childNodes].map((n) => n.cloneNode(true));
    btn.disabled = true; btn.textContent = "Preparando…";
    try {
      await cargarScript("https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js");
      const lienzo = await window.html2canvas($("#comprobante"), { scale: 2, backgroundColor: "#ffffff" });
      const a = document.createElement("a"); a.download = `Comprobante-${codigo}.png`; a.href = lienzo.toDataURL("image/png"); a.click();
      toast(html`${ico("check")} Imagen guardada`);
    } catch (e) {
      toast("No se pudo crear la imagen. Usa «Guardar PDF» o toma una captura de pantalla.");
    } finally { btn.disabled = false; btn.replaceChildren(...antes); }
  }

  function misPedidos() {
    abrirModal(html`<div class="info"><h2>Mis pedidos</h2>
      ${pedidos.length ? html`<p>Pedidos hechos desde este celular o computador. Toca uno para ver su comprobante.</p>
        ${pedidos.map((p) => html`<button class="pedido-fila" data-pedido="${p.codigo}"><span><b>${p.codigo}</b><small>${fechaLarga(new Date(p.fecha))} · ${p.items.reduce((s, i) => s + i.cant, 0)} producto(s)</small></span><span class="precio">${fmt(p.total)}</span></button>`)}`
      : html`<p>Aún no tienes pedidos en este dispositivo. Cuando compres, aquí quedará tu comprobante para consultarlo cuando quieras.</p><a href="#combos" class="btn btn--canela" data-cerrar>Ver combos ${ico("flecha")}</a>`}
      </div>`, { estrecho: true });
  }

  /* =========================================================
     CONTENIDO INFORMATIVO
     ========================================================= */
  const FAQ = [
    ["¿Cómo compro?", html`<p>Elige tus productos, añádelos al carrito y toca <b>Finalizar compra</b>. Llenas tus datos, eliges cómo pagar y la página te genera un <b>comprobante con código único</b>. Al final nos lo envías por WhatsApp con un toque y confirmamos tu pedido.</p>`],
    ["¿Qué formas de pago aceptan?", html`<p><b>Transferencia</b> (Nequi, Daviplata o Bancolombia) y <b>contraentrega</b> para pedidos dentro de Cali.</p>`],
    ["¿Cuánto cuesta el envío y cuánto demora?", html`<p>En Cali el domicilio tiene tarifa fija de <b>${fmt(CFG.envio.tarifaCali)}</b> y llega en ${CFG.envio.tiempoCali}. Para otras ciudades enviamos por transportadora: te cotizamos el envío por WhatsApp y el tiempo suele ser de ${CFG.envio.tiempoNacional}.</p>`],
    ["¿Recibo factura?", html`<p>Nela es un emprendimiento de persona natural. Con cada compra recibes un <b>comprobante de pedido</b> con tu código, tus datos y el detalle de lo que compraste. No es una factura de venta.</p>`],
    ["¿Y si la talla no le queda?", html`<p>Escríbenos dentro de los 5 días siguientes a la entrega. Si el producto está sin uso y con su empaque, te lo cambiamos por otra talla (el envío del cambio corre por tu cuenta). Mira <a href="#" data-modal="cambios">cambios y devoluciones</a>.</p>`],
    ["¿Puedo enviarlo como regalo?", html`<p>¡Claro! Al finalizar la compra marca <b>¿Es un regalo?</b>, escribe tu tarjeta dedicatoria y pon la dirección de quien lo recibe. Mira también la sección <b>Para regalar</b>.</p>`],
    ["¿Dónde veo mi pedido después?", html`<p>En <a href="#" data-mis-pedidos>Mis pedidos</a> quedan los comprobantes que hiciste desde el mismo celular o computador. También puedes escribirnos con tu código.</p>`]
  ];
  function renderFaq() {
    pintar($("#faq"), html`${FAQ.map(([q, a]) => html`<details><summary>${q} ${ico("mas")}</summary><div>${a}</div></details>`)}`);
  }

  const INFO = {
    politica: html`<div class="info"><h2>Tratamiento de datos personales</h2>
      <p>En Nela usamos tus datos (nombre, celular, correo, cédula si la das, y dirección) <b>únicamente</b> para gestionar, enviar y hacer seguimiento a tu pedido, y para responderte por WhatsApp.</p>
      <ul><li>No vendemos ni compartimos tus datos con terceros, salvo con la transportadora o el domiciliario que entrega tu pedido.</li>
      <li>Esta página no guarda tus datos en ningún servidor: quedan en tu dispositivo y en el mensaje de WhatsApp que tú decides enviar.</li>
      <li>Puedes pedirnos en cualquier momento consultar, actualizar o borrar tus datos escribiendo a nuestro WhatsApp ${CFG.whatsappVisible}.</li></ul>
      <p>Esto lo hacemos conforme a la Ley 1581 de 2012 de protección de datos personales en Colombia.</p></div>`,
    cambios: html`<div class="info"><h2>Cambios y devoluciones</h2>
      <ul><li><b>Cambios de talla:</b> dentro de los 5 días siguientes a la entrega, con el producto sin uso y en su empaque.</li>
      <li><b>Producto con defecto:</b> escríbenos con fotos dentro de los 5 días siguientes a la entrega y lo solucionamos sin costo.</li>
      <li><b>Cremita, cepillos de dientes y productos de higiene:</b> por higiene no tienen cambio una vez abiertos.</li>
      <li>Para cualquier caso escríbenos por WhatsApp con tu código de pedido.</li></ul></div>`
  };

  /* =========================================================
     EVENTOS GLOBALES
     ========================================================= */
  document.addEventListener("click", (e) => {
    const t = e.target;
    const wa = t.closest("[data-wa]");
    if (wa) {
      if (wa.tagName === "A" && wa.href.startsWith("https://wa.me/")) return; // enlace real, abre solo
      e.preventDefault(); abrirWa(wa.dataset.wa); return;
    }
    const ver = t.closest("[data-ver]");
    if (ver) { e.preventDefault(); abrirProducto(ver.dataset.ver); return; }
    if (t.closest("[data-abrir-carrito]")) { e.preventDefault(); abrirCarrito(); return; }
    if (t.closest("[data-volver-carrito]")) { e.preventDefault(); cerrarModal(); abrirCarrito(); return; }
    if (t.closest("[data-mis-pedidos]")) { e.preventDefault(); cerrarMenu(); misPedidos(); return; }
    const pd = t.closest("[data-pedido]");
    if (pd) { const p = pedidos.find((x) => x.codigo === pd.dataset.pedido); if (p) mostrarComprobante(p, false); return; }
    const md = t.closest("[data-modal]");
    if (md) { e.preventDefault(); abrirModal(INFO[md.dataset.modal], { estrecho: true }); return; }
    const ci = t.closest("[data-cerrar-ir]");
    if (ci) { e.preventDefault(); cerrarModal(); setTimeout(() => $(ci.getAttribute("href"))?.scrollIntoView({ behavior: "smooth" }), 60); return; }
    const cerrar = t.closest("[data-cerrar]");
    if (cerrar) {
      if (cerrar.getAttribute("href") === "#") e.preventDefault();
      if (cajonAbierto) cerrarCarrito(); else cerrarModal();
    }
  });
  velo.addEventListener("click", () => { if (cajonAbierto) cerrarCarrito(); else cerrarModal(); });
  modal.addEventListener("click", (e) => { if (e.target === modal) cerrarModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (cajonAbierto) cerrarCarrito(); else if (modalAbierto) cerrarModal(); }
  });

  // menú móvil
  const nav = $("#nav"), btnMenu = $("#btnMenu");
  function cerrarMenu() { nav.classList.remove("abierto"); btnMenu.setAttribute("aria-expanded", "false"); }
  btnMenu.addEventListener("click", () => { const a = nav.classList.toggle("abierto"); btnMenu.setAttribute("aria-expanded", String(a)); });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) cerrarMenu(); });

  // encabezado con sombra al bajar
  const top = $("#top");
  window.addEventListener("scroll", () => top.classList.toggle("scrolled", scrollY > 10), { passive: true });

  // aparición al hacer scroll
  const obsReveal = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("visible"); obsReveal.unobserve(en.target); }
  }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  const observarReveal = () => $$(".reveal:not(.visible)").forEach((el) => obsReveal.observe(el));

  // aviso flotante
  let tToast;
  function toast(contenido, interactivo) {
    const t = $("#toast"); pintar(t, contenido); t.classList.add("ver");
    t.style.pointerEvents = interactivo ? "auto" : "none";
    clearTimeout(tToast); tToast = setTimeout(ocultarToast, 3000);
  }
  function ocultarToast() {
    const t = $("#toast"); t.classList.remove("ver"); t.style.pointerEvents = "none";
  }

  // lluvia de corazones y huellitas
  function lanzarConfeti() {
    if (movReducido) return;
    const c = $("#confeti"), figuras = ["💛", "🐾", "🧡", "💙", "🦴", "✨"];
    for (let i = 0; i < 46; i++) {
      const s = document.createElement("span");
      s.textContent = figuras[i % figuras.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.setProperty("--d", 2.4 + Math.random() * 2.2 + "s");
      s.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      s.style.animationDelay = Math.random() * .8 + "s";
      s.style.fontSize = 16 + Math.random() * 16 + "px";
      c.appendChild(s);
    }
    setTimeout(() => c.replaceChildren(), 5500);
  }

  // enlaces directos: #producto=id y #pedido=CODIGO
  function rutaHash() {
    const h = decodeURIComponent(location.hash);
    if (h.startsWith("#producto=")) abrirProducto(h.slice(10));
    else if (h.startsWith("#pedido=")) { const p = pedidos.find((x) => x.codigo === h.slice(8)); if (p) mostrarComprobante(p, false); }
  }
  window.addEventListener("hashchange", rutaHash);

  /* ---------- arranque ---------- */
  enlazarWa();
  $$("[data-wa-visible]").forEach((el) => (el.textContent = CFG.whatsappVisible));
  $("#anio").textContent = new Date().getFullYear();
  $("#pieHorario").textContent = CFG.horario;
  if (CFG.instagram) { const ig = $("#pieIg"); ig.href = CFG.instagram; ig.hidden = false; }
  renderDestacados(); renderChips(); renderGrid(); renderFaq(); renderCarrito();
  observarReveal();
  rutaHash();
})();
