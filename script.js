document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ditherEngine = createDitherEngine();

    initScrollProgress();
    initNavbarAndGlider();
    initCardStaggerAndTilt(prefersReducedMotion);
    initMaskReveals();
    initToggleSquashAndLiquidFX();
    initMagneticButtons(prefersReducedMotion);
    initHoldToConfirm(ditherEngine);
    initButtonToProgress(ditherEngine);
    initLiquidHearts(ditherEngine);
    initExpandingCards();
    initProjectsArchive();
    initParticlePortrait(prefersReducedMotion, ditherEngine);
});

/* ---------- Scroll Progress Hairline ---------- */
function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    const update = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        bar.style.width = `${pct.toFixed(2)}%`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
}

/* ---------- Staggered Entrance & Micro-3D Glass Tilt ---------- */
function initCardStaggerAndTilt(prefersReducedMotion) {
    const groups = document.querySelectorAll('.projects-grid, .services-grid, .experience-list');
    groups.forEach(group => {
        const items = group.querySelectorAll('.fade-in');
        items.forEach((el, idx) => {
            el.style.setProperty('--stagger-delay', `${Math.min(idx, 7) * 55}ms`);
        });
    });

    if (prefersReducedMotion) return;
    const tiltCards = document.querySelectorAll('.project-card, .service-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const parent = card.parentElement;
            if (parent && parent.classList.contains('spiral-mode')) return;
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            const rx = (-py * 5.5).toFixed(2);
            const ry = (px * 5.5).toFixed(2);
            card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
        });
        card.addEventListener('mouseleave', () => {
            const parent = card.parentElement;
            if (parent && parent.classList.contains('spiral-mode')) return;
            card.style.transform = '';
        });
    });
}

/* ---------- Helpers ---------- */
function triggerPulse(el) {
    if (!el) return;
    el.classList.remove('pulsing');
    void el.offsetWidth;
    el.classList.add('pulsing');
    setTimeout(() => el.classList.remove('pulsing'), 600);
}

function triggerSquash(btn, isNowActive) {
    btn.style.setProperty('--thumb-x', isNowActive ? '0px' : '14px');
    btn.style.setProperty('--thumb-mid', isNowActive ? '7px' : '7px');
    btn.style.setProperty('--thumb-end', isNowActive ? '14px' : '0px');
    btn.classList.remove('squashing');
    void btn.offsetWidth;
    btn.classList.add('squashing');
    setTimeout(() => btn.classList.remove('squashing'), 360);
}

/* ---------- 19. Dither Explosion (Bayer 4x4 Ordered Dither Canvas) ---------- */
function createDitherEngine() {
    const canvas = document.getElementById('dither-canvas');
    if (!canvas) return { burst: () => {} };
    const ctx = canvas.getContext('2d');
    const bayer4 = [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5]
    ];
    let particles = [];
    let rafId = null;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function step() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const now = performance.now();
        particles = particles.filter(p => now - p.start < p.life);

        for (const p of particles) {
            const t = (now - p.start) / p.life;
            const ease = 1 - Math.pow(1 - t, 3);
            const x = p.x + p.vx * ease;
            const y = p.y + p.vy * ease + 24 * t * t;
            const gx = Math.floor(x / p.size) * p.size;
            const gy = Math.floor(y / p.size) * p.size;
            const threshold = bayer4[Math.abs(gx / p.size | 0) % 4][Math.abs(gy / p.size | 0) % 4] / 16;

            if (1 - t > threshold * 0.85) {
                ctx.globalAlpha = Math.max(0, (1 - t) * 0.9);
                ctx.fillStyle = p.color;
                ctx.fillRect(gx, gy, p.size - 1, p.size - 1);
            }
        }
        ctx.globalAlpha = 1;

        if (particles.length > 0) {
            rafId = requestAnimationFrame(step);
        } else {
            rafId = null;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    function burst(cx, cy, count = 44) {
        const palette = ['#f8fafc', '#e2e8f0', '#38bdf8', '#7dd3fc', '#0ea5e9'];
        const now = performance.now();
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 40 + Math.random() * 140;
            particles.push({
                x: cx,
                y: cy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 18,
                size: Math.random() > 0.5 ? 5 : 4,
                color: palette[i % palette.length],
                start: now,
                life: 420 + Math.random() * 260
            });
        }
        if (!rafId) rafId = requestAnimationFrame(step);
    }

    return { burst };
}

