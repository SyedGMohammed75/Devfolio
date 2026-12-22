document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const navbar = document.getElementById('navbar');
    if (navbar) {
        const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const open = navLinks.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
            hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                hamburger.setAttribute('aria-label', 'Open menu');
            });
        });
    }

    const themeSwitch = document.getElementById('theme-switch');
    const syncThemeButton = () => {
        if (!themeSwitch) return;
        const dark = root.classList.contains('dark');
        themeSwitch.setAttribute('aria-pressed', dark ? 'true' : 'false');
        themeSwitch.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    };
    syncThemeButton();

    if (themeSwitch) {
        themeSwitch.addEventListener('click', () => {
            const nextDark = !root.classList.contains('dark');
            const apply = () => {
                root.classList.toggle('dark', nextDark);
                root.dataset.theme = nextDark ? 'dark' : 'light';
                try { localStorage.setItem('devfolio-theme', nextDark ? 'dark' : 'light'); } catch (e) {}
                syncThemeButton();
            };
            themeSwitch.classList.add('squashing');
            window.setTimeout(() => themeSwitch.classList.remove('squashing'), 260);
            if (reduceMotion) {
                apply();
                return;
            }
            const rect = themeSwitch.getBoundingClientRect();
            const reveal = document.createElement('div');
            reveal.className = 'theme-reveal';
            reveal.style.setProperty('--reveal-x', `${rect.left + rect.width / 2}px`);
            reveal.style.setProperty('--reveal-y', `${rect.top + rect.height / 2}px`);
            reveal.style.background = nextDark ? 'oklch(0.145 0 0)' : 'oklch(0.985 0 0)';
            document.body.appendChild(reveal);
            requestAnimationFrame(() => {
                apply();
                reveal.classList.add('is-active');
            });
            reveal.addEventListener('animationend', () => reveal.remove(), { once: true });
        });
    }

    const revealables = document.querySelectorAll('.fade-in, .mask-reveal');
    if (reduceMotion) {
        revealables.forEach((el) => el.classList.add('appear'));
    } else if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('appear');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
        revealables.forEach((el) => observer.observe(el));
    } else {
        revealables.forEach((el) => el.classList.add('appear'));
    }

    document.querySelectorAll('.project-highlights').forEach((block) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'expand-toggle';
        button.textContent = 'Highlights';
        button.setAttribute('aria-expanded', 'false');
        block.insertAdjacentElement('afterend', button);
        button.addEventListener('click', () => {
            const card = button.closest('.project-card');
            const open = card.classList.toggle('is-open');
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    });

    bindGlide(document.querySelector('.nav-links'));
    bindGlide(document.getElementById('filter-bar'));
    watchSections();
    bindMagnetic();
    bindHoldToCopy();
    bindProgressCopy();
    bindSearch();
    bindFilters();
});

function bindGlide(container) {
    if (!container) return;
    const indicator = container.querySelector('.glide-indicator');
    if (!indicator) return;

    const moveTo = (el) => {
        if (!el) {
            indicator.style.opacity = '0';
            return;
        }
        const c = container.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        indicator.style.opacity = '1';
        indicator.style.width = `${r.width}px`;
        indicator.style.height = `${r.height}px`;
        indicator.style.transform = `translate(${r.left - c.left}px, ${r.top - c.top}px)`;
    };

    const current = () => container.querySelector('a.active, button.active');

    container.addEventListener('pointerover', (event) => {
        const el = event.target.closest('a, button');
        if (el && container.contains(el)) moveTo(el);
    });
    container.addEventListener('pointerleave', () => moveTo(current()));
    container.addEventListener('focusin', (event) => {
        const el = event.target.closest('a, button');
        if (el) moveTo(el);
    });
    container.addEventListener('click', (event) => {
        const el = event.target.closest('a, button');
        if (!el || !el.classList.contains('filter-btn')) return;
        container.querySelectorAll('.filter-btn').forEach((btn) => btn.classList.remove('active'));
        el.classList.add('active');
        moveTo(el);
    });

    const place = () => moveTo(current());
    requestAnimationFrame(place);
    window.addEventListener('resize', place);
    container._glidePlace = place;
}

function watchSections() {
    const links = [...document.querySelectorAll('.nav-links a[href*="#"]')];
    const map = links
        .map((link) => {
            const id = link.getAttribute('href').split('#').pop();
            return { link, section: document.getElementById(id) };
        })
        .filter((item) => item.section);
    if (!map.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            map.forEach((item) => item.link.classList.toggle('active', item.section === entry.target));
            const nav = document.querySelector('.nav-links');
            if (nav && nav._glidePlace) nav._glidePlace();
        });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

    map.forEach((item) => observer.observe(item.section));
}

function bindMagnetic() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    document.querySelectorAll('.btn').forEach((el) => {
        el.addEventListener('pointermove', (event) => {
            const rect = el.getBoundingClientRect();
            const x = event.clientX - (rect.left + rect.width / 2);
            const y = event.clientY - (rect.top + rect.height / 2);
            el.classList.remove('magnet-back');
            el.style.transform = `translate(${x * 0.28}px, ${y * 0.35}px)`;
        });
        el.addEventListener('pointerleave', () => {
            el.classList.add('magnet-back');
            el.style.transform = '';
        });
    });
}

