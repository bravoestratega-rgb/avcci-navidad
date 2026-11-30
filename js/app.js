// ==========================================================================
// CONFIGURACIÓN DE WHATSAPP AVCCI
// ==========================================================================
const TELEFONO_WHATSAPP = '59170000000'; // <-- REEMPLAZA CON EL NÚMERO REAL DE AVCCI

// Convierte cualquier link normal de Google Drive en una URL directa de imagen
function convertirLinkDriveAImagen(urlDrive) {
    if (!urlDrive) return '';
    // Extrae el ID entre /d/ y /view o id=...
    const match = urlDrive.match(/\/d\/([a-zA-Z0-9_-]+)/) || urlDrive.match(/id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        // Endpoint de thumbnail de alta resolución de Google Drive (evita bloqueos CORS)
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1200`;
    }
    return urlDrive;
}

// Genera el enlace de WhatsApp con el ID y Nombre del niño
function crearEnlaceWhatsApp(idCarta, nombre) {
    const mensaje = `¡Hola AVCCI! 🎄 Quiero ser Papá Noel por un día de la carta *#${idCarta}* de *${nombre}*. ¿Me indican cómo coordinar el regalo?`;
    return `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
}

// Referencias del DOM
const gridCartas = document.getElementById('grid-cartas');
const loader = document.getElementById('loader');
const modal = document.getElementById('modal-carta');
const btnCerrarModal = document.getElementById('cerrar-modal');
const modalImg = document.getElementById('modal-img');
const modalBadge = document.getElementById('modal-badge');
const modalTitulo = document.getElementById('modal-titulo');
const modalTexto = document.getElementById('modal-texto');
const modalWhatsapp = document.getElementById('modal-whatsapp');

// Cargar cartas desde nuestro backend (/api/cartas)
async function cargarCartas() {
    try {
        const respuesta = await fetch('/api/cartas');
        if (!respuesta.ok) throw new Error('Error al obtener datos');
        
        const cartas = await respuesta.json();
        loader.style.display = 'none';

        if (cartas.length === 0) {
            gridCartas.innerHTML = '<p style="text-align:center; grid-column: 1/-1;">¡Gracias! Todas las cartas disponibles ya tienen padrino. ❤️🎄</p>';
            return;
        }

        renderizarCartas(cartas);
    } catch (error) {
        console.error(error);
        loader.textContent = 'Hubo un problema al cargar las cartas. Por favor recarga la página.';
    }
}

// Dibuja cada tarjeta en el HTML
function renderizarCartas(cartas) {
    gridCartas.innerHTML = '';

    cartas.forEach(carta => {
        const imgUrl = convertirLinkDriveAImagen(carta.enlaceDrive);
        const wspUrl = crearEnlaceWhatsApp(carta.id, carta.nombre);
        const edadTexto = carta.edad ? ` (${carta.edad} años)` : '';

        const card = document.createElement('article');
        card.className = 'carta-card';

        card.innerHTML = `
            <div class="carta-img-container" data-accion="abrir-modal">
                <img src="${imgUrl}" alt="Carta de ${carta.nombre}" loading="lazy">
                <span class="zoom-badge">🔍 Agrandar</span>
            </div>
            <div class="carta-body">
                <div class="carta-meta">
                    <h3 class="carta-nombre">${carta.nombre}${edadTexto}</h3>
                    <span class="badge-id">ID #${carta.id}</span>
                </div>
                <div class="carta-actions">
                    <a href="${wspUrl}" target="_blank" rel="noopener" class="btn-donar">
                        🎁 Quiero ser Papa Noél de esta carta
                    </a>
                    <button type="button" class="btn-transcripcion" data-accion="abrir-modal">
                        📄 Leer carta
                    </button>
                </div>
            </div>
        `;

        // Al hacer clic en la imagen o en "Leer carta", abrimos el modal
        const triggers = card.querySelectorAll('[data-accion="abrir-modal"]');
        triggers.forEach(el => {
            el.addEventListener('click', () => abrirModal(carta, imgUrl, wspUrl, edadTexto));
        });

        gridCartas.appendChild(card);
    });
}

// Funciones del Modal
function abrirModal(carta, imgUrl, wspUrl, edadTexto) {
    modalImg.src = imgUrl;
    modalImg.classList.remove('zoomed');
    modalBadge.textContent = `Carta ID #${carta.id}`;
    modalTitulo.textContent = `${carta.nombre}${edadTexto}`;
    modalTexto.textContent = carta.transcripcion;
    modalWhatsapp.href = wspUrl;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Evita scroll de fondo
}

function cerrarModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

// Eventos para cerrar modal y hacer zoom en la imagen
btnCerrarModal.addEventListener('click', cerrarModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) cerrarModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) cerrarModal();
});
modalImg.addEventListener('click', () => {
    modalImg.classList.toggle('zoomed');
});

// Iniciar
cargarCartas();