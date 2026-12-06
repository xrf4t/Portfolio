// Theme Toggle (Dark / Light Mode)
const themeToggle = document.getElementById("theme-toggle");
const themeToggleMobile = document.getElementById("theme-toggle-mobile");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("irfat_theme", theme);
  const isLight = theme === "light";
  if (themeIcon) themeIcon.textContent = isLight ? "☾" : "☀";
  if (themeLabel) themeLabel.textContent = isLight ? "Dark" : "Light";
  if (themeToggleMobile) themeToggleMobile.textContent = isLight ? "☾" : "☀";
}

applyTheme(localStorage.getItem("irfat_theme") || "dark");

[themeToggle, themeToggleMobile].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
    window.dispatchEvent(new Event("resize"));
  });
});

// Navbar scroll state + bottom progress bar
const navbar = document.getElementById("navbar");
const navProgress = document.getElementById("nav-progress");

window.addEventListener("scroll", () => {
  const y = window.scrollY;
  if (navbar) navbar.classList.toggle("scrolled", y > 24);
  if (navProgress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navProgress.style.width = max > 0 ? `${(y / max) * 100}%` : "0%";
  }
});

// Mobile menu
const navToggle = document.getElementById("nav-toggle");
const mobileMenu = document.getElementById("mobile-menu");
if (navToggle && mobileMenu) {
  navToggle.addEventListener("click", () => mobileMenu.classList.toggle("open"));
  mobileMenu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => mobileMenu.classList.remove("open"))
  );
}

// Hero Preloader -> PORTFOLIO reveal + Particle Portrait with Scroll Scatter
window.addEventListener("load", () => {
  const titleWrap = document.getElementById("hero-title-wrap");
  const heroH1 = document.getElementById("hero-h1");
  const splitLeft = document.getElementById("split-left");
  const splitRight = document.getElementById("split-right");
  const dot = document.getElementById("preloader-dot");
  const metaRow = document.getElementById("hero-meta-row");

  // Scramble IRFAT -> PORT / FOLIO
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const targetL = "PORT";
  const targetR = "FOLIO";
  let tick = 0;

  setTimeout(() => {
    if (dot) dot.classList.add("hide");
    const iv = setInterval(() => {
      tick++;
      if (splitLeft && splitRight) {
        splitLeft.textContent = targetL
          .split("")
          .map((ch, i) => (tick / 4 > i ? ch : chars[Math.floor(Math.random() * chars.length)]))
          .join("");
        splitRight.textContent = targetR
          .split("")
          .map((ch, i) => (tick / 4 > i + 1 ? ch : chars[Math.floor(Math.random() * chars.length)]))
          .join("");
      }
      if (tick >= 24) {
        clearInterval(iv);
        if (splitLeft) splitLeft.textContent = targetL;
        if (splitRight) splitRight.textContent = targetR;
        if (titleWrap) titleWrap.classList.add("settled");
        if (heroH1) heroH1.classList.add("split");
        setTimeout(() => {
          if (metaRow) metaRow.classList.add("visible");
        }, 450);
      }
    }, 45);
  }, 650);

  initPortraitCanvas();
  initMagneticCursor();
  initGame();
  initContactFluidBg();
});

// Smooth Magnetic Cursor / Mouse Follower
function initMagneticCursor() {
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  if (!dot || !ring || window.matchMedia("(pointer: coarse)").matches) return;

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.opacity = "1";
    ring.style.opacity = "1";
    dot.style.left = `${mx}px`;
    dot.style.top = `${my}px`;
  });

  window.addEventListener("mouseleave", () => {
    dot.style.opacity = "0";
    ring.style.opacity = "0";
  });

  // Magnetic pull on interactive buttons/links
  document.querySelectorAll("a, button, .service-row, .shelf-card-wrap").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("active"));
    el.addEventListener("mouseleave", () => {
      ring.classList.remove("active");
      if (el.matches(".btn-accent-pill, .btn-ghost-pill, .hero-contact-pill, .arrow-circle-btn, .game-play-btn")) {
        el.style.transform = "";
      }
    });
    if (el.matches(".btn-accent-pill, .btn-ghost-pill, .hero-contact-pill, .arrow-circle-btn, .game-play-btn")) {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
    }
  });

  function loop() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.left = `${rx}px`;
    ring.style.top = `${ry}px`;
    requestAnimationFrame(loop);
  }
  loop();
}

