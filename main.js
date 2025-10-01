// Easter Egg: mostrar mensaje especial al dar 10 clics en "Aplicar Ahora"
let aplicarClicks = 0;
document.addEventListener('DOMContentLoaded', () => {
    // Restaurar funcionalidad: abrir modal al hacer clic en el checkbox
    window.mostrarModalTratamiento = function(e) {
        e.preventDefault();
        const modalTratamiento = document.getElementById('modal-tratamiento');
        if (modalTratamiento) {
            modalTratamiento.style.display = 'flex';
        }
        return false;
    };
    // Modal tratamiento de datos: abrir con el enlace, no con el checkbox
    const linkPolitica = document.getElementById('link-politica');
    const modalTratamiento = document.getElementById('modal-tratamiento');
    if (linkPolitica && modalTratamiento) {
        linkPolitica.addEventListener('click', function(e) {
            e.preventDefault();
            modalTratamiento.style.display = 'flex';
        });
    }
    // Botón aceptar del modal
    const btnAceptarModal = document.getElementById('btn-aceptar-modal');
    if (btnAceptarModal && modalTratamiento) {
        btnAceptarModal.onclick = function() {
            modalTratamiento.style.display = 'none';
            document.getElementById('autorizacion').checked = true;
        };
    }
    const btnAplicar = document.getElementById('btn-aplicar');
    const easteregg = document.getElementById('easteregg-message');
    if (btnAplicar && easteregg) {
        btnAplicar.addEventListener('click', function () {
            aplicarClicks++;
            if (aplicarClicks === 10) {
                easteregg.style.display = 'block';
                setTimeout(() => {
                    easteregg.style.display = 'none';
                    aplicarClicks = 0;
                }, 2000);
            }
        });
    }

    // (La lógica del modal se encuentra más abajo, solo dejar la nueva versión)
});
// Animación de aparición secuencial para beneficios
let beneficiosTimeouts = [];

function showBeneficiosPorFila() {
    const beneficioCards = Array.from(document.querySelectorAll('.beneficio-card'));
    const cols = 4; // igual que grid-cols-4
    beneficioCards.forEach(card => card.classList.remove('fade-in-beneficio'));
    beneficiosTimeouts.forEach(t => clearTimeout(t));
    beneficiosTimeouts = [];
    beneficioCards.forEach(card => card.style.opacity = '0');
    const filas = Math.ceil(beneficioCards.length / cols);
    for (let f = 0; f < filas; f++) {
        const timeout = setTimeout(() => {
            for (let c = 0; c < cols; c++) {
                const idx = f * cols + c;
                if (beneficioCards[idx]) {
                    beneficioCards[idx].classList.add('fade-in-beneficio');
                    beneficioCards[idx].style.opacity = '1';
                }
            }
        }, f * 400);
        beneficiosTimeouts.push(timeout);
    }
}

function hideBeneficios() {
    const beneficioCards = document.querySelectorAll('.beneficio-card');
    beneficioCards.forEach(card => {
        card.classList.remove('fade-in-beneficio');
        card.style.opacity = '0';
    });
    beneficiosTimeouts.forEach(t => clearTimeout(t));
    beneficiosTimeouts = [];
}

const beneficiosSection = document.getElementById('beneficios');
if (beneficiosSection) {
    const observerBeneficios = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                showBeneficiosPorFila();
            } else {
                hideBeneficios();
            }
        });
    }, { threshold: 0.3 });
    observerBeneficios.observe(beneficiosSection);
}

// Animación CSS para fade-in-beneficio
const style = document.createElement('style');
style.innerHTML = `
    .fade-in-beneficio {
        animation: fadeInUpBeneficio 0.7s cubic-bezier(.23,1.01,.32,1) forwards;
    }
    @keyframes fadeInUpBeneficio {
        0% { opacity: 0; transform: translateY(30px); }
        100% { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);


// Inicialización de Supabase usando la versión UMD incluida en index.html
const supabaseUrl = 'https://sfpgjkqczjfcekqopylw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmcGdqa3FjempmY2VrcW9weWx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzMjQxNzEsImV4cCI6MjA3NDkwMDE3MX0.d1Hh24ZXSv8Dnl-sOSBdDK8oVGXnwe3H2AP80m-BCEI';
const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

document.getElementById('application-form').addEventListener('submit', async function(event) {
        event.preventDefault();
        const form = event.target;
        const successMessage = document.getElementById('success-message');

        // Obtener datos del formulario
        const nombre = form.nombre.value.trim();
        const cedula = form.cedula.value.trim();
        const celular = form.celular.value.trim();
        const email = form.email.value.trim();
        const cargo = form.cargo.value;
        const cvInput = form.cv;
        const cvFile = cvInput.files[0];

        if (!cvFile) {
                alert('Por favor adjunta tu hoja de vida.');
                return;
        }

        // Crear nombre único para el archivo
        const ext = cvFile.name.split('.').pop();
        const filename = `${cedula}-${Date.now()}.${ext}`;

        try {
                // Subir archivo al bucket cvs
                const { data: uploadData, error: uploadError } = await supabase.storage.from('cvs').upload(filename, cvFile, {
                        cacheControl: '3600',
                        upsert: false
                });
                if (uploadError) throw uploadError;

                // Obtener URL pública
                const { data: publicUrlData } = supabase.storage.from('cvs').getPublicUrl(filename);
                const url_cv = publicUrlData.publicUrl;

                // Insertar registro en la tabla postulaciones
                const { error: insertError } = await supabase.from('postulaciones').insert([
                        {
                                nombre,
                                cedula,
                                celular,
                                email,
                                cargo,
                                url_cv
                        }
                ]);
                if (insertError) throw insertError;

                // Mostrar mensaje de éxito y ocultar formulario
                successMessage.classList.remove('hidden');
                form.classList.add('hidden');
        } catch (err) {
                console.error('Error al enviar la postulación:', err);
                alert('Hubo un error al enviar tu postulación. Intenta de nuevo o contacta soporte.');
        }
});

// Animación de aparición para secciones y cards
window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.section').forEach(el => {
        el.classList.add('fade-in');
    });
    document.querySelectorAll('.card').forEach(el => {
        el.classList.add('fade-in');
    });
});

// Animación de scroll para vacantes
const vacantes = document.querySelectorAll('.vacante-img');
if (vacantes.length > 0) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, { threshold: 0.2 });
    vacantes.forEach(img => observer.observe(img));
}

// Efecto de subrayado animado en títulos
const underlineTitles = document.querySelectorAll('.underline-anim');
underlineTitles.forEach(title => {
    title.addEventListener('mouseenter', () => {
        title.classList.add('hovered');
    });
    title.addEventListener('mouseleave', () => {
        title.classList.remove('hovered');
    });
});