// --- BARRA DE CARGA (SOLO SI TARDA > 350ms O ARRANCA) ---
const loadingBar = document.getElementById("loading-bar");
const loadingFill = document.getElementById("loading-fill");
const loadingText = document.getElementById("loading-text");
let progress = 12;

const showDelay = setTimeout(() => {
    loadingBar?.classList.add("active");
}, 350);

const progressTimer = setInterval(() => {
    progress = Math.min(92, progress + Math.random() * 16);
    if (loadingFill) loadingFill.style.transform = `scaleX(${progress / 100})`;
    if (loadingText) loadingText.textContent = `Cargando escena invernal... ${Math.round(progress)}%`;
}, 220);

function finishLoading() {
    clearTimeout(showDelay);
    clearInterval(progressTimer);
    if (loadingFill) loadingFill.style.transform = "scaleX(1)";
    if (loadingText) loadingText.textContent = "Listo ❄️ 100%";
    setTimeout(() => loadingBar?.classList.remove("active"), 260);
}

window.addEventListener("load", finishLoading);
setTimeout(finishLoading, 9500);

// --- CONTRASEÑA ---
const CORRECT_PASS = "310826";

function checkPassword() {
    const input = document.getElementById("pass-input");
    const errorEl = document.getElementById("pass-error");
    const overlay = document.getElementById("password-overlay");
    const card = overlay?.querySelector(".password-card");
    if (!input || !overlay) return;

    if (input.value.trim() === CORRECT_PASS) {
        overlay.classList.add("hidden");
        if (errorEl) errorEl.textContent = "";
        if (window.gsap) {
            gsap.from(".catalog-card", { y: 26, opacity: 0, stagger: 0.1, duration: 0.65, ease: "power3.out" });
        }
    } else {
        if (errorEl) errorEl.textContent = "Contraseña incorrecta 😾";
        input.value = "";
        input.focus();
        if (card && window.gsap) {
            gsap.fromTo(card, { x: -10 }, { x: 0, duration: 0.35, ease: "elastic.out(1, 0.35)" });
        }
    }
}

document.getElementById("pass-submit")?.addEventListener("click", checkPassword);
document.getElementById("pass-input")?.addEventListener("keydown", e => {
    if (e.key === "Enter") checkPassword();
});

// --- NAVEGACIÓN CON BARRA DE CARGA ---
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", e => {
        e.preventDefault();
        const url = link.getAttribute("href");
        if (loadingFill) loadingFill.style.transform = "scaleX(0.65)";
        if (loadingText) loadingText.textContent = "Abriendo cápsula...";
        loadingBar?.classList.add("active");
        setTimeout(() => { window.location.href = url; }, 450);
    });
});

// --- CONTADOR ---
const startDate = new Date("2025-08-31T00:00:00");
function updateCounter() {
    const el = document.getElementById("time-counter");
    if (!el) return;
    const diff = Math.max(0, new Date() - startDate);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);
    el.innerHTML = `❄️ <b>${d}</b>d <b>${h}</b>h <b>${m}</b>m <b>${s}</b>s juntos 🎄`;
}
setInterval(updateCounter, 1000);
updateCounter();

// --- TILT 3D EN TARJETAS ---
document.querySelectorAll("[data-tilt]").forEach(card => {
    card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -12;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 14;
        card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
    });
    card.addEventListener("mouseleave", () => {
        card.style.transform = "";
    });
});

// --- MUÑECO INTERACTIVO (NIEVE + EXPLOSIÓN TOTEM 😾) ---
const SNOWMAN_STORAGE_KEY = "her_lobby_snowman_exploded_v1";
const snowmanBtn = document.getElementById("snowman-btn");
let snowmanHits = 0;

if (snowmanBtn && localStorage.getItem(SNOWMAN_STORAGE_KEY) === "1") {
    snowmanBtn.classList.add("exploded");
}