/* ---------- 4. Tap Pill Glide + 7. Origin Aware Menu + 12. Crossfade Icons ---------- */
function initNavbarAndGlider() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.getElementById('nav-links');

    if (navbar) {
        const onScroll = () => {
            navbar.classList.toggle('scrolled', window.scrollY > 30);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const rect = hamburger.getBoundingClientRect();
            const originX = `${rect.left + rect.width / 2}px`;
            navLinks.style.setProperty('--menu-origin-x', originX);
            navLinks.style.setProperty('--menu-origin-y', '0px');

            const isOpen = navLinks.classList.toggle('active');
            hamburger.classList.toggle('is-swapped', isOpen);
            hamburger.setAttribute('aria-expanded', String(isOpen));
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.classList.remove('is-swapped');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Tap Pill Glide for Navbar
    const glider = navLinks ? navLinks.querySelector('.nav-glider') : null;
    if (navLinks && glider) {
        const items = Array.from(navLinks.querySelectorAll('a'));
        const moveGlider = (target) => {
            if (!target || window.innerWidth <= 768) {
                glider.style.opacity = '0';
                return;
            }
            const li = target.parentElement;
            glider.style.width = `${li.offsetWidth}px`;
            glider.style.transform = `translateX(${li.offsetLeft}px)`;
            glider.style.opacity = '1';
        };

        const activeItem = navLinks.querySelector('a.active');
        if (activeItem) moveGlider(activeItem);

        items.forEach(a => {
            a.addEventListener('mouseenter', () => moveGlider(a));
            a.addEventListener('focus', () => moveGlider(a));
        });

        navLinks.addEventListener('mouseleave', () => {
            const current = navLinks.querySelector('a.active');
            if (current) {
                moveGlider(current);
            } else {
                glider.style.opacity = '0';
            }
        });

        window.addEventListener('resize', () => {
            const current = navLinks.querySelector('a.active');
            if (current) moveGlider(current);
        });

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                const current = navLinks.querySelector('a.active');
                if (current) moveGlider(current);
            });
        }

        // Scroll-spy on single-page sections (index.html)
        const sectionLinks = items.filter(a => (a.getAttribute('href') || '').startsWith('#'));
        if (sectionLinks.length > 0) {
            const sections = sectionLinks
                .map(a => ({ link: a, el: document.querySelector(a.getAttribute('href')) }))
                .filter(item => item.el);

            if (sections.length > 0) {
                const spyObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const match = sections.find(s => s.el === entry.target);
                            if (match) {
                                sectionLinks.forEach(l => l.classList.remove('active'));
                                match.link.classList.add('active');
                                moveGlider(match.link);
                            }
                        }
                    });
                }, { rootMargin: '-38% 0px -52% 0px' });

                sections.forEach(s => spyObserver.observe(s.el));
            }
        }
    }
}

/* ---------- 13. Reveal with Masks + Scroll Animations ---------- */
function initMaskReveals() {
    const targets = document.querySelectorAll('.fade-in, .mask-reveal');
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('appear');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

    targets.forEach(el => observer.observe(el));
}

