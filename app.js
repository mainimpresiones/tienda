// =========================================================================
// INTERRUPTOR DE PROMOCIÓN (2 REMERAS X $20.000)
// Cambia entre "ON DESC" (activa el 2 x $20.000) y "OFF DESC" (solo $15.000 c/u)
// =========================================================================
const MODO_PROMO = "OFF DESC";

const PROMO_ACTIVA = MODO_PROMO.trim().toUpperCase() === "ON DESC";
const PRECIO_UNITARIO = 15000;
const PRECIO_PACK_2 = 20000;

const productos = [
  {
    id: 1,
    nombre: "Remera Oversize Acid Green",
    categoria: "oversize",
    precio: PRECIO_UNITARIO,
    descripcion: "Corte boxy fit en algodón pesado 260g con estampa minimalista en pecho.",
    talles: ["S", "M", "L", "XL"],
    imagen: ""
  },
  {
    id: 2,
    nombre: "Remera Essential Carbon",
    categoria: "clasica",
    precio: PRECIO_UNITARIO,
    descripcion: "Calce regular clásico, cuello rib reforzado y textura suave al tacto.",
    talles: ["S", "M", "L", "XL"],
    imagen: ""
  },
  {
    id: 3,
    nombre: "Drop 01 // Cyber Matrix",
    categoria: "edicion-limitada",
    precio: PRECIO_UNITARIO,
    descripcion: "Edición numerada con gráfica trasera en tinta serigráfica reactiva.",
    talles: ["M", "L", "XL"],
    imagen: ""
  },
  {
    id: 4,
    nombre: "Remera Heavyweight Void",
    categoria: "oversize",
    precio: PRECIO_UNITARIO,
    descripcion: "Hombros caídos y lavado enzimático oscuro para un look gastado sutil.",
    talles: ["S", "M", "L"],
    imagen: ""
  },
  {
    id: 5,
    nombre: "Remera Minimal Logo",
    categoria: "clasica",
    precio: PRECIO_UNITARIO,
    descripcion: "Detalle bordado en tono verde esmeralda sobre negro profundo.",
    talles: ["S", "M", "L", "XL"],
    imagen: ""
  },
  {
    id: 6,
    nombre: "Drop 02 // Nocturnal Spec",
    categoria: "edicion-limitada",
    precio: PRECIO_UNITARIO,
    descripcion: "Etiqueta tejida personalizada en ruedo y costura doble reforzada.",
    talles: ["M", "L"],
    imagen: ""
  }
];

let carrito = [];
let tallesSeleccionados = {};

const svgRemera = `
<svg class="placeholder-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>
</svg>`;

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

    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-img">
        ${PROMO_ACTIVA ? `<span class="promo-badge">2 x $20.000</span>` : ""}
        ${prod.imagen ? `<img src="${prod.imagen}" alt="${prod.nombre}">` : svgRemera}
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
      window.open(`https://wa.me/5491100000000?text=${mensaje}`, "_blank");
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