function triggerTotemAnimation() {
    const totem = document.createElement("div");
    totem.className = "totem-pop";
    totem.textContent = "😾";
    document.body.appendChild(totem);

    // Chispas doradas/verdes estilo tótem
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    spawnBurst(cx, cy, ["✨", "💛", "❄️", "😾"]);

    setTimeout(() => {
        totem.remove();
        localStorage.setItem(SNOWMAN_STORAGE_KEY, "1");
        snowmanBtn?.classList.add("exploded");
    }, 1780);
}

snowmanBtn?.addEventListener("click", e => {
    if (localStorage.getItem(SNOWMAN_STORAGE_KEY) === "1") return;

    snowmanHits += 1;
    snowmanBtn.classList.remove("hit");
    void snowmanBtn.offsetWidth;
    snowmanBtn.classList.add("hit");
    setTimeout(() => snowmanBtn.classList.remove("hit"), 180);

    // Suelta nieve en cada golpe
    spawnBurst(e.clientX, e.clientY, ["❄️", "❅", "❆", "🌨️"]);

    if (snowmanHits >= 3) {
        spawnBurst(e.clientX, e.clientY, ["💥", "❄️", "❄️", "❄️"]);
        snowmanBtn.classList.add("exploded");
        triggerTotemAnimation();
    }
});

// --- PARTÍCULAS AL TOCAR ---
function spawnBurst(x, y, pool) {
    for (let i = 0; i < 4; i++) {
        const el = document.createElement("div");
        el.className = "burst-particle";
        el.textContent = pool[Math.floor(Math.random() * pool.length)];
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        document.body.appendChild(el);
        if (window.gsap) {
            gsap.to(el, {
                x: (Math.random() - 0.5) * 110,
                y: -85 - Math.random() * 55,
                scale: 1.25,
                opacity: 0,
                duration: 1.05,
                ease: "power2.out",
                onComplete: () => el.remove(),
            });
        } else {
            setTimeout(() => el.remove(), 1000);
        }
    }
}

window.addEventListener("click", e => {
    if (e.target.closest("#password-overlay, #snowman-btn")) return;
    spawnBurst(e.clientX, e.clientY, ["❄️", "💗", "🎄", "✨"]);
});

// --- THREE.JS NIEVE 3D ---
(function initThreeSnow() {
    const canvas = document.getElementById("three-snow");
    if (!canvas || !window.THREE) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 16;

    const count = 420;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 34;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 26;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
        speeds[i] = 0.02 + Math.random() * 0.045;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
        color: 0xe0f2fe,
        size: 0.16,
        transparent: true,
        opacity: 0.72,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function render() {
        const pos = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
            pos[i * 3 + 1] -= speeds[i];
            pos[i * 3] += Math.sin(performance.now() * 0.0007 + i) * 0.008;
            if (pos[i * 3 + 1] < -13) pos[i * 3 + 1] = 13;
        }
        geo.attributes.position.needsUpdate = true;
        renderer.render(scene, camera);
        requestAnimationFrame(render);
    }
    render();
})();

// --- COPOS 2D NITIDOS ---
(function initFlakes2D() {
    const canvas = document.getElementById("flake-canvas");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let flakes = [];
    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const n = window.innerWidth < 680 ? 18 : 34;
        flakes = Array.from({ length: n }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: 10 + Math.random() * 10,
            vy: 0.7 + Math.random() * 1.1,
            drift: Math.random() * Math.PI * 2,
            alpha: 0.25 + Math.random() * 0.45,
        }));
    };
    resize();
    window.addEventListener("resize", resize);

    function loop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const f of flakes) {
            f.y += f.vy;
            f.drift += 0.015;
            f.x += Math.sin(f.drift) * 0.55;
            if (f.y > canvas.height + 24) {
                f.y = -24;
                f.x = Math.random() * canvas.width;
            }
            ctx.save();
            ctx.globalAlpha = f.alpha;
            ctx.font = `${f.size}px sans-serif`;
            ctx.fillStyle = "#bae6fd";
            ctx.fillText("❄", f.x, f.y);
            ctx.restore();
        }
        requestAnimationFrame(loop);
    }
    loop();
})();