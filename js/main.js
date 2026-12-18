// ================================
// Fees Please - main.js
// Google Analytics (after consent), nav behaviour,
// scroll animations, lazy videos & consent banner.
// (PostHog is used inside the app only, not on this website.)
// ================================

// ── Google Analytics (loaded only after consent) ────────────
const GA_ID = 'G-085XCYD57B';

function loadGoogleAnalytics() {
    if (window.ga_loaded) return;
    window.ga_loaded = true;

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function() {
        window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID); // sends the page_view
}

// Sends a GA event; does nothing until the visitor has accepted analytics.
function track(event, params = {}) {
    if (window.ga_loaded && window.gtag) window.gtag('event', event, params);
}

function showConsentBanner() {
    const consent = localStorage.getItem('fp_analytics_consent');
    if (consent === 'accepted') {
        loadGoogleAnalytics();
        return;
    }
    if (consent === 'declined') return;

    const banner = document.createElement('div');
    banner.className = 'consent-banner';
    banner.id = 'consent-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML = `
        <p>We use cookies and analytics to improve your experience. <a href="privacy">Privacy Policy</a></p>
        <button class="consent-btn decline" id="consent-decline">Decline</button>
        <button class="consent-btn accept" id="consent-accept">Accept</button>
    `;
    document.body.appendChild(banner);

    document.getElementById('consent-accept').addEventListener('click', () => {
        localStorage.setItem('fp_analytics_consent', 'accepted');
        loadGoogleAnalytics();
        banner.remove();
    });

    document.getElementById('consent-decline').addEventListener('click', () => {
        localStorage.setItem('fp_analytics_consent', 'declined');
        banner.remove();
    });
}

// ── Scroll-triggered Nav Background ───────────────────────
function initNavScroll() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 60) {
            nav.style.background = 'rgba(15,15,17,0.95)';
            nav.style.backdropFilter = 'blur(16px)';
            nav.style.boxShadow = '0 1px 0 rgba(255,255,255,0.05)';
        } else {
            nav.style.background = 'rgba(15,15,17,0)';
            nav.style.backdropFilter = 'blur(0px)';
            nav.style.boxShadow = 'none';
        }
    }, { passive: true });
}

// ── Mobile Menu ───────────────────────────────────────────
function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (btn && menu) {
        btn.addEventListener('click', () => {
            const open = menu.classList.toggle('hidden') === false;
            btn.setAttribute('aria-expanded', String(open));
            btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
    }
}

// ── Scroll Animations ─────────────────────────────────────
function initScrollAnimations() {
    const els = document.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), i * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    els.forEach(el => observer.observe(el));
}

// ── Click Tracking (GA events) ────────────────────────────
function initTracking() {
    // Named events: elements with data-track-event
    document.querySelectorAll('[data-track-event]').forEach(el => {
        el.addEventListener('click', () => {
            track(el.dataset.trackEvent, {
                label: el.dataset.trackLabel || el.innerText.trim(),
                page_path: window.location.pathname
            });
        });
    });

    // Every CTA button
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(el => {
        el.addEventListener('click', () => {
            track('cta_click', {
                label: el.innerText.trim(),
                link_url: el.href || '',
                page_path: window.location.pathname
            });
        });
    });
}

// ── Pricing Toggle (Monthly / Annual) ─────────────────────
function initPricingToggle() {
    const toggle = document.getElementById('billing-toggle');
    if (!toggle) return;

    toggle.addEventListener('change', () => {
        const isAnnual = toggle.checked;
        document.querySelectorAll('[data-monthly]').forEach(el => {
            el.textContent = isAnnual ? el.dataset.annual : el.dataset.monthly;
        });
        document.querySelectorAll('[data-annual-note]').forEach(el => {
            el.style.display = isAnnual ? 'block' : 'none';
        });
        track('pricing_toggle', { billing: isAnnual ? 'annual' : 'monthly' });
    });
}

// ── Lazy Videos ───────────────────────────────────────────
// Videos use preload="none" and only load and play while on screen.
function initLazyVideos() {
    const videos = document.querySelectorAll('video.lazy-video');
    if (!videos.length) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window)) {
        videos.forEach(v => { v.preload = 'auto'; if (!reduceMotion) v.play().catch(() => {}); });
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target: v, isIntersecting }) => {
            if (isIntersecting) {
                if (v.preload !== 'auto') { v.preload = 'auto'; v.load(); }
                if (!reduceMotion) v.play().catch(() => {});
            } else {
                v.pause();
            }
        });
    }, { rootMargin: '200px 0px', threshold: 0.1 });
    videos.forEach(v => observer.observe(v));
}

// ── Bootstrap ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Nav and footer are written into each page by `npm run build` (see partials/).

    initNavScroll();
    initMobileMenu();
    initScrollAnimations();
    initLazyVideos();
    initTracking();
    initPricingToggle();
    showConsentBanner();
});