/* ---------- 1. Toggle Squash + 16. Liquid Distortion ---------- */
function initToggleSquashAndLiquidFX() {
    const fxToggle = document.getElementById('fx-toggle');
    const turb = document.getElementById('liquid-turb');
    let liquidOn = true;
    document.body.classList.add('liquid-fx');

    if (fxToggle) {
        fxToggle.addEventListener('click', () => {
            liquidOn = !liquidOn;
            fxToggle.classList.toggle('active', liquidOn);
            fxToggle.classList.toggle('is-swapped', !liquidOn);
            fxToggle.setAttribute('aria-pressed', String(liquidOn));
            document.body.classList.toggle('liquid-fx', liquidOn);
            triggerSquash(fxToggle, liquidOn);
        });
    }

    if (turb) {
        let phase = 0;
        const animateTurbulence = () => {
            if (liquidOn && !document.hidden) {
                phase += 0.018;
                const bfX = (0.011 + Math.sin(phase) * 0.003).toFixed(4);
                const bfY = (0.016 + Math.cos(phase * 0.8) * 0.003).toFixed(4);
                turb.setAttribute('baseFrequency', `${bfX} ${bfY}`);
            }
            requestAnimationFrame(animateTurbulence);
        };
        requestAnimationFrame(animateTurbulence);
    }

    // Mouse parallax on background blobs
    const hero = document.getElementById('hero') || document.querySelector('.page-header');
    const blob1 = document.querySelector('.blob-1');
    const blob2 = document.querySelector('.blob-2');
    if (hero && blob1 && blob2) {
        hero.addEventListener('mousemove', (e) => {
            const x = e.clientX / window.innerWidth;
            const y = e.clientY / window.innerHeight;
            blob1.style.transform = `translate(${x * 45}px, ${y * 45}px)`;
            blob2.style.transform = `translate(-${x * 45}px, -${y * 45}px)`;
        });
    }
}

