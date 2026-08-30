// ==========================================
// 1. CONFIGURACIÓN DEL MENSAJE DE DESBLOQUEO
// ==========================================
const TEXTO_DESBLOQUEO = `bueno mi vida

ya pasó un año entero desde que empezó todo entre nosotros. hemos pasado por muchísimas cosas, momentos bonitos, risas, días buenos y también sus días difíciles, estresantes, agobiantes, fulminantes, cansantes (ni sé si existe esa mierda pero ahi ta), estresantes x2... y felicidades, eres parte de todo eso :p

pero ajá, ya sinceramente este año a tu lado ha sido el año mas feliz de mi vida,y es uno de los pocos años que estoy seguro que no voy a olvidar nunca, a pesar de todo eso qs, t amo mucho mi vida💗, y eso es algo que no va a cambiar por nada del mundo💗, aunque al final creo que no soy la otra parte de tu "hilo rojo"`;

// ==========================================
// 2. ESTADO DEL SISTEMA Y COMANDOS
// ==========================================
const SECUENCIA_CORRECTA = ["start_protocol", "override_system", "unlock_core"];
let progresoComandos = [];
let terminalCompletada = false;

// ==========================================
// 3. PLAYLIST Y ESTADO DE MÚSICA
// ==========================================
const playlist = [
    { title: "Deyco - Alas Rotas", src: "HerMusic/Alas Rotas.mp3" },
    { title: "Billie Eilish - BIRDS OF A FEATHER", src: "HerMusic/Billie Eilish - BIRDS OF A FEATHER.mp3" },
    { title: "Her's - Harvey", src: "HerMusic/Her's - Harvey.mp3" },
    { title: "Milo j - M.A.I", src: "HerMusic/M.A.I - Milo j.mp3" },
    { title: "Milo j - A VOS", src: "HerMusic/Milo j - A VOS.mp3" },
    { title: "Milo j - DESEO PERDER (INTERLUDIO)", src: "HerMusic/Milo j - DESEO PERDER (INTERLUDIO).mp3" },
    { title: "Mitski - MY LOVE MINE ALL MINE", src: "HerMusic/Mitski - MY LOVE MINE ALL MINE.mp3" },
    { title: "Álvaro Díaz - Reina Pepiada", src: "HerMusic/Reina Pepiada.mp3" },
    { title: "The Marías - Cariño", src: "HerMusic/The Marías - Cariño.mp3" },
];
let currentSongIndex = 0;

