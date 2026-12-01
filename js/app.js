// ==========================================================================
// CONFIGURACIÓN DE WHATSAPP AVCCI
// ==========================================================================
const TELEFONO_WHATSAPP = '+591 72145015'; // <-- PON AQUÍ EL NÚMERO REAL DE AVCCI

function convertirLinkDriveAImagen(urlDrive) {
    if (!urlDrive) return '';
    const match = urlDrive.match(/\/d\/([a-zA-Z0-9_-]+)/) || urlDrive.match(/id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1600`;
    }
    return urlDrive;
}

function crearEnlaceWhatsApp(idCarta, nombre) {
    const mensaje = `¡Hola AVCCI! 🎄 Quiero ser Papá Noel por un día y apadrinar la carta *#${idCarta}* de *${nombre}*. ¿Me indican cómo coordinar el regalo?`;
    return `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
}

// Referencias del DOM
const gridCartas = document.getElementById('grid-cartas');
const loader = document.getElementById('loader');

// Modal de Transcripción
const modal = document.getElementById('modal-carta');
const btnCerrarModal = document.getElementById('cerrar-modal');
const modalImg = document.getElementById('modal-img');
const modalBadge = document.getElementById('modal-badge');
const modalTitulo = document.getElementById('modal-titulo');
const modalListaRegalos = document.getElementById('modal-lista-regalos');
const modalTexto = document.getElementById('modal-texto');
const modalWhatsapp = document.getElementById('modal-whatsapp');

// Visor Directo de Imagen (Lightbox)
const lightbox = document.getElementById('lightbox-img');
const lightboxFoto = document.getElementById('lightbox-foto');
const btnCerrarLightbox = document.getElementById('cerrar-lightbox');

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

function renderizarCartas(cartas) {
    gridCartas.innerHTML = '';

    cartas.forEach(carta => {
        const imgUrl = convertirLinkDriveAImagen(carta.enlaceDrive);
        const wspUrl = crearEnlaceWhatsApp(carta.id, carta.nombre);
        const edadTexto = carta.edad ? ` (${carta.edad} años)` : '';

        const card = document.createElement('article');
        card.className = 'carta-card';

        card.innerHTML = `
            <div class="carta-img-container" data-accion="agrandar-imagen">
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
                        🎁 Quiero ser Papá Noel
                    </a>
                    <button type="button" class="btn-transcripcion" data-accion="leer-transcripcion">
                        📄 Leer carta transcrita
                    </button>
                </div>
            </div>
        `;

        // Acción 1: Clic en la imagen -> Abre directo en grande
        card.querySelector('[data-accion="agrandar-imagen"]').addEventListener('click', () => {
            abrirLightbox(imgUrl);
        });

        // Acción 2: Clic en "Leer carta" -> Abre la transcripción
        card.querySelector('[data-accion="leer-transcripcion"]').addEventListener('click', () => {
            abrirModal(carta, imgUrl, wspUrl, edadTexto);
        });

        gridCartas.appendChild(card);
    });
}

// Funciones del Visor Directo (Lightbox)
function abrirLightbox(imgUrl) {
    lightboxFoto.src = imgUrl;
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function cerrarLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

// Funciones del Modal de Transcripción
function abrirModal(carta, imgUrl, wspUrl, edadTexto) {
    modalImg.src = imgUrl;
    modalImg.classList.remove('zoomed');
    modalBadge.textContent = `Carta ID #${carta.id}`;
    modalTitulo.textContent = `${carta.nombre}${edadTexto}`;
    if (modalListaRegalos) {
    const lista = Array.isArray(carta.regalos)
        ? carta.regalos
        : (carta.regalos ? String(carta.regalos).split(',') : []);

    modalListaRegalos.innerHTML = lista.length > 0
        ? lista.map(regalo => `<li>🎁 ${String(regalo).trim()}</li>`).join('')
        : '<li>Revisa los deseos directamente en la imagen de la carta.</li>';
};
    modalTexto.textContent = carta.transcripcion;
    modalWhatsapp.href = wspUrl;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function cerrarModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

// Eventos de cierre
btnCerrarLightbox.addEventListener('click', cerrarLightbox);
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-scroll')) {
        cerrarLightbox();
    }
});

btnCerrarModal.addEventListener('click', cerrarModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) cerrarModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (lightbox.classList.contains('active')) cerrarLightbox();
        if (modal.classList.contains('active')) cerrarModal();
    }
});

modalImg.addEventListener('click', () => {
    modalImg.classList.toggle('zoomed');
});

cargarCartas();