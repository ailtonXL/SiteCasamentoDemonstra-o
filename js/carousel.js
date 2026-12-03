(function() {
    const carousels = document.querySelectorAll('.image-carousel');
    const cleanupHandlers = [];

    carousels.forEach(function(carousel) {
        const wrapper = carousel.closest('.carousel-wrapper');
        const items = Array.from(carousel.querySelectorAll('.carousel-item'));
        const previousButton = wrapper && wrapper.querySelector('.prev-btn');
        const nextButton = wrapper && wrapper.querySelector('.next-btn');
        if (!wrapper || !items.length || !previousButton || !nextButton) return;

        const firstClone = items[0].cloneNode(true);
        const lastClone = items[items.length - 1].cloneNode(true);
        firstClone.setAttribute('aria-hidden', 'true');
        lastClone.setAttribute('aria-hidden', 'true');
        carousel.appendChild(firstClone);
        carousel.insertBefore(lastClone, items[0]);

        let currentIndex = 1;
        let isAnimating = false;
        let autoSlide;

        function updateCarousel(animate) {
            if (!animate) {
                // Um ajuste sem animação (por exemplo, ao redimensionar no meio de
                // uma transição) cancela o transitionend; sem isto o carrossel trava.
                if (currentIndex === 0) currentIndex = items.length;
                else if (currentIndex === items.length + 1) currentIndex = 1;
                isAnimating = false;
                carousel.style.transition = 'none';
            }
            carousel.style.transform = `translateX(${-currentIndex * wrapper.clientWidth}px)`;
            if (!animate) {
                carousel.offsetHeight;
                carousel.style.removeProperty('transition');
            }
        }

        function advanceCarousel(direction) {
            if (isAnimating) return;
            isAnimating = true;
            currentIndex += direction;
            updateCarousel(true);
        }

        function startAutoSlide() {
            clearInterval(autoSlide);
            autoSlide = setInterval(function() { advanceCarousel(1); }, 5000);
        }

        carousel.addEventListener('transitionend', function(event) {
            if (event.target !== carousel || event.propertyName !== 'transform') return;
            if (currentIndex === 0) {
                currentIndex = items.length;
                updateCarousel(false);
            } else if (currentIndex === items.length + 1) {
                currentIndex = 1;
                updateCarousel(false);
            }
            isAnimating = false;
        });

        updateCarousel(false);
        previousButton.addEventListener('click', function() { advanceCarousel(-1); });
        nextButton.addEventListener('click', function() { advanceCarousel(1); });
        startAutoSlide();
        wrapper.addEventListener('mouseenter', function() { clearInterval(autoSlide); });
        wrapper.addEventListener('mouseleave', startAutoSlide);

        // Arrastar para o lado no celular troca a foto; arrasto vertical continua rolando a página.
        let touchStartX = null;
        let touchStartY = 0;
        wrapper.addEventListener('touchstart', function(event) {
            if (event.touches.length !== 1) { touchStartX = null; return; }
            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;
            clearInterval(autoSlide);
        }, { passive: true });
        wrapper.addEventListener('touchend', function(event) {
            if (touchStartX === null) return;
            const deltaX = event.changedTouches[0].clientX - touchStartX;
            const deltaY = event.changedTouches[0].clientY - touchStartY;
            touchStartX = null;
            if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
                advanceCarousel(deltaX < 0 ? 1 : -1);
            }
            startAutoSlide();
        }, { passive: true });
        wrapper.addEventListener('touchcancel', function() {
            touchStartX = null;
            startAutoSlide();
        }, { passive: true });

        const resizeHandler = function() { updateCarousel(false); };
        window.addEventListener('resize', resizeHandler);
        const resizeObserver = new ResizeObserver(resizeHandler);
        resizeObserver.observe(wrapper);
        cleanupHandlers.push(function() {
            clearInterval(autoSlide);
            window.removeEventListener('resize', resizeHandler);
            resizeObserver.disconnect();
        });
    });

    function cleanup() {
        cleanupHandlers.forEach(function(cleanupHandler) { cleanupHandler(); });
    }

    window.addEventListener('pagehide', cleanup, { once: true });
    window.addEventListener('site:before-page-change', cleanup, { once: true });
})();