// Mezcla el orden de la lista aleatoriamente (Algoritmo Fisher-Yates)
function shufflePlaylist(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// ==========================================
// 4. SISTEMA DE ARRASTRE (DRAG & DROP)
// ==========================================
function makeElementDraggable(element, handle) {
    let pos1 = 0,
        pos2 = 0,
        pos3 = 0,
        pos4 = 0;
    const dragTarget = handle || element;

    dragTarget.style.cursor = "move";
    dragTarget.onmousedown = dragMouseDown;

    function dragMouseDown(e) {
        e = e || window.event;
        e.preventDefault();

        if (element.classList.contains("window")) {
            document.querySelectorAll(".window").forEach(w => (w.style.zIndex = "20"));
            element.style.zIndex = "30";
        }

        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
        e = e || window.event;
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;

        element.style.top = element.offsetTop - pos2 + "px";
        element.style.left = element.offsetLeft - pos1 + "px";
    }

    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

function initDraggables() {
    document.querySelectorAll(".window").forEach(win => {
        const header = win.querySelector(".window-header");
        if (header) {
            makeElementDraggable(win, header);
        } else {
            makeElementDraggable(win);
        }
    });

    document.querySelectorAll(".sticky-hint").forEach(hint => {
        makeElementDraggable(hint);
    });
}

// ==========================================
// 5. CONTROL DE VENTANAS Y RELOJ
// ==========================================
function openWindow(windowId) {
    const win = document.getElementById(windowId);
    if (win) {
        win.classList.remove("hidden");
        document.querySelectorAll(".window").forEach(w => (w.style.zIndex = "20"));
        win.style.zIndex = "30";

        if (windowId === "win-terminal") {
            resetTerminalLogs();
            const input = document.getElementById("terminal-input");
            if (input) setTimeout(() => input.focus(), 100);
        }

        if (windowId === "win-music" && playlist.length > 0) {
            const player = document.getElementById("audio-player");
            if (!player.src || player.src === "" || player.src.endsWith("/")) {
                loadSong(currentSongIndex);
            }
        }
    }
}

function closeWindow(windowId) {
    const win = document.getElementById(windowId);
    if (win) {
        win.classList.add("hidden");

        if (windowId === "win-terminal") {
            resetPuzzleState();
        }
    }
}

function resetPuzzleState() {
    progresoComandos = [];
    terminalCompletada = false;

    const statusEl = document.getElementById("terminal-status");
    if (statusEl) statusEl.textContent = "Estado: Encriptado (0/3)";

    resetTerminalLogs();
}

function minimizeWindow(windowId) {
    closeWindow(windowId);
}

function resetTerminalLogs() {
    const output = document.getElementById("terminal-output");
    if (!output) return;

    output.innerHTML = `
        <p class="sys-msg">[SYSTEM BOOT OK]</p>
        <p class="sys-msg">HerOS Protocol v1.0 - Estado: ${terminalCompletada ? "DESBLOQUEADO 🔓" : "ENCRIPTADO 🔒"}</p>
        <p class="sys-msg">Busca las pistas en el monitor e ingresa los comandos para desbloquear el núcleo.</p>
        <p class="sys-msg">Escribe <span class="highlight">'help'</span> si necesitas ayuda.</p>
        <br />
    `;
}

function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
    const clockEl = document.getElementById("system-clock");
    if (clockEl) clockEl.textContent = timeString;
}
setInterval(updateClock, 1000);
updateClock();

// ==========================================
// 6. INICIALIZACIÓN Y LÓGICA TERMINAL
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    initDraggables();

    // Mezcla las canciones al azar y carga la primera del nuevo orden
    if (playlist.length > 0) {
        shufflePlaylist(playlist);
        loadSong(0);
    }

    const input = document.getElementById("terminal-input");
    const output = document.getElementById("terminal-output");

    if (input && output) {
        input.addEventListener("keydown", e => {
            if (e.key === "Enter") {
                const cmd = input.value.trim().toLowerCase();
                input.value = "";

                if (cmd === "") return;

                printTerminalLine(`guest@her-os:~$ ${cmd}`, "prompt-echo");
                processCommand(cmd);
            }
        });
    }

    const player = document.getElementById("audio-player");
    if (player) {
        player.addEventListener("ended", () => {
            nextSong();
        });
    }
});

function printTerminalLine(text, cssClass = "sys-msg") {
    const output = document.getElementById("terminal-output");
    if (!output) return;
    const p = document.createElement("p");
    p.className = cssClass;
    p.textContent = text;
    output.appendChild(p);

    const parentWin = output.parentElement;
    parentWin.scrollTop = parentWin.scrollHeight;
}

function processCommand(cmd) {
    if (terminalCompletada) {
        printTerminalLine("El núcleo ya ha sido desbloqueado.", "sys-msg");
        return;
    }

    if (cmd === "help") {
        printTerminalLine("COMANDOS DISPONIBLES:", "highlight");
        printTerminalLine("  - Revisa las notas pegadas alrededor del monitor.");
        printTerminalLine("  - Ingresa los protocolos en el orden correcto.");
        printTerminalLine("  - clear : Limpia la pantalla.");
        return;
    }

    if (cmd === "clear") {
        resetTerminalLogs();
        return;
    }

    const siguienteEsperado = SECUENCIA_CORRECTA[progresoComandos.length];

    if (cmd === siguienteEsperado) {
        progresoComandos.push(cmd);
        const pasoActual = progresoComandos.length;

        const statusEl = document.getElementById("terminal-status");
        if (statusEl) statusEl.textContent = `Estado: Encriptado (${pasoActual}/3)`;

        if (pasoActual === 1) {
            printTerminalLine("[+] Paso 1/3 superado: Protocolo iniciado con éxito.", "highlight");
        } else if (pasoActual === 2) {
            printTerminalLine("[+] Paso 2/3 superado: Sobrescritura de sistema concedida.", "highlight");
        } else if (pasoActual === 3) {
            printTerminalLine("[★] PASO FINALIZADO: Núcleo desbloqueado.", "highlight");
            if (statusEl) statusEl.textContent = `Estado: DESBLOQUEADO (3/3)`;
            terminalCompletada = true;

            setTimeout(triggerAccessGranted, 800);
        }
    } else {
        if (SECUENCIA_CORRECTA.includes(cmd)) {
            printTerminalLine("[!] Comando válido pero fuera de orden. Revisa el orden de las pistas.", "sys-msg");
        } else {
            printTerminalLine(`[!] Comando desconocido: '${cmd}'. Escribe 'help' si necesitas ayuda.`, "sys-msg");
        }
    }
}

