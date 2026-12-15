const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const slides = [...document.querySelectorAll('.hero-slide')];
const dots = [...document.querySelectorAll('.slider-dot')];
const slideCurrent = document.querySelector('#slide-current');
const hero = document.querySelector('.hero');
const bookingForm = document.querySelector('#booking-form');
const formMessage = document.querySelector('#form-message');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const apiUrl = 'http://127.0.0.1:8001';
const walkerField = bookingForm.querySelector('[name="walkerId"]');
const submitButton = bookingForm.querySelector('[type="submit"]');

let activeSlide = 0;
let sliderTimer;
let touchStartX = 0;

async function readApiResponse(response) {
  const content = await response.text();
  if (!content) return {};
  try {
    return JSON.parse(content);
  } catch {
    if (/<\/?html|<!doctype/i.test(content)) {
      return { detail: `La dirección ${response.url} respondió una página web, no la API de Paseando. La API debe estar abierta en ${apiUrl}.` };
    }
    return { detail: content };
  }
}

function setHeaderState() {
  header.classList.toggle('is-scrolled', window.scrollY > 30);
}

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menú');
  navLinks.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}

function showSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    const selected = slideIndex === activeSlide;
    slide.classList.toggle('is-active', selected);
    slide.setAttribute('aria-hidden', String(!selected));
  });
  dots.forEach((dot, dotIndex) => {
    const selected = dotIndex === activeSlide;
    dot.classList.toggle('is-active', selected);
    if (selected) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
  slideCurrent.textContent = String(activeSlide + 1).padStart(2, '0');
}

function startSlider() {
  window.clearInterval(sliderTimer);
  if (!reduceMotion.matches) {
    sliderTimer = window.setInterval(() => showSlide(activeSlide + 1), 6500);
  }
}

async function loadWalkers() {
  walkerField.innerHTML = '<option value="" disabled selected>Buscando paseadores...</option>';
  submitButton.disabled = true;
  try {
    const response = await fetch(`${apiUrl}/paseadores`);
    const walkers = await readApiResponse(response);
    if (!response.ok) throw new Error(walkers.detail || 'No se pudieron cargar los paseadores.');
    if (!walkers.length) {
      walkerField.innerHTML = '<option value="" disabled selected>No hay paseadores disponibles</option>';
      formMessage.innerHTML = 'Primero registra un paseador desde el <a href="/">panel de gestión</a>.';
      return;
    }
    walkerField.innerHTML = '<option value="" disabled selected>Elige un paseador</option>' + walkers.map((walker) =>
      `<option value="${walker.id}">${walker.nombre} · ${walker.zona}</option>`).join('');
    formMessage.textContent = '';
    submitButton.disabled = false;
  } catch (error) {
    walkerField.innerHTML = '<option value="" disabled selected>No se pudo conectar con la API</option>';
    formMessage.textContent = error.message || 'Inicia la API para cargar paseadores y guardar reservas.';
  }
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, options);
  const result = await readApiResponse(response);
  if (!response.ok) throw new Error(result.detail || 'No se pudo completar la operación.');
  return result;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function renderManagementLists(walkers, pets, appointments) {
  document.querySelector('#listaPaseadoresApi').innerHTML = walkers.map((walker) => `
    <article class="management-record"><div><strong>${escapeHtml(walker.nombre)}</strong><span>${escapeHtml(walker.zona)} · ${escapeHtml(walker.telefono)} · $${escapeHtml(walker.precio)}</span></div>
      <button class="delete-button" type="button" data-delete="paseadores" data-id="${walker.id}" aria-label="Eliminar paseador ${escapeHtml(walker.nombre)}">Eliminar</button></article>`).join('') || '<p class="empty-records">Aún no hay paseadores registrados.</p>';

  document.querySelector('#listaMascotasApi').innerHTML = pets.map((pet) => `
    <article class="management-record"><div><strong>${escapeHtml(pet.nombre)}</strong><span>${escapeHtml(pet.raza)} · ${escapeHtml(pet.edad)} años · ${escapeHtml(pet.dueno)}</span></div>
      <button class="delete-button" type="button" data-delete="mascota" data-id="${pet.id}" aria-label="Eliminar mascota ${escapeHtml(pet.nombre)}">Eliminar</button></article>`).join('') || '<p class="empty-records">Aún no hay mascotas registradas.</p>';

  document.querySelector('#listaCitasApi').innerHTML = appointments.map((appointment) => `
    <article class="management-record"><div><strong>${escapeHtml(appointment.mascota)} con ${escapeHtml(appointment.paseador)}</strong><span>${escapeHtml(appointment.fecha.replace('T', ' · '))} · ${escapeHtml(appointment.estado)}</span></div>
      <button class="delete-button" type="button" data-delete="citas" data-id="${appointment.id}" aria-label="Eliminar cita de ${escapeHtml(appointment.mascota)}">Eliminar</button></article>`).join('') || '<p class="empty-records">Aún no hay citas registradas.</p>';

  const petSelect = document.querySelector('#citaMascotaApi');
  const walkerSelect = document.querySelector('#citaPaseadorApi');
  petSelect.innerHTML = '<option value="">Selecciona una mascota</option>' + pets.map((pet) =>
    `<option value="${pet.id}">${escapeHtml(pet.nombre)} · ${escapeHtml(pet.dueno)}</option>`).join('');
  walkerSelect.innerHTML = '<option value="">Selecciona un paseador</option>' + walkers.map((walker) =>
    `<option value="${walker.id}">${escapeHtml(walker.nombre)} · ${escapeHtml(walker.zona)}</option>`).join('');
  document.querySelector('#formCitaApi button[type="submit"]').disabled = !pets.length || !walkers.length;
}

async function loadManagement() {
  const statusElements = ['estadoPaseadoresApi', 'estadoMascotasApi', 'estadoCitasApi'];
  try {
    const [walkers, pets, appointments] = await Promise.all([
      apiRequest('/paseadores'), apiRequest('/mascota'), apiRequest('/citas')
    ]);
    renderManagementLists(walkers, pets, appointments);
    statusElements.forEach((id) => { document.getElementById(id).textContent = ''; });
  } catch (error) {
    statusElements.forEach((id) => { document.getElementById(id).textContent = error.message; });
  }
}

async function saveManagementForm(event, endpoint, statusId, toPayload) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.getElementById(statusId);
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  status.textContent = 'Guardando...';
  try {
    await apiRequest(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toPayload(new FormData(form)))
    });
    form.reset();
    await loadManagement();
    status.textContent = 'Registro guardado.';
    await loadWalkers();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
    if (endpoint === '/citas') button.disabled = document.querySelector('#citaMascotaApi').options.length <= 1 || document.querySelector('#citaPaseadorApi').options.length <= 1;
  }
}

