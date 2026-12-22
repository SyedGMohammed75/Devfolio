/* Effects adapted from 21st.dev library components:
   Skeleton Swap (#23557), Keyframery Menu (#51732), Ripple Distortion (#7753),
   Particle Canvas (#53536), Morphing Dialog (#25363), X Morphing Heart (#52759),
   Ripple Buttons "sonar" (#26809), Spotlight Card (#47560), Card Spotlight (#986),
   Helix Scroll Gallery (#53852), Circular Theme Reveal (#35718), Theme Switch (#50199). */
(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

    const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

    document.addEventListener('DOMContentLoaded', () => {
        initSkeletonHandoff();
        initOriginMenu();
        initLiquidDistortion();
        initParticlePortrait();
        initExpandingCards();
        initLiquidHeart();
        initPulseConfirm();
        initSpotlights();
        initSpiralGallery();
    });

    /* Skeleton Handoff — skeleton bars crossfade into the real image with zero layout shift */
    function initSkeletonHandoff() {
        document.querySelectorAll('[data-skeleton]').forEach((frame) => {
            const img = frame.querySelector('img');
            if (!img) return;
            const done = () => frame.classList.add('is-loaded');
            if (img.complete && img.naturalWidth) {
                requestAnimationFrame(done);
            } else {
                img.addEventListener('load', done, { once: true });
                img.addEventListener('error', done, { once: true });
            }
        });
    }

    /* Origin Aware Menu — mobile sheet unfolds from the hamburger, rows cascade */
    function initOriginMenu() {
        const hamburger = document.querySelector('.hamburger');
        const menu = document.querySelector('.nav-links');
        if (!hamburger || !menu) return;
        menu.querySelectorAll('a').forEach((link, i) => link.style.setProperty('--i', i));
        const setOrigin = () => {
            const m = menu.getBoundingClientRect();
            const h = hamburger.getBoundingClientRect();
            menu.style.setProperty('--origin-x', `${h.left + h.width / 2 - m.left}px`);
            menu.style.setProperty('--origin-y', `${h.top + h.height / 2 - m.top}px`);
        };
        hamburger.addEventListener('pointerdown', setOrigin);
        hamburger.addEventListener('keydown', setOrigin);
        window.addEventListener('resize', setOrigin);
        setOrigin();
    }

    /* Liquid Distortion — SVG turbulence displacement driven by pointer velocity */
    function initLiquidDistortion() {
        const filter = document.getElementById('liquid-filter');
        if (!filter || reduceMotion || !finePointer) return;
        const turbulence = filter.querySelector('feTurbulence');
        const displacement = filter.querySelector('feDisplacementMap');

        document.querySelectorAll('[data-liquid]').forEach((frame) => {
            const target = frame.querySelector('img');
            if (!target) return;
            let scale = 0;
            let goal = 0;
            let last = null;
            let frameId = 0;
            let hovering = false;
            let phase = 0;

            const loop = () => {
                scale += (goal - scale) * 0.12;
                goal *= 0.9;
                phase += 0.004;
                turbulence.setAttribute('baseFrequency', `${(0.011 + Math.sin(phase) * 0.002).toFixed(4)} ${(0.017 + Math.cos(phase) * 0.003).toFixed(4)}`);
                displacement.setAttribute('scale', scale.toFixed(2));
                if (!hovering && scale < 0.15) {
                    target.style.filter = '';
                    displacement.setAttribute('scale', '0');
                    frameId = 0;
                    return;
                }
                frameId = requestAnimationFrame(loop);
            };

            frame.addEventListener('pointerenter', (event) => {
                hovering = true;
                last = { x: event.clientX, y: event.clientY };
                target.style.filter = 'url(#liquid-filter)';
                goal = 10;
                if (!frameId) frameId = requestAnimationFrame(loop);
            });
            frame.addEventListener('pointermove', (event) => {
                if (!last) return;
                const speed = Math.hypot(event.clientX - last.x, event.clientY - last.y);
                last = { x: event.clientX, y: event.clientY };
                goal = Math.min(34, goal + speed * 0.9);
            });
            frame.addEventListener('pointerleave', () => {
                hovering = false;
                last = null;
            });
        });
    }

    /* Particle Portrait — particles assemble into initials and scatter from the cursor */
    function initParticlePortrait() {
        const canvas = document.getElementById('particle-portrait');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const word = canvas.dataset.text || 'SG';
        let particles = [];
        let width = 0;
        let height = 0;
        let dpr = 1;
        let running = false;
        let visible = true;
        let frameId = 0;
        const pointer = { x: -9999, y: -9999 };
        let colors = { primary: '', ink: '' };

        const readColors = () => {
            colors = { primary: cssVar('--primary'), ink: cssVar('--foreground') };
        };

        const build = () => {
            const rect = canvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const off = document.createElement('canvas');
            off.width = Math.round(width);
            off.height = Math.round(height);
            const octx = off.getContext('2d');
            const fontSize = Math.min(height * 0.78, width / (word.length * 0.62));
            octx.fillStyle = '#000';
            octx.textAlign = 'center';
            octx.textBaseline = 'middle';
            octx.font = `700 ${fontSize}px "Noto Serif", Georgia, serif`;
            octx.fillText(word, width / 2, height / 2 + fontSize * 0.04);

            const gap = width < 360 ? 5 : 6;
            const data = octx.getImageData(0, 0, off.width, off.height).data;
            const previous = particles;
            particles = [];
            for (let y = 0; y < off.height; y += gap) {
                for (let x = 0; x < off.width; x += gap) {
                    if (data[(y * off.width + x) * 4 + 3] > 128) {
                        const old = previous[particles.length];
                        particles.push({
                            hx: x,
                            hy: y,
                            x: old ? old.x : Math.random() * width,
                            y: old ? old.y : Math.random() * height,
                            vx: 0,
                            vy: 0,
                            accent: Math.random() < 0.42,
                            r: Math.random() * 0.8 + 1.1,
                        });
                    }
                }
            }
            if (reduceMotion) {
                particles.forEach((p) => { p.x = p.hx; p.y = p.hy; });
                draw();
            }
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = colors.ink;
            ctx.globalAlpha = 0.55;
            ctx.beginPath();
            particles.forEach((p) => { if (!p.accent) { ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); } });
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.fillStyle = colors.primary;
            ctx.beginPath();
            particles.forEach((p) => { if (p.accent) { ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); } });
            ctx.fill();
        };

        const step = () => {
            const radius = 80;
            particles.forEach((p) => {
                const dx = p.x - pointer.x;
                const dy = p.y - pointer.y;
                const dist = Math.hypot(dx, dy);
                if (dist < radius && dist > 0.01) {
                    const force = (1 - dist / radius) * 5;
                    p.vx += (dx / dist) * force;
                    p.vy += (dy / dist) * force;
                }
                p.vx += (p.hx - p.x) * 0.045;
                p.vy += (p.hy - p.y) * 0.045;
                p.vx *= 0.82;
                p.vy *= 0.82;
                p.x += p.vx;
                p.y += p.vy;
            });
            draw();
            frameId = running && visible ? requestAnimationFrame(step) : 0;
        };

        const start = () => {
            if (reduceMotion || frameId) return;
            running = true;
            frameId = requestAnimationFrame(step);
        };

        readColors();
        const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        ready.then(() => { build(); start(); });

        new ResizeObserver(() => build()).observe(canvas);
        new MutationObserver(() => { readColors(); if (reduceMotion) draw(); })
            .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                if (visible) start();
            }).observe(canvas);
        }

        const host = canvas.parentElement;
        host.addEventListener('pointermove', (event) => {
            const rect = canvas.getBoundingClientRect();
            pointer.x = event.clientX - rect.left;
            pointer.y = event.clientY - rect.top;
        });
        host.addEventListener('pointerleave', () => { pointer.x = -9999; pointer.y = -9999; });
    }

    /* Expanding Element — featured card morphs into a detail dialog (FLIP) */
    const HIGHLIGHTS = {
        ShieldAI: 'Sub-2s AI latency, concurrent webhooks, automated APScheduler payouts across 3 rain tiers (INR 150/250/400), and structured error logging.',
        AccessLocal: 'Integrated Assistive Suite with TTS, hands-free voice commands, dictation, dwell auto-click, dyslexia mode, high contrast, and color-blindness filters.',
        'UrbanFlow AI': 'Live benchmarking of A*, UCS, Greedy Best-First, BFS, and DFS alongside CSPTrafficFilter domain pruning, congestion control, and emergency preemption.',
        SeaSentinel: 'Outperformed six baseline classifiers, reaching 92.58% accuracy, 97.62% recall, and 97.97% ROC-AUC, paired with an offline interactive dashboard.',
        Roomify: 'Includes interior style presets, custom architectural notes, persistent KV project storage, and an interactive before/after comparison slider.',
        KnapSolve: '0/1 Knapsack at O(nW) complexity with full backtracking, 5-factor Dynamic Value ranking formula, and a custom dashboard with efficiency scoring.',
    };

    function initExpandingCards() {
        const cards = document.querySelectorAll('[data-expand-grid] > .project-card');
        if (!cards.length) return;

        const dialog = document.createElement('dialog');
        dialog.className = 'project-dialog';
        dialog.setAttribute('aria-labelledby', 'project-dialog-title');
        dialog.innerHTML = `
            <div class="project-dialog-panel glass">
                <button type="button" class="project-dialog-close" aria-label="Close details">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
                </button>
                <div class="project-dialog-body"></div>
            </div>`;
        document.body.appendChild(dialog);
        const panel = dialog.querySelector('.project-dialog-panel');
        const body = dialog.querySelector('.project-dialog-body');
        let sourceCard = null;
        let closing = false;

        const flipFrom = (rect) => {
            const target = panel.getBoundingClientRect();
            const dx = rect.left - target.left;
            const dy = rect.top - target.top;
            const sx = rect.width / target.width;
            const sy = rect.height / target.height;
            return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
        };

        const open = (card) => {
            sourceCard = card;
            const title = card.querySelector('h3')?.textContent.trim() || '';
            const content = card.querySelector('.project-content').cloneNode(true);
            content.querySelector('.expand-open')?.remove();
            const heading = content.querySelector('h3');
            if (heading) heading.id = 'project-dialog-title';
            if (HIGHLIGHTS[title]) {
                const block = document.createElement('div');
                block.className = 'project-dialog-highlight';
                block.innerHTML = '<span>Highlights</span>';
                const text = document.createElement('p');
                text.textContent = HIGHLIGHTS[title];
                block.appendChild(text);
                content.querySelector('.project-links')?.before(block);
            }
            body.replaceChildren(content);
            const rect = card.getBoundingClientRect();
            dialog.showModal();
            card.classList.add('is-source');
            if (reduceMotion) return;
            panel.animate(
                [{ transform: flipFrom(rect), transformOrigin: 'top left' }, { transform: 'none', transformOrigin: 'top left' }],
                { duration: 360, easing: EASE }
            );
            body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 120, easing: 'linear', fill: 'backwards' });
            dialog.animate([{ backgroundColor: 'transparent' }, { backgroundColor: getComputedStyle(dialog).backgroundColor }], { duration: 300 });
        };

        const close = () => {
            if (closing || !dialog.open) return;
            const card = sourceCard;
            const finish = () => {
                dialog.close();
                card?.classList.remove('is-source');
                card?.querySelector('.expand-open')?.focus();
                closing = false;
            };
            if (reduceMotion || !card) { finish(); return; }
            closing = true;
            body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
            const anim = panel.animate(
                [{ transform: 'none', transformOrigin: 'top left' }, { transform: flipFrom(card.getBoundingClientRect()), transformOrigin: 'top left' }],
                { duration: 300, easing: EASE }
            );
            anim.onfinish = () => {
                body.getAnimations().forEach((a) => a.cancel());
                finish();
            };
        };

        cards.forEach((card) => {
            const links = card.querySelector('.project-links');
            if (!links) return;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'project-link expand-open';
            button.textContent = 'Details';
            button.setAttribute('aria-haspopup', 'dialog');
            button.addEventListener('click', () => open(card));
            links.appendChild(button);
        });

        dialog.querySelector('.project-dialog-close').addEventListener('click', close);
        dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
        dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
    }

    /* Pulse To Confirm — sonar ring on successful actions */
    function pulse(el) {
        el.classList.remove('pulse-confirm');
        void el.offsetWidth;
        el.classList.add('pulse-confirm');
        el.addEventListener('animationend', () => el.classList.remove('pulse-confirm'), { once: true });
    }

    function initPulseConfirm() {
        document.querySelectorAll('.hold-confirm, .progress-confirm').forEach((button) => {
            let wasDone = false;
            new MutationObserver(() => {
                const done = button.classList.contains('is-done');
                if (done && !wasDone) pulse(button);
                wasDone = done;
            }).observe(button, { attributes: true, attributeFilter: ['class'] });
        });
    }

    function initSpotlights() {
        const cards = document.querySelectorAll('.project-card, .service-card, .experience-card');
        if (reduceMotion || !finePointer || !cards.length) return;

        cards.forEach((card) => {
            card.classList.add(card.matches('.project-card') ? 'spotlight-card' : 'card-spotlight');
            let x = 0;
            let y = 0;
            let targetX = 0;
            let targetY = 0;
            let opacity = 0;
            let targetOpacity = 0;
            let frameId = 0;

            const render = () => {
                x += (targetX - x) * 0.2;
                y += (targetY - y) * 0.2;
                opacity += (targetOpacity - opacity) * 0.18;
                card.style.setProperty('--spotlight-x', `${x}px`);
                card.style.setProperty('--spotlight-y', `${y}px`);
                card.style.setProperty('--spotlight-opacity', opacity.toFixed(3));
                if (Math.abs(targetOpacity - opacity) > 0.01 || opacity > 0.01) {
                    frameId = requestAnimationFrame(render);
                } else {
                    frameId = 0;
                }
            };

            const place = (event) => {
                const rect = card.getBoundingClientRect();
                targetX = event.clientX - rect.left;
                targetY = event.clientY - rect.top;
                targetOpacity = 1;
                if (!frameId) frameId = requestAnimationFrame(render);
            };

            card.addEventListener('pointerenter', place);
            card.addEventListener('pointermove', place);
            card.addEventListener('pointerleave', () => {
                targetOpacity = 0;
                if (!frameId) frameId = requestAnimationFrame(render);
            });
        });
    }

    /* Liquid Heart — liquid rises inside the heart, then pulses */
    function initLiquidHeart() {
        document.querySelectorAll('.heart-btn').forEach((button) => {
            const label = button.querySelector('.heart-label');
            button.addEventListener('click', () => {
                const liked = button.getAttribute('aria-pressed') !== 'true';
                button.setAttribute('aria-pressed', liked ? 'true' : 'false');
                if (label) label.textContent = liked ? 'Thanks for the love' : 'Appreciate this work';
                button.classList.remove('is-squish');
                void button.offsetWidth;
                button.classList.add('is-squish');
                if (!liked) return;
                pulse(button);
            });
        });
    }

    /* Spiral Gallery — Helix Scroll Gallery layout and scroll model */
    function initSpiralGallery() {
        const stage = document.getElementById('spiral-stage');
        const helix = document.getElementById('spiral');
        if (!stage || !helix) return;
        const cards = [...document.querySelectorAll('.projects-grid .project-card')];
        if (!cards.length) return;

        const tiles = cards.map((card, i) => {
            const title = card.querySelector('h3')?.textContent.trim() || `Project ${i + 1}`;
            const tech = (card.querySelector('.project-tech')?.textContent || '').split('|')[0].trim();
            if (!card.id) card.id = `project-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
            const tile = document.createElement('a');
            tile.className = 'spiral-tile';
            tile.href = `#${card.id}`;
            tile.innerHTML = '<span class="spiral-index"></span><span class="spiral-title"></span><span class="spiral-tech"></span>';
            tile.querySelector('.spiral-index').textContent = String(i + 1).padStart(2, '0');
            tile.querySelector('.spiral-title').textContent = title;
            tile.querySelector('.spiral-tech').textContent = tech;
            tile.addEventListener('click', (event) => {
                event.preventDefault();
                window.__resetProjectFilters?.();
                requestAnimationFrame(() => {
                    card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
                    card.classList.remove('is-flash');
                    void card.offsetWidth;
                    card.classList.add('is-flash');
                });
            });
            helix.appendChild(tile);
            return tile;
        });

        const mid = (tiles.length - 1) / 2;
        const stepAngle = tiles.length > 12 ? 34 : 40;
        let radius = 240;
        let stepY = 28;
        let rotation = 0;
        let targetRotation = 0;
        let frameId = 0;

        const measure = () => {
            const width = stage.clientWidth;
            radius = Math.max(145, Math.min(275, width * 0.28));
            stepY = width < 540 ? 23 : 30;
        };

        const updateTarget = () => {
            const rect = stage.getBoundingClientRect();
            const travel = Math.max(window.innerHeight, rect.height);
            const progress = Math.max(-0.35, Math.min(1.35, (window.innerHeight - rect.top) / (window.innerHeight + travel)));
            targetRotation = progress * 300;
        };

        const render = () => {
            const distance = targetRotation - rotation;
            rotation += reduceMotion ? distance : distance * 0.12;
            tiles.forEach((tile, i) => {
                const angle = i * stepAngle - rotation;
                const radians = angle * Math.PI / 180;
                const facing = Math.cos(radians);
                const depth = (facing + 1) / 2;
                tile.style.transform = `translate(-50%, -50%) translateY(${(i - mid) * stepY}px) rotateY(${angle}deg) translateZ(${radius}px)`;
                tile.style.opacity = (0.3 + depth * 0.7).toFixed(3);
                tile.style.zIndex = String(Math.round(depth * 1000));
                tile.classList.toggle('is-front', facing > 0.82);
                tile.tabIndex = facing > 0.18 ? 0 : -1;
            });
            if (!reduceMotion && Math.abs(distance) > 0.08) frameId = requestAnimationFrame(render);
            else frameId = 0;
        };

        const requestRender = () => {
            updateTarget();
            if (!frameId) frameId = requestAnimationFrame(render);
        };

        measure();
        requestRender();
        window.addEventListener('resize', () => { measure(); requestRender(); });
        window.addEventListener('scroll', requestRender, { passive: true });
    }
})();