// ==========================================
// 7. LÓGICA DE APPS (LOVE CALC & MUSIC)
// ==========================================
function calculateLove() {
    const name1 = document.getElementById("love-name1").value.toLowerCase().trim();
    const name2 = document.getElementById("love-name2").value.toLowerCase().trim();
    const resultEl = document.getElementById("calc-result");

    if (!name1 || !name2) {
        resultEl.textContent = "¡Ingresa ambos nombres!";
        resultEl.style.color = "#ef4444";
        return;
    }

    resultEl.textContent = "Analizando...";
    resultEl.style.color = "var(--primary-cyan)";

    setTimeout(() => {
        const misDatos = ["jesus", "jesús", "daniel", "villalobos", "gonzales", "gonzalez"];
        const susDatos = ["loreannys", "lore", "sofia", "sofía", "miquiano", "morales"];

        const matchTuyo = txt => misDatos.some(keyword => txt.includes(keyword));
        const matchSuyo = txt => susDatos.some(keyword => txt.includes(keyword));

        const esMatchValido = (matchTuyo(name1) && matchSuyo(name2)) || (matchSuyo(name1) && matchTuyo(name2));

        if (esMatchValido) {
            resultEl.textContent = "100% MATCH! 💖";
            resultEl.style.color = "var(--primary-neon)";
        } else {
            resultEl.textContent = "0% INCOMPATIBLE ❌";
            resultEl.style.color = "#ef4444";
        }
    }, 800);
}

function loadSong(index) {
    const player = document.getElementById("audio-player");
    const titleEl = document.getElementById("song-title");
    if (playlist[index]) {
        player.src = playlist[index].src;
        titleEl.textContent = playlist[index].title;
    }
}

function togglePlay() {
    const player = document.getElementById("audio-player");
    const btnPlay = document.getElementById("btn-play");

    if (!player.src || player.src === "" || player.src.endsWith("/")) {
        loadSong(currentSongIndex);
    }

    if (player.paused) {
        player.play();
        btnPlay.textContent = "⏸";
    } else {
        player.pause();
        btnPlay.textContent = "▶";
    }
}

function nextSong() {
    currentSongIndex = (currentSongIndex + 1) % playlist.length;
    loadSong(currentSongIndex);
    document.getElementById("audio-player").play();
    document.getElementById("btn-play").textContent = "⏸";
}

function prevSong() {
    currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
    loadSong(currentSongIndex);
    document.getElementById("audio-player").play();
    document.getElementById("btn-play").textContent = "⏸";
}

// ==========================================
// 8. ANIMACIÓN "ACCESO CONCEDIDO"
// ==========================================
function triggerAccessGranted() {
    const overlay = document.getElementById("access-granted-overlay");
    if (overlay) {
        overlay.classList.remove("hidden");
        startTypewriter(TEXTO_DESBLOQUEO);
    }
}

function startTypewriter(text) {
    const target = document.getElementById("secret-message-text");
    const btnContinue = document.getElementById("btn-continue-os");
    if (!target) return;

    target.textContent = "";
    let index = 0;

    function type() {
        if (index < text.length) {
            target.textContent += text.charAt(index);
            index++;
            setTimeout(type, 35);
        } else {
            if (btnContinue) btnContinue.classList.remove("hidden");
        }
    }

    type();
}

function closeAccessOverlay() {
    const overlay = document.getElementById("access-granted-overlay");
    if (overlay) overlay.classList.add("hidden");

    resetPuzzleState();
}
