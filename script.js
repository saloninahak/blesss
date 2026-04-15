(() => {

    const input    = document.getElementById('input');
    const entries  = document.getElementById('entries');
    const dateEl   = document.getElementById('date');
    const greeting = document.getElementById('greeting');
    const countEl  = document.getElementById('count');
    const toggle   = document.getElementById('toggle');
    const themeMeta = document.getElementById('theme-color');
    const canvas   = document.getElementById('sparkle');
    const ctx      = canvas.getContext('2d');

    const KEY = 'bless';
    const DAY = 86400000;

    /* ── prompts ── */

    const prompts = [
        'what are you grateful for?',
        'what made you smile today?',
        'one thing that made you happy?',
        'who brightened your day?',
        'what beauty did you notice?',
        'what are you thankful for?',
        'what made your heart full?',
        'what small joy did you find?',
        'what moment felt like magic?',
        'what kindness did you witness?',
    ];

    let pi = Math.floor(Math.random() * prompts.length);
    input.placeholder = prompts[pi];

    /* ── milestones — dopamine hits ── */

    const milestones = {
        1:  'your first blessing ✦',
        3:  'three blessings — you\'re glowing',
        5:  'five. you see the world beautifully',
        7:  'seven blessings — what a day',
        10: 'ten. you are made of gratitude ✦',
        15: 'fifteen — the world is brighter because of you',
        20: 'twenty blessings. extraordinary.',
    };

    function showMilestone(count) {
        const msg = milestones[count];
        if (!msg) return;

        const el = document.createElement('div');
        el.className = 'milestone';
        el.textContent = msg;
        document.body.appendChild(el);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => el.classList.add('show'));
        });

        setTimeout(() => {
            el.classList.remove('show');
            setTimeout(() => el.remove(), 600);
        }, 2800);
    }

    /* ── sparkles ── */

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let particles = [];

    function spawnSparkles(x, y, count = 6) {
        for (let i = 0; i < count; i++) {
            particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 2.5,
                vy: -Math.random() * 2.5 - 0.5,
                life: 1,
                decay: 0.015 + Math.random() * 0.01,
                size: 1.5 + Math.random() * 2,
            });
        }
        if (particles.length === count) animateSparkles();
    }

    function animateSparkles() {
        if (particles.length === 0) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles = particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.02; // gentle gravity
            p.life -= p.decay;

            if (p.life <= 0) return false;

            ctx.save();
            ctx.globalAlpha = p.life * 0.7;
            ctx.fillStyle = '#c4a882';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            return true;
        });

        if (particles.length > 0) {
            requestAnimationFrame(animateSparkles);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    /* ── date & greeting ── */

    const now = new Date();
    const h = now.getHours();

    dateEl.textContent = now
        .toLocaleDateString('en-us', { weekday: 'long', month: 'long', day: 'numeric' })
        .toLowerCase();

    if (h >= 5 && h < 12)       greeting.textContent = 'good morning';
    else if (h >= 12 && h < 17) greeting.textContent = 'good afternoon';
    else if (h >= 17 && h < 21) greeting.textContent = 'good evening';
    else                        greeting.textContent = 'good night';

    /* ── theme ── */

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        themeMeta.content = theme === 'dark' ? '#111110' : '#faf9f7';
    }

    const saved = localStorage.getItem('bless_theme');
    if (saved) {
        applyTheme(saved);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        applyTheme('dark');
    }

    toggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem('bless_theme', next);
    });

    /* ── staggered reveal ── */

    document.querySelectorAll('.reveal').forEach((el, i) => {
        setTimeout(() => el.classList.add('show'), 200 + i * 350);
    });

    /* ── storage ── */

    function load() {
        try {
            const raw = localStorage.getItem(KEY);
            if (!raw) return [];
            return JSON.parse(raw).filter(e => Date.now() - e.t < DAY);
        } catch { return []; }
    }

    function save(list) {
        try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
    }

    /* ── time ago ── */

    function ago(ts) {
        const s = Math.floor((Date.now() - ts) / 1000);
        if (s < 60) return 'just now';
        const m = Math.floor(s / 60);
        if (m < 60) return m + 'm ago';
        const hr = Math.floor(m / 60);
        return hr + 'h ago';
    }

    /* ── create entry element ── */

    function createEntry(text, timestamp, opacity, isFresh) {
        const el = document.createElement('div');
        el.className = 'entry' + (isFresh ? ' fresh' : '');
        el.dataset.time = timestamp;

        const textSpan = document.createElement('span');
        textSpan.className = 'entry-text';
        textSpan.textContent = text;
        el.appendChild(textSpan);

        const time = document.createElement('span');
        time.className = 'entry-time';
        time.textContent = ago(timestamp);
        el.appendChild(time);

        el._targetOpacity = opacity;
        return el;
    }

    /* ── empty state ── */

    function showEmptyState() {
        let empty = entries.querySelector('.empty-state');
        if (!empty) {
            empty = document.createElement('p');
            empty.className = 'empty-state';
            empty.textContent = 'your blessings will appear here';
            entries.appendChild(empty);
        }
        setTimeout(() => empty.classList.add('visible'), 1600);
    }

    function hideEmptyState() {
        const empty = entries.querySelector('.empty-state');
        if (empty) {
            empty.classList.remove('visible');
            setTimeout(() => empty.remove(), 500);
        }
    }

    /* ── update count ── */

    function updateCount(animate) {
        const list = load();
        if (list.length === 0) {
            countEl.classList.remove('visible');
            showEmptyState();
        } else {
            hideEmptyState();
            countEl.textContent = list.length === 1
                ? '1 blessing counted'
                : list.length + ' blessings counted';
            countEl.classList.add('visible');

            if (animate) {
                countEl.classList.remove('pulse-count');
                void countEl.offsetWidth; // force reflow
                countEl.classList.add('pulse-count');
            }
        }
    }

    /* ── render saved entries ── */

    function render() {
        const list = load();
        save(list);

        list.forEach((item, i) => {
            const freshness = 1 - ((Date.now() - item.t) / DAY);
            const opacity = (0.35 + freshness * 0.5).toFixed(2);
            const el = createEntry(item.text, item.t, opacity, false);
            entries.appendChild(el);

            setTimeout(() => {
                el.style.opacity = opacity;
                el.classList.add('show');
            }, 1400 + i * 120);
        });

        updateCount(false);
    }

    /* ── add new entry ── */

    function add(text) {
        const list = load();
        const t = Date.now();
        list.unshift({ text, t });
        save(list);

        hideEmptyState();

        const el = createEntry(text, t, '0.85', true);
        entries.prepend(el);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                el.style.opacity = '0.85';
                el.classList.add('show');
            });
        });

        updateCount(true);

        // sparkles from the input area
        const inputRect = input.getBoundingClientRect();
        spawnSparkles(
            inputRect.left + inputRect.width * 0.5,
            inputRect.top + inputRect.height * 0.5,
            8
        );

        // milestone check
        showMilestone(list.length);
    }

    /* ── input ── */

    input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && input.value.trim()) {
            add(input.value.trim().toLowerCase());
            input.value = '';

            pi = (pi + 1) % prompts.length;
            input.placeholder = prompts[pi];
        }
    });

    /* ── cycle prompts ── */

    setInterval(() => {
        if (document.activeElement === input && input.value) return;
        input.classList.add('cycling');
        setTimeout(() => {
            pi = (pi + 1) % prompts.length;
            input.placeholder = prompts[pi];
            input.classList.remove('cycling');
        }, 500);
    }, 8000);

    /* ── update timestamps every minute ── */

    setInterval(() => {
        entries.querySelectorAll('.entry').forEach(el => {
            const t = parseInt(el.dataset.time);
            if (t) {
                const timeEl = el.querySelector('.entry-time');
                if (timeEl) timeEl.textContent = ago(t);
            }
        });
    }, 60000);

    /* ── auto-focus input on any key press ── */

    document.addEventListener('keydown', e => {
        if (
            document.activeElement !== input &&
            !e.ctrlKey && !e.metaKey && !e.altKey &&
            e.key.length === 1
        ) {
            input.focus();
        }
    });

    /* ── init ── */

    render();

})();
