const MARKS_CARDS = {
    puc: {
        title: '12th PUC Marks Card',
        caption: 'Aurobindo PU College',
        src: 'marks-puc.jpg',
        alt: '12th PUC Marks Card'
    },
    sslc: {
        title: '10th SSLC Marks Card',
        caption: 'Aurobindo School',
        src: 'marks-sslc.jpg',
        alt: '10th SSLC Marks Card'
    }
};

let activeMarksKey = 'puc';
let captionFadeTimer = null;
const marksImageErrors = { puc: false, sslc: false };

/**
 * Updates the sliding glass pill position under the active marks tab
 */
function updateMarksTabIndicator(key) {
    const indicator = document.getElementById('marks-tab-indicator');
    const activeBtn = document.getElementById(`tab-${key}`);
    if (!indicator || !activeBtn) return;

    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.height = `${activeBtn.offsetHeight}px`;
    indicator.style.transform = `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`;
    indicator.classList.add('ready');
}

/**
 * Smoothly adjusts the marks viewer height to match the active image's aspect ratio
 */
function syncMarksStageHeight(key) {
    const imgTrigger = document.getElementById('marks-img-trigger');
    const targetImg = document.getElementById(`marks-img-${key}`);
    if (!imgTrigger || !targetImg || !targetImg.naturalWidth) return;

    const borderY = imgTrigger.offsetHeight - imgTrigger.clientHeight;
    const targetHeight = Math.round(imgTrigger.clientWidth * (targetImg.naturalHeight / targetImg.naturalWidth));

    if (!imgTrigger.classList.contains('marks-stage-ready')) {
        imgTrigger.style.height = `${targetHeight + borderY}px`;
        // Force layout before enabling smooth height transitions on later switches
        void imgTrigger.offsetHeight;
        imgTrigger.classList.add('marks-stage-ready');
    } else {
        imgTrigger.style.height = `${targetHeight + borderY}px`;
    }
}

/**
 * Switches between 12th PUC and 10th SSLC marks card images smoothly
 */
function switchMarksTab(key, animate = true) {
    const data = MARKS_CARDS[key];
    if (!data) return;

    const changed = activeMarksKey !== key;
    activeMarksKey = key;

    const tabPuc = document.getElementById('tab-puc');
    const tabSslc = document.getElementById('tab-sslc');
    const imgTrigger = document.getElementById('marks-img-trigger');
    const imgPuc = document.getElementById('marks-img-puc');
    const imgSslc = document.getElementById('marks-img-sslc');
    const fallbackEl = document.getElementById('marks-fallback');
    const fallbackTitle = document.getElementById('marks-fallback-title');
    const fallbackFile = document.getElementById('marks-fallback-file');
    const captionText = document.getElementById('marks-caption-text');

    tabPuc.classList.toggle('active', key === 'puc');
    tabPuc.setAttribute('aria-selected', String(key === 'puc'));
    tabSslc.classList.toggle('active', key === 'sslc');
    tabSslc.setAttribute('aria-selected', String(key === 'sslc'));

    updateMarksTabIndicator(key);

    fallbackTitle.textContent = data.title;
    fallbackFile.textContent = data.src;

    if (animate && changed) {
        clearTimeout(captionFadeTimer);
        captionText.classList.add('is-fading');
        captionFadeTimer = setTimeout(() => {
            captionText.textContent = data.caption;
            captionText.classList.remove('is-fading');
        }, 160);
    } else {
        captionText.textContent = data.caption;
    }

    if (marksImageErrors[key]) {
        imgTrigger.style.display = 'none';
        fallbackEl.classList.add('show');
        return;
    }

    imgTrigger.style.display = 'block';
    fallbackEl.classList.remove('show');

    imgPuc.classList.toggle('is-active', key === 'puc');
    imgSslc.classList.toggle('is-active', key === 'sslc');

    syncMarksStageHeight(key);
}

/**
 * Opens the fullscreen lightbox modal
 */
function openLightbox() {
    const data = MARKS_CARDS[activeMarksKey];
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    if (!data || !lightbox) return;
    lightboxImg.src = data.src;
    lightboxImg.alt = data.alt;
    lightboxCaption.textContent = data.title;

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
}