// Crisp Silver-White/Blue-Tinted Mosaic Portrait with Scroll Scatter
function initPortraitCanvas() {
  const canvas = document.getElementById("portrait-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const img = new Image();
  img.src = "assets/images/portrait.jpg";

  let tiles = [];
  let dust = [];
  let mouse = { x: -9999, y: -9999 };
  let reveal = 0;

  function build() {
    const w = (canvas.width = canvas.offsetWidth);
    const h = (canvas.height = canvas.offsetHeight);
    if (!img.complete || !img.naturalWidth || !w || !h) return;

    const off = document.createElement("canvas");
    const octx = off.getContext("2d");
    const step = w < 640 ? 4 : 5;
    const cols = Math.floor(w / step);
    const rows = Math.floor(h / step);
    off.width = cols;
    off.height = rows;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    // Zoom in ~1.42x on head & shoulders, matching the demo hero framing
    const targetH = rows * 1.42;
    const targetW = targetH * imgRatio;
    const dx = (cols - targetW) / 2;
    const dy = -rows * 0.14;
    octx.drawImage(img, dx, dy, targetW, targetH);
    const data = octx.getImageData(0, 0, cols, rows).data;

    tiles = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        const rawLum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
        // Cut out dim backdrop halo while keeping crisp face, hair & shirt highlights
        if (rawLum > 0.15) {
          const lum = Math.min(1, Math.pow((rawLum - 0.12) / 0.88, 0.78) * 1.22);
          const px = x * step + step * 0.5;
          const py = y * step + step * 0.5;
          const isLight = document.documentElement.getAttribute("data-theme") === "light";
          const tone = isLight
            ? Math.max(10, Math.floor(68 - lum * 58))
            : Math.min(255, Math.floor(115 + lum * 140));
          const blue = isLight ? tone + 6 : Math.min(255, tone + 14);
          const alpha = isLight ? 0.62 + lum * 0.38 : 0.34 + lum * 0.66;
          tiles.push({
            ox: px,
            oy: py,
            x: px + (Math.random() - 0.5) * 110,
            y: py + (Math.random() - 0.5) * 110,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -(0.8 + Math.random() * 2.4),
            size: Math.max(1.8, (step - (isLight ? 0.7 : 1.0)) * (0.48 + lum * 0.52)),
            color: `rgba(${tone}, ${Math.min(255, tone + 4)}, ${blue}, ${alpha})`
          });
        }
      }
    }

    dust = Array.from({ length: 70 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 1.4,
      a: 0.15 + Math.random() * 0.35,
      s: 0.15 + Math.random() * 0.3
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (reveal < 1) reveal = Math.min(1, reveal + 0.03);

    const scatter = Math.max(0, Math.min(1.4, window.scrollY / (canvas.height * 0.65)));

    // Ambient stardust
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      d.y -= d.s;
      if (d.y < 0) d.y = canvas.height;
      ctx.fillStyle = `rgba(220, 226, 240, ${d.a})`;
      ctx.fillRect(d.x, d.y, d.r, d.r);
    }

    // Mosaic tiles
    for (let i = 0; i < tiles.length; i++) {
      const t = tiles[i];
      const scatterX = t.ox + t.vx * scatter * 220;
      const scatterY = t.oy + t.vy * scatter * 260;

      const dx = scatterX - mouse.x;
      const dy = scatterY - mouse.y;
      const dist = Math.hypot(dx, dy);
      let tx = scatterX;
      let ty = scatterY;
      if (dist < 100) {
        const push = (100 - dist) / 100;
        tx += (dx / (dist || 1)) * push * 26;
        ty += (dy / (dist || 1)) * push * 26;
      }

      t.x += (tx - t.x) * (0.08 + reveal * 0.1);
      t.y += (ty - t.y) * (0.08 + reveal * 0.1);
      ctx.globalAlpha = Math.max(0.08, 1 - scatter * 0.72);
      ctx.fillStyle = t.color;
      ctx.fillRect(t.x - t.size / 2, t.y - t.size / 2, t.size, t.size);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  img.onload = () => {
    build();
    frame();
  };
  window.addEventListener("resize", build);
  window.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
}

// Services Accordion (Warm Ivory #cfc9bc Inversion)
document.querySelectorAll(".service-row").forEach((row) => {
  row.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    const isOpen = row.classList.contains("open");
    document.querySelectorAll(".service-row").forEach((r) => r.classList.remove("open"));
    if (!isOpen) row.classList.add("open");
  });
});

