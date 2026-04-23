document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // SLIDER DE ALTA VELOCIDAD
    // ==========================================
    const slider = document.getElementById('slider');
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    
    let currentSlide = 0;
    const slidesCount = slider ? slider.children.length : 0;

    function updateSlider() {
        if(slider) {
            slider.style.transform = `translateX(-${currentSlide * 100}%)`;
        }
    }

    if(prevBtn && nextBtn && slider) {
        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % slidesCount;
            updateSlider();
        });

        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + slidesCount) % slidesCount;
            updateSlider();
        });

        setInterval(() => {
            currentSlide = (currentSlide + 1) % slidesCount;
            updateSlider();
        }, 4000);
    }

    // ==========================================
    // MÓDULO SAU - LÓGICA BLINDADA Y PERFORMANCE
    // ==========================================
    const form = document.getElementById('sauForm');
    const submitBtn = document.getElementById('submitBtn');
    const formAlert = document.getElementById('formAlert');
    
    const inputs = {
        nombre: document.getElementById('nombre'),
        correo: document.getElementById('correo'),
        cedula: document.getElementById('cedula'),
        categoria: document.getElementById('categoria'),
        mensaje: document.getElementById('mensaje')
    };

    // Cards Logic
    const tramiteCards = document.querySelectorAll('.tramite-card');
    tramiteCards.forEach(card => {
        card.addEventListener('click', () => {
            // Remove selected class from all
            tramiteCards.forEach(c => c.classList.remove('selected'));
            // Add selected class to clicked
            card.classList.add('selected');
            // Set hidden input value
            inputs.categoria.value = card.dataset.value;
            // Validate form
            checkFormValidity();
        });
    });

    // Expresión regular para validar correos
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Función de validación en tiempo real
    function validateInput(inputElement) {
        const value = inputElement.value.trim();
        let isValid = false;

        if (value === '') {
            inputElement.classList.remove('is-valid', 'is-invalid');
            return false;
        }

        if (inputElement.type === 'email') {
            isValid = emailRegex.test(value);
            // Validación extra: Si deseas forzar un dominio específico, se puede descomentar la siguiente línea
            // isValid = emailRegex.test(value) && value.endsWith('@ufps.edu.co');
        } else {
            isValid = value.length > 2; // Validación genérica (más de 2 caracteres)
        }

        // Aplicar clases de estado visual (verde o rojo)
        if (isValid) {
            inputElement.classList.remove('is-invalid');
            inputElement.classList.add('is-valid');
        } else {
            inputElement.classList.remove('is-valid');
            inputElement.classList.add('is-invalid');
        }

        return isValid;
    }

    // Función general para comprobar si todo el formulario es válido
    function checkFormValidity() {
        const isNombreValid = validateInput(inputs.nombre);
        const isCorreoValid = validateInput(inputs.correo);
        const isCedulaValid = validateInput(inputs.cedula);
        const isMensajeValid = validateInput(inputs.mensaje);
        const isCategoriaValid = inputs.categoria.value !== '';

        const allValid = isNombreValid && isCorreoValid && isCedulaValid && isMensajeValid && isCategoriaValid;
        
        submitBtn.disabled = !allValid;
        
        if(allValid) {
            formAlert.textContent = '';
        }
    }

    Object.values(inputs).forEach(input => {
        if(input && input.type !== 'hidden') {
            input.addEventListener('input', checkFormValidity);
            input.addEventListener('change', checkFormValidity);
            input.addEventListener('blur', () => validateInput(input));
        }
    });

    // Handle Form Submit (Cero Errores n8n)
    if(form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // 1. Prevención de envíos duplicados (Disable button & show spinner)
            submitBtn.disabled = true;
            submitBtn.classList.add('loading');
            formAlert.textContent = '';
            
            // 2. Exact Payload para Google Sheets
            const payload = {
                nombre: inputs.nombre.value.trim(),
                correo: inputs.correo.value.trim(),
                cedula: inputs.cedula.value.trim(),
                categoria: inputs.categoria.value,
                mensaje: inputs.mensaje.value.trim()
            };

            try {
                // 3. Fetch call
                const webhookUrl = 'https://di3go04.app.n8n.cloud/webhook/solicitud-estudiante-ufps';
                
                const response = await fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                // 4. Success UI sin recargar la página
                showModal();
                form.reset();
                inputs.categoria.value = '';
                tramiteCards.forEach(c => c.classList.remove('selected'));

                // Limpiar estados visuales
                Object.values(inputs).forEach(input => {
                    if(input.type !== 'hidden') {
                        input.classList.remove('is-valid', 'is-invalid');
                    }
                });
                submitBtn.disabled = true;

            } catch (error) {
                // 5. Manejo de Errores UX
                console.error('Error de conexión:', error);
                formAlert.textContent = 'Error de conexión. Por favor, verifica tu internet e inténtalo de nuevo.';
                submitBtn.disabled = false; // Re-habilitar para que intente de nuevo
            } finally {
                // 6. Remover estado de loading
                submitBtn.classList.remove('loading');
            }
        });
    }

    // ==========================================
    // MODAL LOGIC
    // ==========================================
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModalBtn');

    function showModal() {
        if(successModal) {
            successModal.classList.add('active');
        }
    }

    if(closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            successModal.classList.remove('active');
        });
    }
});
