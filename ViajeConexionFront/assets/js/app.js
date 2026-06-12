// Viaje Conexión 

let carrito = [];
let compras = [];
let usuarioActual = null;

// obtener elemento
function $(id) {
  return document.getElementById(id);
}

// actualizar navbar
function updateUI() {
  const welcomeUserText = $('welcomeUserText');
  const btnLoginNavbar = $('btnLoginNavbar');
  const btnLogoutNavbar = $('btnLogoutNavbar');
  const adminNavItem = $('adminNavItem');

  if (usuarioActual) {
    welcomeUserText.textContent = `Bienvenida, ${usuarioActual.nombre}`;
    welcomeUserText.classList.remove('d-none');
    btnLoginNavbar.classList.add('d-none');
    btnLogoutNavbar.classList.remove('d-none');

    if (usuarioActual.esAdmin) adminNavItem?.classList.remove('d-none');
  } else {
    welcomeUserText?.classList.add('d-none');
    btnLoginNavbar?.classList.remove('d-none');
    btnLogoutNavbar?.classList.add('d-none');
    adminNavItem?.classList.add('d-none');
  }
}

// cargar datos guardados
(function initFromStorage() {
  try {
    carrito = JSON.parse(localStorage.getItem('vc_carrito') || '[]');
    compras = JSON.parse(localStorage.getItem('vc_compras') || '[]');
    usuarioActual = JSON.parse(localStorage.getItem('vc_usuario') || 'null');

    updateUI(); // refrescar navbar

    renderCarrito();
    renderCompras();
  } catch (e) {
    console.error('Error leyendo LocalStorage', e);
  }
})();

// login
const loginForm = $('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', e => {
    e.preventDefault();

    const nombre = $('loginNombre').value.trim();
    const correo = $('loginCorreo').value.trim();
    const password = $('loginPassword').value;

    if (!nombre || !correo || !password) {
      return mostrarModal('Datos incompletos', 'Completa todos los campos para iniciar sesión.');
    }

    usuarioActual = {
      nombre,
      correo,
      esAdmin: correo.toLowerCase().includes('admin')
    };

    localStorage.setItem('vc_usuario', JSON.stringify(usuarioActual));

    updateUI();

    const loginModalEl = $('loginModal');
    const loginModal =
      bootstrap.Modal.getInstance(loginModalEl) || new bootstrap.Modal(loginModalEl);
    loginModal.hide();

    mostrarModal('Sesión iniciada', `Hola <strong>${usuarioActual.nombre}</strong>`);
  });
}

// cerrar sesión
const btnLogoutNavbar = $('btnLogoutNavbar');
if (btnLogoutNavbar) {
  btnLogoutNavbar.addEventListener('click', () => {
    localStorage.removeItem('vc_usuario');
    usuarioActual = null;
    updateUI(); 
    mostrarModal('Sesión cerrada', 'Tu sesión se cerró correctamente.');
  });
}

function prueba(){
  console.log('hola')
  const id = btn.dataset.id;
  const nombre = btn.dataset.nombre;
  const precio = parseFloat(btn.dataset.precio || '0');

  const existente = carrito.find(i => i.id === id);
  if (existente) existente.cantidad += 1;
  else carrito.push({ id, nombre, precio, cantidad: 1 });

  guardarCarrito();
  renderCarrito();

  mostrarModal('Paquete agregado', `Se agregó <strong>${nombre}</strong> al carrito.`);

  const autoGo = btn.dataset.gocarrito === 'true';
  if (autoGo) window.location.href = 'carrito.html';
}

// agregar al carrito
document.querySelectorAll('.btn-add-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.id;
    const nombre = btn.dataset.nombre;
    const precio = parseFloat(btn.dataset.precio || '0');

    const existente = carrito.find(i => i.id === id);
    if (existente) existente.cantidad += 1;
    else carrito.push({ id, nombre, precio, cantidad: 1 });

    guardarCarrito();
    renderCarrito();

    mostrarModal('Paquete agregado', `Se agregó <strong>${nombre}</strong>`);

    if (btn.dataset.gocarrito === 'true') {
      window.location.href = 'carrito.html';
    }
  });
});

// carrito
const carritoBody = $('carritoBody');
const carritoTotal = $('carritoTotal');
const btnVaciarCarrito = $('btnVaciarCarrito');
const btnConfirmarCompra = $('btnConfirmarCompra');

