// =========================================================================
// INTERRUPTOR DE PROMOCIÓN (2 REMERAS X $20.000)
// Cambia entre "ON DESC" (activa el 2 x $20.000) y "OFF DESC" (solo $15.000 c/u)
// =========================================================================
const MODO_PROMO = "ON DESC";

// =========================================================================
// TELÉFONO DE WHATSAPP PARA PEDIDOS
// =========================================================================
const TELEFONO_WHATSAPP = "5492314477062";

// =========================================================================
// IMAGEN GENERAL DE TALLES (Foto 2 del slideshow - opcional)
// Por defecto se muestra la tabla de talles en código.
// =========================================================================
const IMAGEN_TALLES_GENERAL = "";

const PROMO_ACTIVA = MODO_PROMO.trim().toUpperCase() === "ON DESC";
const PRECIO_UNITARIO = 15000;
const PRECIO_PACK_2 = 20000;

const productos = [
  {
    id: 1,
    nombre: "Remera Oversize Acid Green",
    categoria: "frases",
    precio: PRECIO_UNITARIO,
    descripcion: "Corte boxy fit en algodón pesado 260g con estampa minimalista en pecho.",
    talles: ["S", "M", "L", "XL", "XXL"],
    imagen: "",
    imagenTalles: ""
  },
  {
    id: 2,
    nombre: "Remera Essential Carbon",
    categoria: "personajes",
    precio: PRECIO_UNITARIO,
    descripcion: "Calce regular clásico, cuello rib reforzado y textura suave al tacto.",
    talles: ["S", "M", "L", "XL", "XXL"],
    imagen: "",
    imagenTalles: ""
  },
  {
    id: 3,
    nombre: "Drop 01 // Cyber Matrix",
    categoria: "edicion-limitada",
    precio: PRECIO_UNITARIO,
    descripcion: "Edición numerada con gráfica trasera en tinta serigráfica reactiva.",
    talles: ["S", "M", "L", "XL", "XXL"],
    imagen: "",
    imagenTalles: ""
  },
  {
    id: 4,
    nombre: "Remera Heavyweight Void",
    categoria: "personajes",
    precio: PRECIO_UNITARIO,
    descripcion: "Hombros caídos y lavado enzimático oscuro para un look gastado sutil.",
    talles: ["S", "M", "L", "XL", "XXL"],
    imagen: "",
    imagenTalles: ""
  },
  {
    id: 5,
    nombre: "Remera Minimal Logo",
    categoria: "frases",
    precio: PRECIO_UNITARIO,
    descripcion: "Detalle bordado en tono verde esmeralda sobre negro profundo.",
    talles: ["S", "M", "L", "XL", "XXL"],
    imagen: "",
    imagenTalles: ""
  },
  {
    id: 6,
    nombre: "Drop 02 // Nocturnal Spec",
    categoria: "edicion-limitada",
    precio: PRECIO_UNITARIO,
    descripcion: "Etiqueta tejida personalizada en ruedo y costura doble reforzada.",
    talles: ["S", "M", "L", "XL", "XXL"],
    imagen: "",
    imagenTalles: ""
  }
];

let carrito = [];
let tallesSeleccionados = {};
let slideActual = {};

const svgRemera = `
<div class="slide-placeholder">
  <svg class="placeholder-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>
  </svg>
  <span class="slide-placeholder-text">Foto de la remera</span>
</div>`;

const placeholderTalles = `
<div class="slide-placeholder">
  <div class="size-guide-mock">
    <div class="size-guide-title">Guía de Talles</div>
    <table class="size-guide-table">
      <thead>
        <tr>
          <th>Talle</th>
          <th>Ancho</th>
          <th>Largo</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>S</td><td>47 cm</td><td>67 cm</td></tr>
        <tr><td>M</td><td>49 cm</td><td>69 cm</td></tr>
        <tr><td>L</td><td>53 cm</td><td>72 cm</td></tr>
        <tr><td>XL</td><td>55 cm</td><td>74 cm</td></tr>
        <tr><td>XXL</td><td>58 cm</td><td>76 cm</td></tr>
      </tbody>
    </table>
    <span class="slide-placeholder-text">Pueden variar 1-2 cm</span>
  </div>
</div>`;

function calcularTotales(totalUnidades) {
  const totalSinPromo = totalUnidades * PRECIO_UNITARIO;

  if (!PROMO_ACTIVA) {
    return {
      pares: 0,
      sueltas: totalUnidades,
      totalConPromo: totalSinPromo,
      totalSinPromo,
      ahorro: 0
    };
  }

  const pares = Math.floor(totalUnidades / 2);
  const sueltas = totalUnidades % 2;
  const totalConPromo = pares * PRECIO_PACK_2 + sueltas * PRECIO_UNITARIO;
  const ahorro = totalSinPromo - totalConPromo;
  return { pares, sueltas, totalConPromo, totalSinPromo, ahorro };
}