async function deleteManagementRecord(type, id, button) {
  const statusByType = { paseadores: 'estadoPaseadoresApi', mascota: 'estadoMascotasApi', citas: 'estadoCitasApi' };
  const status = document.getElementById(statusByType[type]);
  button.disabled = true;
  try {
    await apiRequest(`/${type}/${id}`, { method: 'DELETE' });
    await loadManagement();
    status.textContent = 'Registro eliminado.';
    await loadWalkers();
  } catch (error) {
    status.textContent = error.message;
    button.disabled = false;
  }
}

async function sendBooking(event) {
  event.preventDefault();
  const formData = new FormData(bookingForm);
  const values = Object.fromEntries(formData.entries());
  submitButton.disabled = true;
  formMessage.textContent = 'Guardando la solicitud...';
  try {
    const response = await fetch(`${apiUrl}/reservas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...values,
        age: Number(values.age),
        walkerId: Number(values.walkerId),
        comments: values.comments || ''
      })
    });
    const result = await readApiResponse(response);
    if (!response.ok) throw new Error(result.detail || 'No se pudo guardar la reserva.');
    bookingForm.reset();
    await loadWalkers();
    await loadManagement();
    formMessage.textContent = `Reserva guardada. Código de cita: ${result.cita_id}.`;
  } catch (error) {
    formMessage.textContent = error.message || 'No se pudo conectar con la API.';
    submitButton.disabled = false;
  }
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
  navLinks.classList.toggle('is-open', !isOpen);
  document.body.classList.toggle('menu-open', !isOpen);
});

navLinks.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

document.querySelectorAll('.slider-arrow').forEach((button) => {
  button.addEventListener('click', () => {
    showSlide(activeSlide + (button.dataset.direction === 'next' ? 1 : -1));
    startSlider();
  });
});

dots.forEach((dot, index) => {
  dot.addEventListener('click', () => {
    showSlide(index);
    startSlider();
  });
});

hero.addEventListener('pointerdown', (event) => {
  touchStartX = event.clientX;
});

hero.addEventListener('pointerup', (event) => {
  const distance = event.clientX - touchStartX;
  if (Math.abs(distance) < 55) return;
  showSlide(activeSlide + (distance < 0 ? 1 : -1));
  startSlider();
});

hero.addEventListener('mouseenter', () => window.clearInterval(sliderTimer));
hero.addEventListener('mouseleave', startSlider);
hero.addEventListener('focusin', () => window.clearInterval(sliderTimer));
hero.addEventListener('focusout', startSlider);

document.querySelectorAll('.faq-item').forEach((item) => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    document.querySelectorAll('.faq-item').forEach((otherItem) => {
      if (otherItem !== item) otherItem.open = false;
    });
  });
});

document.querySelectorAll('.tilt-card').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const rotateX = (0.5 - y) * 5;
    const rotateY = (x - 0.5) * 6;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
  });
  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
  });
});

document.querySelector('#formPaseadorApi').addEventListener('submit', (event) => {
  saveManagementForm(event, '/paseadores', 'estadoPaseadoresApi', (form) => ({
    nombre: form.get('nombre'), telefono: form.get('telefono'), zona: form.get('zona'), precio: Number(form.get('precio'))
  }));
});

document.querySelector('#formMascotaApi').addEventListener('submit', (event) => {
  saveManagementForm(event, '/mascota', 'estadoMascotasApi', (form) => ({
    nombre: form.get('nombre'), raza: form.get('raza'), edad: Number(form.get('edad')), dueno: form.get('dueno')
  }));
});

document.querySelector('#formCitaApi').addEventListener('submit', (event) => {
  saveManagementForm(event, '/citas', 'estadoCitasApi', (form) => ({
    mascota_id: Number(form.get('mascota_id')),
    paseador_id: Number(form.get('paseador_id')),
    fecha: form.get('fecha')
  }));
});

document.querySelector('#gestionar').addEventListener('click', (event) => {
  const button = event.target.closest('[data-delete]');
  if (button) deleteManagementRecord(button.dataset.delete, button.dataset.id, button);
});

bookingForm.addEventListener('submit', sendBooking);

const dateField = bookingForm.querySelector('[name="date"]');
const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
dateField.min = today.toISOString().slice(0, 10);
document.querySelector('#current-year').textContent = new Date().getFullYear();
window.addEventListener('scroll', setHeaderState, { passive: true });
reduceMotion.addEventListener?.('change', startSlider);

setHeaderState();
showSlide(0);
startSlider();
loadWalkers();
loadManagement();
