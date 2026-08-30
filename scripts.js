// ANIMACIÓN DE TRANSICIÓN AL ELEGIR UNA SECCIÓN DEL LOBBY
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function (e) {
        e.preventDefault();
        const targetUrl = this.getAttribute("href");

        // Animación de salida en el Lobby
        document.body.style.transition = "opacity 0.6s ease, transform 0.6s ease";
        document.body.style.opacity = "0";
        document.body.style.transform = "scale(0.98)";

        setTimeout(() => {
            window.location.href = targetUrl;
        }, 600);
    });
});

// LÓGICA DE CONTRASEÑA DEL LOBBY
const CORRECT_PASS = "310826"; // Cambia esta contraseña por la tuya

function checkPassword() {
    const input = document.getElementById("pass-input").value;
    const errorMsg = document.getElementById("pass-error");

    if (input === CORRECT_PASS) {
        document.getElementById("password-overlay").classList.add("hidden");
    } else {
        errorMsg.textContent = "Contraseña incorrecta 😾";
        document.getElementById("pass-input").value = "";
    }
}

// --- CONTADOR DE TIEMPO JUNTOS ---
const startDate = new Date("2025-08-31T00:00:00");

function updateCounter() {
    const counterEl = document.getElementById("time-counter");
    if (!counterEl) return;

    const now = new Date();
    const diff = now - startDate;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    counterEl.innerHTML = `⏳ <b>${days}</b>d <b>${hours}</b>h <b>${minutes}</b>m <b>${seconds}</b>s juntos 💗`;
}

setInterval(updateCounter, 1000);
document.addEventListener("DOMContentLoaded", updateCounter);