/* ---------- 3. Magnetic Button ---------- */
function initMagneticButtons(prefersReducedMotion) {
    if (prefersReducedMotion) return;
    const magnetics = document.querySelectorAll('.magnetic');
    magnetics.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
            const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
            const clampX = Math.max(-8, Math.min(8, dx));
            const clampY = Math.max(-6, Math.min(6, dy));
            btn.style.transform = `translate(${clampX}px, ${clampY}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });
}

/* ---------- 2. Hold To Confirm ---------- */
function initHoldToConfirm(ditherEngine) {
    const btn = document.getElementById('hold-copy-btn');
    if (!btn) return;

    const fill = btn.querySelector('.hold-fill');
    const label = btn.querySelector('.hold-label');
    const email = btn.getAttribute('data-copy') || 'psychc75@gmail.com';
    const duration = 650;
    let rafId = null;
    let startTime = 0;
    let completed = false;

    const resetVisual = () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        if (!completed) {
            fill.style.width = '0%';
        }
    };

    const completeHold = () => {
        completed = true;
        fill.style.width = '100%';
        btn.classList.add('confirmed', 'is-swapped');
        label.textContent = 'Copied Email';
        triggerPulse(btn);

        const rect = btn.getBoundingClientRect();
        ditherEngine.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).catch(() => {});
        }

        setTimeout(() => {
            completed = false;
            btn.classList.remove('confirmed', 'is-swapped');
            fill.style.width = '0%';
            label.textContent = 'Hold to Copy Email';
        }, 2200);
    };

    const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        fill.style.width = `${(progress * 100).toFixed(1)}%`;
        if (progress >= 1) {
            completeHold();
        } else {
            rafId = requestAnimationFrame(tick);
        }
    };

    const startHold = () => {
        if (completed) return;
        startTime = performance.now();
        rafId = requestAnimationFrame(tick);
    };

    btn.addEventListener('pointerdown', startHold);
    btn.addEventListener('pointerup', resetVisual);
    btn.addEventListener('pointerleave', resetVisual);
    btn.addEventListener('pointercancel', resetVisual);
    btn.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !rafId) {
            e.preventDefault();
            startHold();
        }
    });
    btn.addEventListener('keyup', (e) => {
        if (e.key === ' ' || e.key === 'Enter') resetVisual();
    });
}

/* ---------- 6. Button To Progress ---------- */
function initButtonToProgress(ditherEngine) {
    const btn = document.getElementById('save-vcard-btn');
    if (!btn) return;

    const fill = btn.querySelector('.progress-fill');
    const label = btn.querySelector('.progress-label');
    let running = false;

    const downloadVCard = () => {
        const vcf = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            'N:Mohammed;Syed Gaffar;;;',
            'FN:Syed Gaffar Mohammed',
            'TITLE:B.Tech CSE (Cloud Computing) Student',
            'TEL;TYPE=CELL:+918825791891',
            'EMAIL:psychc75@gmail.com',
            'URL:https://github.com/SyedGMohammed75',
            'NOTE:LinkedIn: https://www.linkedin.com/in/syedgmohammed/ | LeetCode: https://leetcode.com/u/psychc75/',
            'END:VCARD'
        ].join('\n');
        const blob = new Blob([vcf], { type: 'text/vcard' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Syed_Gaffar_Mohammed.vcf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    btn.addEventListener('click', () => {
        if (running) return;
        running = true;
        const start = performance.now();
        const duration = 340; // Doherty Threshold < 400ms

        const step = (now) => {
            const pct = Math.min(1, (now - start) / duration);
            fill.style.width = `${Math.round(pct * 100)}%`;
            label.textContent = `Preparing ${Math.round(pct * 100)}%`;
            if (pct < 1) {
                requestAnimationFrame(step);
            } else {
                btn.classList.add('confirmed', 'is-swapped');
                label.textContent = 'Contact Saved';
                triggerPulse(btn);
                const rect = btn.getBoundingClientRect();
                ditherEngine.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);
                downloadVCard();

                setTimeout(() => {
                    running = false;
                    btn.classList.remove('confirmed', 'is-swapped');
                    fill.style.width = '0%';
                    label.textContent = 'Save Contact (.vcf)';
                }, 2400);
            }
        };

        requestAnimationFrame(step);
    });
}

/* ---------- 9. Liquid Heart ---------- */
function initLiquidHearts(ditherEngine) {
    const STORAGE_KEY = 'devfolio_hearts_v1';
    let saved = {};
    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (_) {
        saved = {};
    }

    const buttons = document.querySelectorAll('.liquid-heart-btn');
    buttons.forEach(btn => {
        const id = btn.getAttribute('data-heart');
        const countEl = btn.querySelector('.heart-count');
        const state = saved[id] || { liked: false, count: 0 };

        const render = (s) => {
            btn.classList.toggle('liked', s.liked);
            if (countEl) countEl.textContent = s.count > 0 ? String(s.count) : '';
        };
        render(state);

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const current = saved[id] || { liked: false, count: 0 };
            const nextLiked = !current.liked;
            const nextCount = Math.max(0, current.count + (nextLiked ? 1 : -1));
            saved[id] = { liked: nextLiked, count: nextCount };

            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
            } catch (_) {}

            render(saved[id]);

            if (nextLiked) {
                for (let i = 0; i < 7; i++) {
                    const drop = document.createElement('span');
                    drop.className = 'heart-droplet';
                    const angle = (Math.PI * 2 * i) / 7 + (Math.random() * 0.4 - 0.2);
                    const dist = 16 + Math.random() * 14;
                    drop.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
                    drop.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
                    drop.style.left = '12px';
                    drop.style.top = '10px';
                    btn.appendChild(drop);
                    setTimeout(() => drop.remove(), 560);
                }
                const rect = btn.getBoundingClientRect();
                ditherEngine.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
            }
        });
    });
}

/* ---------- 11. Expanding Element + 14. Stage The Focus + 7. Origin Aware ---------- */
function initExpandingCards() {
    const modal = document.getElementById('project-modal');
    const modalCard = modal ? modal.querySelector('.project-modal-card') : null;
    const modalBody = document.getElementById('project-modal-body');
    const closeBtn = modal ? modal.querySelector('.modal-close-btn') : null;
    const cards = document.querySelectorAll('.project-card');

    if (!modal || !modalCard || !modalBody || cards.length === 0) return;

    const closeModal = () => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    };

    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('a, button')) return;

            const rect = card.getBoundingClientRect();
            const originX = rect.left + rect.width / 2;
            const originY = rect.top + rect.height / 2;
            modalCard.style.setProperty('--origin-x', `${originX}px`);
            modalCard.style.setProperty('--origin-y', `${originY}px`);

            const badge = card.querySelector('.project-badge')?.textContent || '';
            const title = card.querySelector('h3')?.textContent || '';
            const tech = card.querySelector('.project-tech')?.textContent || '';
            const desc = card.querySelector('.project-content > p:not(.project-tech)')?.textContent || '';
            const highlights = card.querySelector('.project-highlights')?.textContent?.trim()
                || card.getAttribute('data-highlights')
                || '';
            const links = Array.from(card.querySelectorAll('.project-links a')).map(a => a.outerHTML).join('');

            modalBody.innerHTML = `
                ${badge ? `<span class="project-badge">${badge}</span>` : ''}
                <h3>${title}</h3>
                <p class="project-tech">${tech}</p>
                <p class="project-desc-full">${desc}</p>
                ${highlights ? `<div class="project-highlights">${highlights}</div>` : ''}
                ${links ? `<div class="project-links">${links}</div>` : ''}
            `;

            document.body.classList.add('modal-open');
            modal.classList.add('open');
            modal.setAttribute('aria-hidden', 'false');
        });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
}

/* ---------- 4. Tap Pill Glide + 5. Skeleton Handoff + 8. Search Expand + 17. Spiral Gallery ---------- */
function initProjectsArchive() {
    const filterBar = document.getElementById('filter-bar');
    const filterGlider = document.getElementById('filter-glider');
    const grid = document.getElementById('projects-archive-grid');
    const searchBox = document.getElementById('project-search-box');
    const searchToggle = document.getElementById('search-toggle-btn');
    const searchInput = document.getElementById('project-search-input');
    const spiralToggle = document.getElementById('spiral-toggle');
    const spiralHint = document.getElementById('spiral-hint');

    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll('.project-card[data-category]'));
    let activeFilter = 'all';
    let searchQuery = '';
    let isSpiral = false;
    let spiralAngle = 0;
    let skeletonTimer = null;

    const moveFilterGlider = (btn) => {
        if (!filterGlider || !btn) return;
        filterGlider.style.width = `${btn.offsetWidth}px`;
        filterGlider.style.transform = `translateX(${btn.offsetLeft}px)`;
    };

    const runSkeletonHandoff = () => {
        if (skeletonTimer) clearTimeout(skeletonTimer);
        grid.classList.add('skeleton-handoff');
        skeletonTimer = setTimeout(() => {
            grid.classList.remove('skeleton-handoff');
        }, 210); // Doherty Threshold
    };

    const layoutSpiral = () => {
        if (!isSpiral) {
            cards.forEach(c => {
                c.style.transform = '';
                c.style.opacity = '';
                c.style.zIndex = '';
            });
            return;
        }
        const visible = cards.filter(c => !c.classList.contains('hidden'));
        const total = Math.max(1, visible.length);
        const maxRadius = Math.min(grid.clientWidth * 0.34, 290);

        visible.forEach((card, idx) => {
            const theta = idx * 0.72 + spiralAngle;
            const norm = idx / Math.max(1, total - 1);
            const r = 45 + norm * maxRadius;
            const x = Math.cos(theta) * r;
            const y = Math.sin(theta) * r * 0.56;
            const depth = Math.sin(theta);
            const scale = (0.72 + (1 - norm) * 0.24 + depth * 0.1).toFixed(3);
            const z = Math.round((depth + 1) * 50 + (total - idx));
            const opacity = (0.58 + (depth + 1) * 0.21).toFixed(2);

            card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale})`;
            card.style.zIndex = String(z);
            card.style.opacity = opacity;
        });
    };

    const applyFilters = (withSkeleton = true) => {
        if (withSkeleton) runSkeletonHandoff();
        const q = searchQuery.trim().toLowerCase();

        cards.forEach(card => {
            const categories = (card.getAttribute('data-category') || '').split(' ');
            const matchesCat = activeFilter === 'all' || categories.includes(activeFilter);
            const text = card.textContent.toLowerCase();
            const matchesSearch = !q || text.includes(q);

            if (matchesCat && matchesSearch) {
                card.classList.remove('hidden');
                card.classList.add('appear');
            } else {
                card.classList.add('hidden');
            }
        });

        if (isSpiral) layoutSpiral();
    };

    if (filterBar) {
        const filterButtons = Array.from(filterBar.querySelectorAll('.filter-btn'));
        const activeBtn = filterBar.querySelector('.filter-btn.active');
        if (activeBtn) requestAnimationFrame(() => moveFilterGlider(activeBtn));

        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                moveFilterGlider(btn);
                activeFilter = btn.getAttribute('data-filter') || 'all';
                applyFilters(true);
            });
        });

        window.addEventListener('resize', () => {
            const current = filterBar.querySelector('.filter-btn.active');
            if (current) moveFilterGlider(current);
            if (isSpiral) layoutSpiral();
        });

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                const current = filterBar.querySelector('.filter-btn.active');
                if (current) moveFilterGlider(current);
            });
        }
    }

    // 8. Search Expand + 12. Crossfade icons with blur
    if (searchBox && searchToggle && searchInput) {
        searchToggle.addEventListener('click', () => {
            const expanded = searchBox.classList.toggle('expanded');
            searchToggle.classList.toggle('is-swapped', expanded);
            if (expanded) {
                setTimeout(() => searchInput.focus(), 120);
            } else {
                searchInput.value = '';
                if (searchQuery) {
                    searchQuery = '';
                    applyFilters(false);
                }
            }
        });

        searchInput.addEventListener('input', () => {
            searchQuery = searchInput.value;
            applyFilters(false);
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                searchInput.value = '';
                searchQuery = '';
                searchBox.classList.remove('expanded');
                searchToggle.classList.remove('is-swapped');
                applyFilters(false);
            }
        });
    }

    // 17. Spiral Gallery + 1. Toggle Squash
    if (spiralToggle) {
        spiralToggle.addEventListener('click', () => {
            isSpiral = !isSpiral;
            spiralToggle.classList.toggle('active', isSpiral);
            spiralToggle.classList.toggle('is-swapped', isSpiral);
            spiralToggle.setAttribute('aria-pressed', String(isSpiral));
            triggerSquash(spiralToggle, isSpiral);
            runSkeletonHandoff();

            grid.classList.toggle('spiral-mode', isSpiral);
            if (spiralHint) spiralHint.classList.toggle('visible', isSpiral);
            layoutSpiral();
        });

        let dragging = false;
        let lastX = 0;

        grid.addEventListener('pointerdown', (e) => {
            if (!isSpiral || e.target.closest('a, button')) return;
            dragging = true;
            lastX = e.clientX;
        });

        window.addEventListener('pointermove', (e) => {
            if (!isSpiral || !dragging) return;
            spiralAngle += (e.clientX - lastX) * 0.008;
            lastX = e.clientX;
            layoutSpiral();
        });

        window.addEventListener('pointerup', () => {
            dragging = false;
        });

        grid.addEventListener('wheel', (e) => {
            if (!isSpiral) return;
            e.preventDefault();
            spiralAngle += e.deltaY * 0.0022;
            layoutSpiral();
        }, { passive: false });
    }
}