function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(value);
    }
    return Promise.reject();
}

function bindHoldToCopy() {
    document.querySelectorAll('.hold-confirm').forEach((button) => {
        const label = button.querySelector('.hold-label');
        const fill = button.querySelector('.hold-fill');
        const original = label ? label.textContent : '';
        const value = button.dataset.copy || '';
        let frame = 0;
        let start = 0;
        let holding = false;
        let committed = false;
        const duration = 650;

        const setProgress = (amount) => {
            if (fill) fill.style.width = `${Math.round(amount * 100)}%`;
        };

        const resetLater = () => {
            window.setTimeout(() => {
                button.classList.remove('is-done');
                if (label) label.textContent = original;
                setProgress(0);
                committed = false;
            }, 1200);
        };

        const finish = () => {
            if (committed) return;
            committed = true;
            holding = false;
            cancelAnimationFrame(frame);
            setProgress(1);
            copyText(value).then(() => {
                button.classList.add('is-done');
                if (label) label.textContent = 'Copied';
                resetLater();
            }).catch(() => {
                setProgress(0);
                committed = false;
            });
        };

        const cancel = () => {
            if (!holding || committed) return;
            holding = false;
            cancelAnimationFrame(frame);
            setProgress(0);
        };

        const tick = (now) => {
            if (!holding) return;
            const amount = Math.min(1, (now - start) / duration);
            setProgress(amount);
            if (amount >= 1) {
                finish();
                return;
            }
            frame = requestAnimationFrame(tick);
        };

        const begin = (event) => {
            if (committed) return;
            if (event.button !== undefined && event.button !== 0) return;
            holding = true;
            button.setPointerCapture?.(event.pointerId);
            start = performance.now();
            frame = requestAnimationFrame(tick);
        };

        button.addEventListener('pointerdown', begin);
        button.addEventListener('pointerup', cancel);
        button.addEventListener('pointercancel', cancel);
        button.addEventListener('keydown', (event) => {
            if (committed || event.repeat) return;
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            holding = true;
            start = performance.now();
            frame = requestAnimationFrame(tick);
        });
        button.addEventListener('keyup', (event) => {
            if (event.key === 'Enter' || event.key === ' ') cancel();
        });
    });
}

function bindProgressCopy() {
    document.querySelectorAll('.progress-confirm').forEach((button) => {
        const label = button.querySelector('.progress-label');
        const fill = button.querySelector('.progress-fill');
        const original = label ? label.textContent : '';
        const value = button.dataset.copy || '';
        let running = false;

        button.addEventListener('click', () => {
            if (running) return;
            running = true;
            const started = performance.now();
            const duration = 380;
            const step = (now) => {
                const amount = Math.min(1, (now - started) / duration);
                if (fill) fill.style.width = `${Math.round(amount * 100)}%`;
                if (amount < 1) {
                    requestAnimationFrame(step);
                    return;
                }
                copyText(value).then(() => {
                    button.classList.add('is-done');
                    if (label) label.textContent = 'Copied';
                }).finally(() => {
                    window.setTimeout(() => {
                        button.classList.remove('is-done');
                        if (label) label.textContent = original;
                        if (fill) fill.style.width = '0';
                        running = false;
                    }, 1100);
                });
            };
            requestAnimationFrame(step);
        });
    });
}

function bindSearch() {
    const shell = document.getElementById('search-expand');
    if (!shell) return;
    const toggle = shell.querySelector('.search-toggle');
    const input = shell.querySelector('input');

    const setOpen = (open) => {
        shell.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) input.focus();
    };

    toggle.addEventListener('click', () => {
        if (shell.classList.contains('is-open') && input.value) {
            input.value = '';
            input.dispatchEvent(new Event('input'));
            return;
        }
        setOpen(!shell.classList.contains('is-open'));
    });

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            input.value = '';
            input.dispatchEvent(new Event('input'));
            setOpen(false);
            toggle.focus();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === '/' && document.activeElement !== input && !event.metaKey && !event.ctrlKey) {
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            event.preventDefault();
            setOpen(true);
        }
    });
}

function bindFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card[data-category]');
    const input = document.querySelector('#search-expand input');
    const empty = document.getElementById('empty-state');
    if (!buttons.length || !cards.length) return;

    let selected = 'all';

    const apply = () => {
        const query = (input?.value || '').trim().toLowerCase();
        let shown = 0;
        cards.forEach((card) => {
            const categories = (card.getAttribute('data-category') || '').split(' ');
            const text = card.textContent.toLowerCase();
            const visible = (selected === 'all' || categories.includes(selected)) && (!query || text.includes(query));
            card.classList.toggle('hidden', !visible);
            if (visible) {
                shown += 1;
                card.classList.add('appear');
            }
        });
        if (empty) empty.classList.toggle('visible', shown === 0);
    };

    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            selected = button.getAttribute('data-filter') || 'all';
            apply();
        });
    });

    input?.addEventListener('input', apply);

    window.__resetProjectFilters = () => {
        selected = 'all';
        buttons.forEach((button) => button.classList.toggle('active', button.dataset.filter === 'all'));
        if (input) input.value = '';
        apply();
        document.getElementById('filter-bar')?._glidePlace?.();
    };
}