// Workflows Stepped Multi-Card Shelf (Wheel + Cursor Pan + Drag)
const shelfTrack = document.getElementById("shelf-track");
const shelfRight = document.querySelector(".shelf-right");
const shelfCards = Array.from(document.querySelectorAll(".shelf-card-wrap"));
const shelfBars = Array.from(document.querySelectorAll(".shelf-bar"));
const shelfCounter = document.getElementById("shelf-counter");

function setShelfActive(idx) {
  shelfCards.forEach((card, i) => {
    card.classList.remove("rack-0", "rack-1", "rack-2");
    const dist = Math.min(2, Math.abs(i - idx));
    card.classList.add(`rack-${dist}`);
  });
  shelfBars.forEach((bar, i) => bar.classList.toggle("active", i === idx));
  if (shelfCounter) shelfCounter.textContent = `${idx + 1} / ${shelfCards.length}`;
}

function updateActiveFromScroll() {
  if (!shelfTrack || !shelfCards.length) return;
  const center = shelfTrack.scrollLeft + shelfTrack.clientWidth / 2;
  let bestIdx = 0;
  let bestDist = Infinity;
  shelfCards.forEach((card, i) => {
    const cardCenter = card.offsetLeft + card.offsetWidth / 2;
    const d = Math.abs(cardCenter - center);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  });
  setShelfActive(bestIdx);
}

if (shelfTrack && shelfRight) {
  // 1. Mouse wheel horizontally spins the shelf
  shelfRight.addEventListener(
    "wheel",
    (e) => {
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const maxScroll = shelfTrack.scrollWidth - shelfTrack.clientWidth;
      if (maxScroll <= 0) return;
      const atStart = shelfTrack.scrollLeft <= 1 && delta < 0;
      const atEnd = shelfTrack.scrollLeft >= maxScroll - 1 && delta > 0;
      if (!atStart && !atEnd) {
        e.preventDefault();
        shelfTrack.scrollLeft += delta * 1.35;
        updateActiveFromScroll();
      }
    },
    { passive: false }
  );

  // 2. Moving cursor left/right gently pans the shelf
  let targetScroll = null;
  let rafPan = null;
  function panLoop() {
    if (targetScroll !== null) {
      shelfTrack.scrollLeft += (targetScroll - shelfTrack.scrollLeft) * 0.1;
      updateActiveFromScroll();
      if (Math.abs(targetScroll - shelfTrack.scrollLeft) < 0.8) {
        targetScroll = null;
      } else {
        rafPan = requestAnimationFrame(panLoop);
      }
    }
  }

  shelfRight.addEventListener("mousemove", (e) => {
    if (isDragging) return;
    const rect = shelfRight.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const maxScroll = shelfTrack.scrollWidth - shelfTrack.clientWidth;
    if (maxScroll > 0) {
      targetScroll = ratio * maxScroll;
      if (!rafPan) rafPan = requestAnimationFrame(panLoop);
    }
  });

  shelfRight.addEventListener("mouseleave", () => {
    targetScroll = null;
    if (rafPan) {
      cancelAnimationFrame(rafPan);
      rafPan = null;
    }
  });

  // 3. Click & Drag support
  let isDragging = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  shelfTrack.addEventListener("mousedown", (e) => {
    isDragging = true;
    targetScroll = null;
    dragStartX = e.pageX;
    dragStartScroll = shelfTrack.scrollLeft;
    shelfTrack.style.cursor = "grabbing";
  });
  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    shelfTrack.scrollLeft = dragStartScroll - (e.pageX - dragStartX);
    updateActiveFromScroll();
  });
  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    shelfTrack.style.cursor = "";
  });

  shelfTrack.addEventListener("scroll", updateActiveFromScroll, { passive: true });
}

shelfCards.forEach((card, i) => {
  card.addEventListener("click", () => {
    setShelfActive(i);
    card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  });
});