function getGridElement() {
  return (
    document.getElementById("productos-grid") ||
    document.getElementById("catalogo") ||
    document.getElementById("products") ||
    document.querySelector(".grid")
  );
}

function actualizarVistaSlide(prodId) {
  const idx = slideActual[prodId] || 0;
  const track = document.getElementById(`track-${prodId}`);
  const label = document.getElementById(`label-${prodId}`);
  const dot0 = document.getElementById(`dot-${prodId}-0`);
  const dot1 = document.getElementById(`dot-${prodId}-1`);

  if (track) track.style.transform = `translateX(-${idx * 50}%)`;
  if (label) label.textContent = idx === 0 ? "Diseño" : "Talles";
  if (dot0) dot0.classList.toggle("active", idx === 0);
  if (dot1) dot1.classList.toggle("active", idx === 1);
}

window.irASlide = function(prodId, index) {
  slideActual[prodId] = index;
  actualizarVistaSlide(prodId);
};

window.cambiarSlide = function(prodId, delta) {
  const actual = slideActual[prodId] || 0;
  slideActual[prodId] = (actual + delta + 2) % 2;
  actualizarVistaSlide(prodId);
};

function habilitarSwipe(cardImgEl, prodId) {
  let startX = 0;
  cardImgEl.addEventListener("touchstart", e => {
    startX = e.changedTouches[0].screenX;
  }, { passive: true });

  cardImgEl.addEventListener("touchend", e => {
    const diff = e.changedTouches[0].screenX - startX;
    if (Math.abs(diff) > 35) {
      window.cambiarSlide(prodId, diff < 0 ? 1 : -1);
    }
  }, { passive: true });
}