/**
 * Closes the fullscreen lightbox modal
 */
function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
}

document.addEventListener('DOMContentLoaded', () => {
    // Wire up marks card image load & error listeners for smooth crossfading
    ['puc', 'sslc'].forEach((key) => {
        const imgEl = document.getElementById(`marks-img-${key}`);
        if (!imgEl) return;

        imgEl.addEventListener('load', () => {
            marksImageErrors[key] = false;
            if (activeMarksKey === key) {
                syncMarksStageHeight(key);
            }
        });

        imgEl.addEventListener('error', () => {
            marksImageErrors[key] = true;
            if (activeMarksKey === key) {
                switchMarksTab(key, false);
            }
        });
    });

    // Initialize default marks card tab
    switchMarksTab('puc', false);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => updateMarksTabIndicator(activeMarksKey));
    }

    window.addEventListener('resize', () => {
        updateMarksTabIndicator(activeMarksKey);
        syncMarksStageHeight(activeMarksKey);
    });

    // Mobile menu toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileNav = document.getElementById('mobile-nav');

    const setMobileMenuState = (isOpen) => {
        mobileNav.classList.toggle('open', isOpen);
        menuBtn.classList.toggle('is-open', isOpen);
        menuBtn.setAttribute('aria-expanded', String(isOpen));
        menuBtn.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    };

    menuBtn.addEventListener('click', () => {
        setMobileMenuState(!mobileNav.classList.contains('open'));
    });

    document.querySelectorAll('.mobile-link').forEach((link) => {
        link.addEventListener('click', () => {
            setMobileMenuState(false);
        });
    });

    // Lightbox backdrop click & Escape key close
    const lightbox = document.getElementById('lightbox');
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('open')) {
            closeLightbox();
        }
    });

    // Interactive cursor-tracking 3D depth on the hero name
    const heroName3d = document.getElementById('hero-name-3d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

    if (heroName3d && !prefersReducedMotion && hasFinePointer) {
        const defaultState = { sx: 0.85, sy: 0.85, rx: 0, ry: 0 };
        const current = { ...defaultState };
        const target = { ...defaultState };
        let rafId = null;

        const tick3d = () => {
            const ease = 0.11;
            current.sx += (target.sx - current.sx) * ease;
            current.sy += (target.sy - current.sy) * ease;
            current.rx += (target.rx - current.rx) * ease;
            current.ry += (target.ry - current.ry) * ease;

            heroName3d.style.setProperty('--sx', current.sx.toFixed(3));
            heroName3d.style.setProperty('--sy', current.sy.toFixed(3));
            heroName3d.style.setProperty('--rx', current.rx.toFixed(2));
            heroName3d.style.setProperty('--ry', current.ry.toFixed(2));

            const settled =
                Math.abs(target.sx - current.sx) < 0.002 &&
                Math.abs(target.sy - current.sy) < 0.002 &&
                Math.abs(target.rx - current.rx) < 0.01 &&
                Math.abs(target.ry - current.ry) < 0.01;

            if (settled) {
                rafId = null;
            } else {
                rafId = requestAnimationFrame(tick3d);
            }
        };

        const scheduleTick = () => {
            if (!rafId) {
                rafId = requestAnimationFrame(tick3d);
            }
        };

        window.addEventListener('pointermove', (e) => {
            const rect = heroName3d.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const nx = Math.max(-1, Math.min(1, (e.clientX - centerX) / (window.innerWidth * 0.45)));
            const ny = Math.max(-1, Math.min(1, (e.clientY - centerY) / (window.innerHeight * 0.45)));

            // Extrusion & shadow project away from cursor light source while letters tilt subtly toward it
            target.sx = -nx * 1.0;
            target.sy = -ny * 1.0;
            target.rx = nx * 5.0;
            target.ry = -ny * 4.5;
            scheduleTick();
        });

        const reset3d = () => {
            Object.assign(target, defaultState);
            scheduleTick();
        };

        document.documentElement.addEventListener('pointerleave', reset3d);
        window.addEventListener('blur', reset3d);
    }

    // Subtle scroll reveal
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        reveals.forEach((el) => observer.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add('visible'));
    }
});
