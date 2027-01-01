(() => {
  const body = document.body;
  const envelopeStage = document.getElementById("envelope-stage");
  const envelope = document.getElementById("envelope");
  const waxSeal = document.getElementById("wax-seal");
  const letterStage = document.getElementById("letter-stage");
  const snowCanvas = document.getElementById("snow-canvas");
  const fireworksCanvas = document.getElementById("fireworks-canvas");
  const audio = document.getElementById("ambient-audio");
  const audioToggle = document.getElementById("audio-toggle");
  const closeYearBtn = document.getElementById("close-year-btn");
  const sigPath = document.querySelector(".sig-path");

  body.classList.add("locked");

  /* =========================================================
     1. Lámpara cálida que sigue el cursor / dedo
     ========================================================= */
  const setLamp = (x, y) => {
    document.documentElement.style.setProperty("--lamp-x", `${x}px`);
    document.documentElement.style.setProperty("--lamp-y", `${y}px`);
  };

  window.addEventListener("pointermove", (e) => setLamp(e.clientX, e.clientY), { passive: true });
  window.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches[0]) setLamp(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );

  /* =========================================================
     2. Audio ambiental minimalista (apagado por defecto)
     ========================================================= */
  let isPlaying = false;
  audioToggle.addEventListener("click", async () => {
    try {
      if (!isPlaying) {
        await audio.play();
        isPlaying = true;
        audioToggle.classList.add("is-playing");
        audioToggle.setAttribute("aria-pressed", "true");
        audioToggle.setAttribute("aria-label", "Pausar audio ambiental");
      } else {
        audio.pause();
        isPlaying = false;
        audioToggle.classList.remove("is-playing");
        audioToggle.setAttribute("aria-pressed", "false");
        audioToggle.setAttribute("aria-label", "Reproducir audio ambiental");
      }
    } catch {
      // Si aún no hay archivo de audio en src, evita romper el flujo
      audioToggle.classList.remove("is-playing");
    }
  });

  /* =========================================================
     3. Nieve con profundidad en Three.js + fallback en Canvas
     ========================================================= */
  const snowState = { gold: false, goldTimer: null };
  let setSnowColorMode = () => {};

  const initThreeSnow = () => {
    const renderer = new THREE.WebGLRenderer({ canvas: snowCanvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
    camera.position.z = 260;

    const count = window.innerWidth < 600 ? 420 : 850;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count);
    const drift = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 600;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 420;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 420;
      velocities[i] = 0.25 + Math.random() * 0.55;
      drift[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xeaf0ff,
      size: 2.2,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const whiteColor = new THREE.Color(0xeaf0ff);
    const goldColor = new THREE.Color(0xf1c76b);

    setSnowColorMode = (toGold) => {
      snowState.gold = toGold;
      clearTimeout(snowState.goldTimer);
      if (toGold) {
        snowState.goldTimer = setTimeout(() => {
          snowState.gold = false;
        }, 5500);
      }
    };

    const resize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", resize);

    let t = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      t += 0.008;

      material.color.lerp(snowState.gold ? goldColor : whiteColor, 0.04);
      material.size += ((snowState.gold ? 2.9 : 2.2) - material.size) * 0.04;

      const arr = geometry.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] -= velocities[i] * (snowState.gold ? 1.45 : 1);
        arr[i * 3] += Math.sin(t + drift[i]) * 0.16;

        if (arr[i * 3 + 1] < -220) {
          arr[i * 3 + 1] = 220;
          arr[i * 3] = (Math.random() - 0.5) * 600;
        }
      }
      geometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };
    animate();
  };

  const initFallbackSnow = () => {
    const ctx = snowCanvas.getContext("2d");
    const resize = () => {
      snowCanvas.width = window.innerWidth;
      snowCanvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const flakes = Array.from({ length: 140 }, () => ({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: Math.random() * 2 + 0.7,
      s: Math.random() * 0.8 + 0.35,
      d: Math.random() * Math.PI * 2,
    }));

    setSnowColorMode = (toGold) => {
      snowState.gold = toGold;
      clearTimeout(snowState.goldTimer);
      if (toGold) {
        snowState.goldTimer = setTimeout(() => {
          snowState.gold = false;
        }, 5500);
      }
    };

    const draw = () => {
      requestAnimationFrame(draw);
      ctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
      ctx.fillStyle = snowState.gold ? "rgba(241, 199, 107, 0.78)" : "rgba(234, 240, 255, 0.65)";

      for (const f of flakes) {
        f.y += f.s * (snowState.gold ? 1.4 : 1);
        f.x += Math.sin(f.y * 0.01 + f.d) * 0.35;
        if (f.y > snowCanvas.height + 4) {
          f.y = -4;
          f.x = Math.random() * snowCanvas.width;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    draw();
  };

  try {
    if (window.THREE) initThreeSnow();
    else initFallbackSnow();
  } catch {
    initFallbackSnow();
  }

  /* =========================================================
     4. Smooth scroll (Lenis) + ScrollTrigger + firma SVG
     ========================================================= */
  let lenis = null;
  let signatureLength = 0;

  if (sigPath) {
    signatureLength = sigPath.getTotalLength();
    sigPath.style.strokeDasharray = signatureLength;
    sigPath.style.strokeDashoffset = signatureLength;
  }

  const setupScrollAnimations = () => {
    gsap.registerPlugin(ScrollTrigger);

    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    gsap.utils.toArray(".reveal-item").forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 1.05,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true,
        },
      });
    });

    if (sigPath && signatureLength) {
      gsap.to(sigPath, {
        strokeDashoffset: 0,
        duration: 2.2,
        ease: "power2.inOut",
        scrollTrigger: {
          trigger: "#signature-svg",
          start: "top 88%",
          once: true,
        },
      });
    }

    ScrollTrigger.refresh();
  };

  /* =========================================================
     5. Apertura del sobre lacrado con GSAP
     ========================================================= */
  let opened = false;
  const openEnvelope = () => {
    if (opened) return;
    opened = true;

    const tl = gsap.timeline({
      onComplete: () => {
        envelopeStage.style.display = "none";
        body.classList.remove("locked");
        letterStage.setAttribute("aria-hidden", "false");
        setupScrollAnimations();
      },
    });

    tl.to(waxSeal, { scale: 0.72, opacity: 0, duration: 0.35, ease: "power2.in" })
      .to(".envelope-flap", { rotateX: -175, duration: 0.85, ease: "power3.inOut" }, "-=0.1")
      .to(".envelope-letter-preview", { y: -70, duration: 0.75, ease: "power2.out" }, "-=0.45")
      .to(".envelope-hint", { opacity: 0, duration: 0.3 }, "-=0.6")
      .to(envelopeStage, { opacity: 0, duration: 0.65, ease: "power2.inOut" }, "-=0.2")
      .set(letterStage, { visibility: "visible" }, "-=0.5")
      .to(letterStage, { opacity: 1, duration: 0.85, ease: "power2.out" }, "-=0.4");
  };

  waxSeal.addEventListener("click", (e) => {
    e.stopPropagation();
    openEnvelope();
  });
  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  /* =========================================================
     6. Fuegos artificiales minimalistas en Canvas + nieve dorada
     ========================================================= */
  const fwCtx = fireworksCanvas.getContext("2d");
  const resizeFw = () => {
    fireworksCanvas.width = window.innerWidth;
    fireworksCanvas.height = window.innerHeight;
  };
  resizeFw();
  window.addEventListener("resize", resizeFw);

  let particles = [];
  let fwRunning = false;

  const spawnBurst = (x, y) => {
    const count = 42;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const speed = 1.4 + Math.random() * 2.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.012,
        r: 1.2 + Math.random() * 1.4,
        color: Math.random() > 0.28 ? "241, 199, 107" : "245, 240, 228",
      });
    }
  };

  const renderFireworks = () => {
    if (!fwRunning) return;
    fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

    particles = particles.filter((p) => p.alpha > 0.01);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.028;
      p.vx *= 0.985;
      p.alpha -= p.decay;

      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fwCtx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      fwCtx.fill();
    }

    if (particles.length > 0) {
      requestAnimationFrame(renderFireworks);
    } else {
      fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
      fwRunning = false;
    }
  };