function renderProductos(filtro = "todas") {
  const grid = getGridElement();
  if (!grid) return;

  grid.innerHTML = "";
  const filtrados = filtro === "todas"
    ? productos
    : productos.filter(p => p.categoria === filtro);

  filtrados.forEach(prod => {
    if (!tallesSeleccionados[prod.id]) {
      tallesSeleccionados[prod.id] = prod.talles[0];
    }
    if (slideActual[prod.id] === undefined) {
      slideActual[prod.id] = 0;
    }

    const rutaTalles = prod.imagenTalles || IMAGEN_TALLES_GENERAL;
    const idx = slideActual[prod.id];

    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-img" id="card-img-${prod.id}">
        <span class="slide-label" id="label-${prod.id}">${idx === 0 ? "Diseño" : "Talles"}</span>
        ${PROMO_ACTIVA ? `<span class="promo-badge">2 x $20.000</span>` : ""}

        <button class="slide-arrow prev" onclick="cambiarSlide(${prod.id}, -1)" aria-label="Foto anterior">‹</button>
        <button class="slide-arrow next" onclick="cambiarSlide(${prod.id}, 1)" aria-label="Siguiente foto">›</button>

        <div class="slides-track" id="track-${prod.id}" style="transform: translateX(-${idx * 50}%);">
          <div class="slide">
            ${prod.imagen ? `<img src="${prod.imagen}" alt="${prod.nombre}">` : svgRemera}
          </div>
          <div class="slide">
            ${rutaTalles ? `<img src="${rutaTalles}" alt="Tabla de talles ${prod.nombre}">` : placeholderTalles}
          </div>
        </div>

        <div class="slide-dots">
          <button class="slide-dot ${idx === 0 ? "active" : ""}" id="dot-${prod.id}-0" onclick="irASlide(${prod.id}, 0)" aria-label="Ver foto de remera"></button>
          <button class="slide-dot ${idx === 1 ? "active" : ""}" id="dot-${prod.id}-1" onclick="irASlide(${prod.id}, 1)" aria-label="Ver tabla de talles"></button>
        </div>
      </div>

      <div class="card-body">
        <span class="card-category">${prod.categoria.replace("-", " ")}</span>
        <h3 class="card-title">${prod.nombre}</h3>
        <p class="card-desc">${prod.descripcion}</p>
        <div class="sizes">
          ${prod.talles.map(t => `
            <button class="size-pill ${tallesSeleccionados[prod.id] === t ? "selected" : ""}"
              onclick="seleccionarTalle(${prod.id}, '${t}')">${t}</button>
          `).join("")}
        </div>
        <div class="card-footer">
          <div class="price-wrap">
            <span class="price">$${prod.precio.toLocaleString("es-AR")}</span>
            ${PROMO_ACTIVA ? `<span class="price-sub">2 x $20.000</span>` : ""}
          </div>
          <button class="add-btn" onclick="agregarAlCarrito(${prod.id})">Agregar</button>
        </div>
      </div>
    `;
    grid.appendChild(card);

    const cardImgEl = document.getElementById(`card-img-${prod.id}`);
    if (cardImgEl) habilitarSwipe(cardImgEl, prod.id);
  });
}

window.seleccionarTalle = function(id, talle) {
  tallesSeleccionados[id] = talle;
  const activeBtn = document.querySelector(".filter-btn.active");
  const activeFilter = activeBtn ? activeBtn.dataset.filter : "todas";
  renderProductos(activeFilter);
};

window.agregarAlCarrito = function(id) {
  const prod = productos.find(p => p.id === id);
  if (!prod) return;
  const talle = tallesSeleccionados[id] || prod.talles[0];
  const existente = carrito.find(item => item.id === id && item.talle === talle);

  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ ...prod, talle, cantidad: 1 });
  }
  actualizarCarrito();
  abrirCarrito();
};

window.eliminarDelCarrito = function(index) {
  carrito.splice(index, 1);
  actualizarCarrito();
};

function actualizarCarrito() {
  const cartCount = document.getElementById("cart-count");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");
  const oldTotalEl = document.getElementById("old-total");
  const promoStatusEl = document.getElementById("promo-status");

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const { pares, sueltas, totalConPromo, totalSinPromo, ahorro } = calcularTotales(totalItems);

  if (cartCount) cartCount.textContent = totalItems;
  if (cartTotal) cartTotal.textContent = `$${totalConPromo.toLocaleString("es-AR")}`;

  if (oldTotalEl) {
    if (ahorro > 0) {
      oldTotalEl.style.display = "inline";
      oldTotalEl.textContent = `$${totalSinPromo.toLocaleString("es-AR")}`;
    } else {
      oldTotalEl.style.display = "none";
    }
  }

  if (!cartItemsContainer) return;

  if (totalItems === 0) {
    if (promoStatusEl) promoStatusEl.classList.remove("visible");
    cartItemsContainer.innerHTML = `<p style="color: var(--texto-secundario);">Tu carrito está vacío.</p>`;
    return;
  }

  if (promoStatusEl) {
    if (PROMO_ACTIVA) {
      promoStatusEl.classList.add("visible");
      if (sueltas === 1 && pares === 0) {
        promoStatusEl.textContent = "Agregá 1 remera más y llevá las 2 por $20.000 (ahorrás $10.000).";
      } else if (sueltas === 1 && pares > 0) {
        promoStatusEl.textContent = `Promo 2x$20.000 aplicada (ahorrás $${ahorro.toLocaleString("es-AR")}). Agregá 1 más para sumar otro pack.`;
      } else {
        promoStatusEl.textContent = `¡Promo 2 x $20.000 aplicada! Estás ahorrando $${ahorro.toLocaleString("es-AR")}.`;
      }
    } else {
      promoStatusEl.classList.remove("visible");
    }
  }

  cartItemsContainer.innerHTML = carrito.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.nombre}</h4>
        <p>Talle: ${item.talle} · Cant: ${item.cantidad} · Unit: $${item.precio.toLocaleString("es-AR")}</p>
      </div>
      <button class="remove-btn" onclick="eliminarDelCarrito(${idx})">Quitar</button>
    </div>
  `).join("");
}

function abrirCarrito() {
  const cartDrawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("overlay");
  if (cartDrawer) cartDrawer.classList.add("open");
  if (overlay) overlay.classList.add("show");
}

function cerrarCarrito() {
  const cartDrawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("overlay");
  if (cartDrawer) cartDrawer.classList.remove("open");
  if (overlay) overlay.classList.remove("show");
}

function initApp() {
  const promoBannerEl = document.getElementById("promo-banner");
  if (promoBannerEl && !PROMO_ACTIVA) {
    promoBannerEl.style.display = "none";
  }

  const openCartBtn = document.getElementById("open-cart");
  const closeCartBtn = document.getElementById("close-cart");
  const overlay = document.getElementById("overlay");
  const checkoutBtn = document.getElementById("checkout-btn");

  if (openCartBtn) openCartBtn.addEventListener("click", abrirCarrito);
  if (closeCartBtn) closeCartBtn.addEventListener("click", cerrarCarrito);
  if (overlay) overlay.addEventListener("click", cerrarCarrito);

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderProductos(btn.dataset.filter);
    });
  });

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      if (carrito.length === 0) return;
      const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
      const { totalConPromo, ahorro } = calcularTotales(totalItems);

      const detalle = carrito
        .map(i => `- ${i.cantidad}x ${i.nombre} (Talle ${i.talle})`)
        .join("%0A");
      const textoPromo = ahorro > 0 ? `%0APromo 2 x $20.000 aplicada (Ahorro: $${ahorro.toLocaleString("es-AR")})` : "";
      const mensaje = `Hola Main! Impresiones, quiero realizar el siguiente pedido:%0A${detalle}${textoPromo}%0A%0ATotal final: $${totalConPromo.toLocaleString("es-AR")}`;
      window.open(`https://wa.me/${TELEFONO_WHATSAPP}?text=${mensaje}`, "_blank");
    });
  }

  renderProductos();
  actualizarCarrito();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