shelfBars.forEach((bar, i) => {
  bar.addEventListener("click", () => {
    setShelfActive(i);
    if (shelfCards[i]) {
      shelfCards[i].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  });
});

// 3-Row IRFAT / HOSSAIN / AKIB Pixel Brick-Breaker Game
function initGame() {
  const canvas = document.getElementById("game-canvas");
  const playBtn = document.getElementById("game-play-btn");
  if (!canvas || !playBtn) return;
  const ctx = canvas.getContext("2d");
  canvas.width = 960;
  canvas.height = 540;

  const FONT = {
    I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
    B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"]
  };

  let bricks = [];
  let running = false;
  let paddleX = 400;
  const paddleW = 160;
  const paddleH = 10;
  let ball = { x: 480, y: 465, dx: 4.5, dy: -4.5, r: 7 };

  function buildWordBricks() {
    bricks = [];
    const cell = 11;
    const gap = 3;
    const step = cell + gap;
    const words = ["IRFAT", "HOSSAIN", "AKIB"];
    words.forEach((word, rowIdx) => {
      const totalCols = word.length * 6 - 1;
      const startX = (canvas.width - totalCols * step) / 2;
      const startY = 46 + rowIdx * (7 * step + 26);
      for (let li = 0; li < word.length; li++) {
        const glyph = FONT[word[li]];
        for (let gy = 0; gy < 7; gy++) {
          for (let gx = 0; gx < 5; gx++) {
            if (glyph[gy][gx] === "1") {
              bricks.push({
                x: startX + (li * 6 + gx) * step,
                y: startY + gy * step,
                w: cell,
                h: cell,
                alive: true
              });
            }
          }
        }
      }
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      ctx.fillStyle = b.alive
        ? isLight ? "#16150f" : "#f2efe9"
        : isLight ? "rgba(22, 21, 15, 0.08)" : "rgba(242, 239, 233, 0.07)";
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    // Rounded pill paddle
    ctx.fillStyle = isLight ? "#16150f" : "#e8e4dc";
    ctx.beginPath();
    ctx.roundRect(paddleX, canvas.height - 34, paddleW, paddleH, paddleH / 2);
    ctx.fill();

    // Ball
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = isLight ? "#16150f" : "#e8e4dc";
    ctx.fill();

    if (!running) return;

    ball.x += ball.dx;
    ball.y += ball.dy;

    if (ball.x + ball.r > canvas.width || ball.x - ball.r < 0) ball.dx *= -1;
    if (ball.y - ball.r < 0) ball.dy *= -1;

    if (
      ball.y + ball.r >= canvas.height - 34 &&
      ball.x >= paddleX &&
      ball.x <= paddleX + paddleW &&
      ball.dy > 0
    ) {
      ball.dy *= -1;
    }

    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      if (b.alive && ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
        b.alive = false;
        ball.dy *= -1;
        break;
      }
    }

    if (ball.y > canvas.height + 20) {
      running = false;
      ball = { x: 480, y: 450, dx: 4.5, dy: -4.5, r: 7 };
      playBtn.textContent = "Play";
      return;
    }

    requestAnimationFrame(draw);
  }

  buildWordBricks();
  draw();
  window.addEventListener("resize", () => { if (!running) draw(); });

  playBtn.addEventListener("click", () => {
    if (!running) {
      buildWordBricks();
      ball = { x: 480, y: 450, dx: 4.5, dy: -4.5, r: 7 };
      running = true;
      playBtn.textContent = "Playing";
      draw();
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    paddleX = Math.max(0, Math.min(canvas.width - paddleW, (e.clientX - rect.left) * sx - paddleW / 2));
  });

  canvas.addEventListener("touchmove", (e) => {
    if (!e.touches[0]) return;
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    paddleX = Math.max(0, Math.min(canvas.width - paddleW, (e.touches[0].clientX - rect.left) * sx - paddleW / 2));
  }, { passive: true });
}

// Subtle swirling dark fluid background on Contact
function initContactFluidBg() {
  const canvas = document.getElementById("contact-bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let t = 0;

  function draw() {
    const w = (canvas.width = canvas.offsetWidth);
    const h = (canvas.height = canvas.offsetHeight);
    ctx.clearRect(0, 0, w, h);
    t += 0.008;

    for (let i = 0; i < 4; i++) {
      const cx = w * (0.3 + 0.4 * Math.sin(t + i * 1.4));
      const cy = h * (0.35 + 0.3 * Math.cos(t * 0.8 + i * 1.7));
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.45);
      g.addColorStop(0, "rgba(232, 228, 220, 0.14)");
      g.addColorStop(0.5, "rgba(123, 111, 143, 0.06)");
      g.addColorStop(1, "rgba(5, 5, 5, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    requestAnimationFrame(draw);
  }
  draw();
}

// Modals
document.querySelectorAll("[data-modal-open]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.getElementById(btn.getAttribute("data-modal-open"));
    if (target) target.classList.add("open");
  });
});

document.querySelectorAll("[data-modal-close]").forEach((btn) => {
  btn.addEventListener("click", () => btn.closest(".modal-backdrop").classList.remove("open"));
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) backdrop.classList.remove("open");
  });
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
    if (mobileMenu) mobileMenu.classList.remove("open");
  }
});
