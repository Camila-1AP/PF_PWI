
$(function() {
    

    function actualizarQR(ipManual = null) {
        const qrImg = $('#qr-code'); 
        const ipSession = sessionStorage.getItem('user_ip');
        const ipFinal = ipManual || ipSession;

        const esMovil = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

        if (!ipFinal && !esMovil) {
            mostrarModalConfig();
        }

        if (qrImg.length) { 
            const puerto = "5500";
            let urlFinal;
            
            if (esMovil) {
                urlFinal = window.location.href;
            } else {
                const ipParaURL = ipFinal || "127.0.0.1";
                urlFinal = `http://${ipParaURL}:${puerto}/index.html`;
            }
   
            qrImg.attr('src', `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(urlFinal)}&color=000000&bgcolor=e2d1b5`);
        }
    }

    function mostrarModalConfig() {
        const modalElement = $('#modalConfigIP')[0]; 
        if (!modalElement) return;

        try {
            const modalIP = new bootstrap.Modal(modalElement);
            modalIP.show();
        } catch (error) {
            setTimeout(mostrarModalConfig, 500);
        }
    }
    window.guardarConfigIP = function() {
        const input = $('#inputIP');
        const nuevaIP = input.val().trim();

        if (nuevaIP) {
            sessionStorage.setItem('user_ip', nuevaIP);
            const modalElement = $('#modalConfigIP');
            const modalInstance = bootstrap.Modal.getInstance(modalElement[0]);
            if (modalInstance) modalInstance.hide();
            actualizarQR(nuevaIP);
        } else {
            input.addClass('is-invalid');
        }
    };

    const mapaIframe = $('iframe[loading="lazy"]');
    mapaIframe.on('mouseenter', function() {
        $(this).css('filter', 'invert(0%) hue-rotate(0deg) brightness(100%) contrast(100%)');
    }).on('mouseleave', function() {
        $(this).css('filter', 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)');
    });

    $(window).on('scroll', function() {
        const nav = $('.modern-nav');
        if ($(window).scrollTop() > 50) {
            nav.addClass('nav-scrolled');
        } else {
            nav.removeClass('nav-scrolled');
        }
    });
    $('#formReserva').on('submit', function(e) {
        e.preventDefault();
        
        const nombre = $('#resNombre').val();
        const fecha = $('#resFecha').val();
        const personas = $('#resPersonas').val();
        const notas = $('#resNotas').val() || "Ninguna";

        const LIMITE = 5;
        let reservas = JSON.parse(localStorage.getItem('reservas_ut')) || [];
        const ocupacionHoy = reservas.filter(r => r.fecha === fecha).length;

        const modalBody = $('#modalBodyContent');
        const modalBootstrap = new bootstrap.Modal(document.getElementById('modalReserva'));

        if (ocupacionHoy >= LIMITE) {
            modalBody.html(`
                <div class="text-center">
                    <i class="bi bi-x-circle display-4 text-danger mb-3"></i>
                    <p class="fs-5 text-white">Cupo agotado para el <b>${fecha}</b>.</p>
                </div>`);
        } else {
            reservas.push({nombre, fecha, personas, notas, id: Date.now()});
            localStorage.setItem('reservas_ut', JSON.stringify(reservas));

            modalBody.html(`
                <div class="text-center text-white">
                    <i class="bi bi-check2-circle display-4 text-success mb-3"></i>
                    <h4 class="mb-3" style="color: #e2d1b5;">¡Reserva Confirmada!</h4>
                    <div class="text-start bg-dark bg-opacity-50 p-3 rounded-3 border border-secondary mb-3">
                        <p class="mb-1 small opacity-50">CLIENTE: ${nombre}</p>
                        <p class="mb-1">FECHA: ${fecha}</p>
                        <p class="mb-0">PERSONAS: ${personas}</p>
                    </div>
                </div>`);
            this.reset();
        }
        modalBootstrap.show();
    });

    actualizarQR();
});