function renderCarrito() {
  const carritoBody = $('carritoBody');
  const carritoTotal = $('carritoTotal');

  if (!carritoBody || !carritoTotal) return;

  carritoBody.innerHTML = '';

  if (carrito.length === 0) {
    carritoBody.innerHTML = `
      <tr><td colspan="5" class="text-center text-muted">Aún no agregas paquetes.</td></tr>`;
    carritoTotal.textContent = 'S/ 0.00';
    return;
  }

  let total = 0;

  carrito.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.nombre}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-outline-secondary btn-restar" data-id="${item.id}">-</button>
        <span class="mx-2">${item.cantidad}</span>
        <button class="btn btn-sm btn-outline-secondary btn-sumar" data-id="${item.id}">+</button>
      </td>
      <td class="text-end">${item.precio.toFixed(2)}</td>
      <td class="text-end">${subtotal.toFixed(2)}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-link text-danger btn-eliminar" data-id="${item.id}">Quitar</button>
      </td>
    `;
    carritoBody.appendChild(row);
  });

  carritoTotal.textContent = 'S/ ' + total.toFixed(2);
  activarBotonesCarrito();
}

// botones del carrito
function activarBotonesCarrito() {
  document.querySelectorAll('.btn-sumar').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = carrito.find(i => i.id === btn.dataset.id);
      if (item) item.cantidad++;
      guardarCarrito();
      renderCarrito();
    });
  });

  document.querySelectorAll('.btn-restar').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = carrito.find(i => i.id === btn.dataset.id);
      if (!item) return;
      if (item.cantidad > 1) item.cantidad--;
      else carrito = carrito.filter(i => i.id !== btn.dataset.id);
      guardarCarrito();
      renderCarrito();
    });
  });

  document.querySelectorAll('.btn-eliminar').forEach(btn => {
    btn.addEventListener('click', () => {
      carrito = carrito.filter(i => i.id !== btn.dataset.id);
      guardarCarrito();
      renderCarrito();
    });
  });
}

if (btnVaciarCarrito) {
  btnVaciarCarrito.addEventListener('click', () => {
    if (carrito.length === 0) return mostrarModal('Carrito vacío', 'No hay nada para eliminar.');

    carrito = [];
    guardarCarrito();
    renderCarrito();
    mostrarModal('Carrito vaciado', 'Se eliminaron todos los paquetes.');
  });
}

if (btnConfirmarCompra) {
  btnConfirmarCompra.addEventListener('click', () => {
    if (carrito.length === 0) return mostrarModal('Carrito vacío', 'Agrega un paquete.');

    if (!usuarioActual) {
      return mostrarModal('Inicia sesión', 'Debes iniciar sesión para confirmar.');
    }

    const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    const detalle = carrito.map(item => `${item.cantidad} x ${item.nombre}`).join(', ');

    const compra = {
      id: compras.length + 1,
      cliente: usuarioActual.nombre,
      detalle,
      total,
      fecha: new Date().toLocaleString('es-PE')
    };

    compras.push(compra);
    localStorage.setItem('vc_compras', JSON.stringify(compras));

    carrito = [];
    guardarCarrito();
    renderCarrito();
    renderCompras();

    mostrarModal('Reserva confirmada', `Total: <strong>S/ ${compra.total.toFixed(2)}</strong>`);
  });
}

function guardarCarrito() {
  localStorage.setItem('vc_carrito', JSON.stringify(carrito));
}

// panel admin
const adminBody = $('adminBody');

function renderCompras() {
  const adminBody = $('adminBody');
  if (!adminBody) return;

  adminBody.innerHTML = '';

  if (compras.length === 0) {
    adminBody.innerHTML = `
      <tr><td colspan="5" class="text-center text-muted">Aún no hay reservas.</td></tr>`;
    return;
  }

  compras.forEach(c => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${c.id}</td>
      <td>${c.cliente}</td>
      <td>${c.detalle}</td>
      <td class="text-end">${c.total.toFixed(2)}</td>
      <td>${c.fecha}</td>
    `;
    adminBody.appendChild(row);
  });
}

// modal simple
const feedbackModalElement = $('feedbackModal');
let feedbackModal = feedbackModalElement
  ? new bootstrap.Modal(feedbackModalElement)
  : null;

