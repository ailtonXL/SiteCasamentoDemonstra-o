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
            if (!animate) carousel.style.transition = 'none';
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