/* ---------- 18. Particle Portrait + 19. Dither Click Integration ---------- */
function initParticlePortrait(prefersReducedMotion, ditherEngine) {
    const canvas = document.getElementById('particle-portrait');
    const frame = document.getElementById('portrait-frame');
    if (!canvas || !frame) return;

    const ctx = canvas.getContext('2d');
    let width = 340;
    let height = 340;
    const pointer = { x: -999, y: -999, active: false };
    let particles = [];

    function buildPortraitTargets(w, h) {
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');

        // Stylized geometric portrait silhouette + orbital halo + code emblem
        octx.fillStyle = '#ffffff';
        const cx = w / 2;
        const cy = h / 2;

        // Outer orbital ring
        octx.lineWidth = 4;
        octx.strokeStyle = '#ffffff';
        octx.beginPath();
        octx.arc(cx, cy, w * 0.39, 0, Math.PI * 2);
        octx.stroke();

        // Head silhouette
        octx.beginPath();
        octx.arc(cx, cy - h * 0.11, w * 0.135, 0, Math.PI * 2);
        octx.fill();

        // Shoulders silhouette
        octx.beginPath();
        octx.arc(cx, cy + h * 0.25, w * 0.26, Math.PI * 1.08, Math.PI * 1.92);
        octx.fill();

        // Subtle code chevrons inside chest/core
        octx.globalCompositeOperation = 'destination-out';
        octx.font = `700 ${Math.round(w * 0.085)}px Outfit, sans-serif`;
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText('</>', cx, cy + h * 0.14);
        octx.globalCompositeOperation = 'source-over';

        const imgData = octx.getImageData(0, 0, w, h).data;
        const step = 7;
        const palette = ['#f8fafc', '#e2e8f0', '#38bdf8', '#7dd3fc', '#0ea5e9'];
        const pts = [];

        for (let y = 8; y < h - 8; y += step) {
            for (let x = 8; x < w - 8; x += step) {
                const alpha = imgData[(y * w + x) * 4 + 3];
                if (alpha > 110) {
                    pts.push({
                        tx: x,
                        ty: y,
                        x: cx + (Math.random() - 0.5) * w * 0.7,
                        y: cy + (Math.random() - 0.5) * h * 0.7,
                        vx: 0,
                        vy: 0,
                        r: 1.4 + Math.random() * 1.3,
                        color: palette[(x + y) % palette.length],
                        phase: Math.random() * Math.PI * 2
                    });
                }
            }
        }
        return pts;
    }

    function setup() {
        const rect = frame.getBoundingClientRect();
        width = Math.max(240, Math.round(rect.width));
        height = Math.max(240, Math.round(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        particles = buildPortraitTargets(width, height);
    }

    setup();
    window.addEventListener('resize', setup);

    frame.addEventListener('mousemove', (e) => {
        const rect = frame.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
    });

    frame.addEventListener('mouseleave', () => {
        pointer.active = false;
    });

    frame.addEventListener('click', (e) => {
        const rect = frame.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        for (const p of particles) {
            const dx = p.x - lx;
            const dy = p.y - ly;
            const dist = Math.hypot(dx, dy) || 1;
            const force = Math.min(18, 160 / (dist + 12));
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
        }
        ditherEngine.burst(e.clientX, e.clientY, 54);
    });

    let t = 0;
    function render() {
        ctx.clearRect(0, 0, width, height);
        t += 0.025;

        for (const p of particles) {
            if (!prefersReducedMotion) {
                const breatheX = Math.sin(t + p.phase) * 0.9;
                const breatheY = Math.cos(t * 0.8 + p.phase) * 0.9;

                if (pointer.active) {
                    const dx = p.x - pointer.x;
                    const dy = p.y - pointer.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 68 && dist > 0.1) {
                        const push = ((68 - dist) / 68) * 3.8;
                        p.vx += (dx / dist) * push;
                        p.vy += (dy / dist) * push;
                    }
                }

                p.vx += (p.tx + breatheX - p.x) * 0.08;
                p.vy += (p.ty + breatheY - p.y) * 0.08;
                p.vx *= 0.82;
                p.vy *= 0.82;
                p.x += p.vx;
                p.y += p.vy;
            } else {
                p.x = p.tx;
                p.y = p.ty;
            }

            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }

        if (!prefersReducedMotion) {
            requestAnimationFrame(render);
        }
    }

    render();
}