function mostrarModal(titulo, mensajeHtml) {
  const titleEl = $('feedbackModalTitle');
  const bodyEl = $('feedbackModalBody');

  if (!feedbackModal) {
    alert(titulo);
    return;
  }

  titleEl.innerHTML = titulo;
  bodyEl.innerHTML = mensajeHtml;
  feedbackModal.show();
}

// filtros landing
const destinosButtons = document.querySelectorAll('[data-region]');
const destinosCards = document.querySelectorAll('.destino-card');
const buscadorDestino = $('buscadorDestino');
const filtroTipo = $('filtroTipo');
const btnBuscar = $('btnBuscar');

if (btnBuscar && destinosCards.length > 0) {
  btnBuscar.addEventListener('click', () => {
    const texto = (buscadorDestino?.value || '').toLowerCase();
    const tipo = filtroTipo?.value || '';

    destinosCards.forEach(card => {
      const nombre = (card.dataset.nombre || '').toLowerCase();
      const tipoCard = card.dataset.tipo || '';
      const matchNombre = !texto || nombre.includes(texto);
      const matchTipo = !tipo || tipoCard === tipo;

      if (matchNombre && matchTipo) card.classList.remove('d-none');
      else card.classList.add('d-none');
    });
  });

  destinosButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const region = btn.dataset.region;

      destinosButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      destinosCards.forEach(card => {
        const cardRegion = card.dataset.region;
        if (region === 'all' || cardRegion === region) card.classList.remove('d-none');
        else card.classList.add('d-none');
      });
    });
  });
}

// swiper
if (document.querySelector('.destinos-swiper') && window.Swiper) {
  new Swiper('.destinos-swiper', {
    slidesPerView: 1.05,
    spaceBetween: 16,
    centeredSlides: true,
    loop: true,
    effect: 'coverflow',
    coverflowEffect: {
      rotate: 0,
      stretch: 0,
      depth: 160,
      modifier: 1,
      slideShadows: false
    },
    autoplay: { delay: 4500, disableOnInteraction: false },
    navigation: {
      nextEl: '.destinos-swiper .swiper-button-next',
      prevEl: '.destinos-swiper .swiper-button-prev'
    },
    pagination: {
      el: '.destinos-swiper .swiper-pagination',
      clickable: true
    },
    breakpoints: {
      768: { slidesPerView: 2.1, spaceBetween: 20 },
      992: { slidesPerView: 3.1, spaceBetween: 24 }
    }
  });
}

// marcar link activo
(function marcarActivo() {
  const path = window.location.pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.indexOf(path) !== -1) link.classList.add('active');
  });
})();

 //modal login 

 // LOGIN SIMPLE (almacena estado en localStorage)

// detectar formulario
const loginForm = document.getElementById("loginForm");
const btnLoginNavbar = document.getElementById("btnLoginNavbar");
const btnLogoutNavbar = document.getElementById("btnLogoutNavbar");
const welcomeUserText = document.getElementById("welcomeUserText");
const adminNavItem = document.getElementById("adminNavItem");

// cuando se inicia sesión
if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const pass = document.getElementById("loginPassword").value;

    // ejemplo simple (puedes cambiarlo por BD)
    if (email === "admin@viaje.com" && pass === "123456") {
      localStorage.setItem("usuario", email);

      const modal = bootstrap.Modal.getInstance(document.getElementById("loginModal"));
      modal.hide();

      actualizarNavbar();

    } else {
      alert("Credenciales incorrectas");
    }
  });
}

// cerrar sesión
if (btnLogoutNavbar) {
  btnLogoutNavbar.addEventListener("click", () => {
    localStorage.removeItem("usuario");
    actualizarNavbar();
  });
}

// actualiza navbar si hay usuario logueado
function actualizarNavbar() {
  const user = localStorage.getItem("usuario");

  if (user) {
    btnLoginNavbar.classList.add("d-none");
    btnLogoutNavbar.classList.remove("d-none");
    welcomeUserText.classList.remove("d-none");
    welcomeUserText.textContent = "Hola, " + user;

    // Mostrar enlace admin SOLO al admin
    if (user === "admin@viaje.com") {
      adminNavItem.classList.remove("d-none");
    }

  } else {
    btnLoginNavbar.classList.remove("d-none");
    btnLogoutNavbar.classList.add("d-none");
    welcomeUserText.classList.add("d-none");
    adminNavItem.classList.add("d-none");
  }
}

actualizarNavbar();