const closingStage = document.getElementById("closing-stage");
  const letterPaper = document.querySelector(".letter-paper");
  let closingStarted = false;

  closeYearBtn.addEventListener("click", () => {
    if (closingStarted) return;
    closingStarted = true;
    closeYearBtn.disabled = true;

    setSnowColorMode(true);

    const w = fireworksCanvas.width;
    const h = fireworksCanvas.height;
    const bursts = [
      { x: w * 0.28, y: h * 0.34, delay: 0 },
      { x: w * 0.72, y: h * 0.3, delay: 380 },
      { x: w * 0.5, y: h * 0.24, delay: 820 },
      { x: w * 0.38, y: h * 0.42, delay: 1300 },
      { x: w * 0.64, y: h * 0.38, delay: 1750 },
      { x: w * 0.5, y: h * 0.3, delay: 2450 },
      { x: w * 0.25, y: h * 0.38, delay: 3150 },
      { x: w * 0.75, y: h * 0.36, delay: 3850 },
      { x: w * 0.52, y: h * 0.28, delay: 4650 },
      { x: w * 0.34, y: h * 0.33, delay: 5450 },
      { x: w * 0.68, y: h * 0.32, delay: 6250 },
    ];

    const triggerBursts = (list) => {
      list.forEach(({ x, y, delay }) => {
        setTimeout(() => {
          spawnBurst(x, y);
          if (!fwRunning) {
            fwRunning = true;
            renderFireworks();
          }
        }, delay);
      });
    };

    triggerBursts(bursts);
    if (lenis) lenis.stop();

    const tl = gsap.timeline();
    tl.to(letterPaper, {
      scaleY: 0.08,
      scaleX: 0.92,
      rotateX: 68,
      y: -48,
      opacity: 0,
      duration: 1.55,
      ease: "power3.inOut",
    })
      .set(closingStage, { className: "closing-stage is-visible" })
      .fromTo(
        closingStage,
        { opacity: 0 },
        { opacity: 1, duration: 1.1, ease: "power2.out" }
      )
      .fromTo(
        ".closing-message",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0, ease: "power2.out" },
        "<0.15"
      )
      .to(
        closingStage,
        {
          opacity: 0,
          duration: 1.1,
          delay: 4,
          ease: "power2.inOut",
          onComplete: () => {
            window.location.href = "../index.html";
          },
        }
      );
  });
})();