/* =========================================================
   main.js — điều khiển mọi hiệu ứng. Thường KHÔNG cần sửa file này.
   Nội dung (tên, ảnh, thư, nhạc) sửa ở js/config.js
   ========================================================= */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);

  /* ---------- 1. Đổ chữ từ CONFIG vào trang ---------- */
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : ""), CONFIG);
  document.querySelectorAll("[data-text]").forEach((el) => {
    el.textContent = get(el.dataset.text) || "";
  });
  document.title = "Gửi " + CONFIG.herName + " – Chúc mừng sinh nhật";

  /* ---------- 2. Màn hình mở đầu ---------- */
  const intro = $("#intro");
  $("#startBtn").addEventListener("click", () => {
    intro.classList.add("hide");
    $("#cakeScreen").hidden = false;   // sang màn hình thổi nến
  });

  /* ---------- 2b. Thổi nến bánh kem ---------- */
  const cakeScreen = $("#cakeScreen"), candlesBox = $("#candles");
  const nCandles = Math.min(Math.max(CONFIG.candles || 3, 1), 7);
  for (let i = 0; i < nCandles; i++) {
    const c = document.createElement("button");
    c.className = "candle";
    c.type = "button";
    c.setAttribute("aria-label", "Thổi tắt ngọn nến " + (i + 1));
    c.innerHTML = '<span class="flame"></span><span class="smoke"></span><span class="smoke"></span><span class="wick"></span><span class="stick"></span>';
    c.style.setProperty("--sx", (Math.random() * 20 - 10) + "px");
    c.querySelector(".flame").style.animationDelay = (Math.random() * 0.2) + "s";
    c.addEventListener("click", () => blowOut(c));
    candlesBox.appendChild(c);
  }

  let micStream = null, audioCtx = null, cakeFinished = false;
  function litCandles() { return [...candlesBox.querySelectorAll(".candle:not(.out)")]; }
  function blowOut(c) {
    if (c.classList.contains("out")) return;
    c.classList.remove("wobble");
    c.classList.add("out");
    if (litCandles().length === 0) cakeDone();
  }

  $("#micBtn").addEventListener("click", async () => {
    if (micStream) return;
    const hint = $("#cakeHint");
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      hint.textContent = "Không mở được micro — em chạm vào từng ngọn nến nhé";
      return;
    }
    $("#micBtn").classList.add("listening");
    $("#micText").textContent = "Đang nghe… thổi mạnh vào micro";
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 1024;
    audioCtx.createMediaStreamSource(micStream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let strong = 0, lastOut = 0;
    (function listen(now) {
      if (cakeFinished) return;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / data.length);
      const lit = litCandles();
      if (rms > 0.06) lit.forEach((c) => c.classList.add("wobble"));     // gió nhẹ: lửa lay
      else lit.forEach((c) => c.classList.remove("wobble"));
      strong = rms > 0.14 ? strong + 1 : Math.max(0, strong - 1);         // thổi mạnh: tắt dần
      if (strong > 5 && now - lastOut > 180 && lit.length) {
        blowOut(lit[(Math.random() * lit.length) | 0]);
        lastOut = now;
      }
      requestAnimationFrame(listen);
    })(performance.now());
  });

  function cakeDone() {
    cakeFinished = true;
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    if (audioCtx) audioCtx.close();
    $("#cakeActions").hidden = true;
    setTimeout(() => {
      $("#cakeSmall").textContent = "Điều ước của em sẽ thành sự thật";
      const t = $("#cakeTitle");
      t.textContent = "Chúc mừng sinh nhật!";
      t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop");
      confetti();
      $("#cakeDone").hidden = false;
    }, 700);
  }

  $("#cakeDone").addEventListener("click", () => {
    cakeScreen.classList.add("hide");
    document.body.classList.remove("locked");
    for (let i = 0; i < 18; i++) setTimeout(spawnHeart, i * 80);
    startHearts();
  });

  /* ---------- 3. Tim bay lơ lửng ---------- */
  const heartsBox = $("#hearts");
  const HEART = '<path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.3 5 6.6 5c2 0 3.4 1.1 4.4 2.5C12 6.1 13.4 5 15.4 5 18.7 5 21 8.3 19.5 11.8 17.5 16.4 12 21 12 21z"/>';
  function spawnHeart() {
    if (heartsBox.childElementCount > 25) return;
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.classList.add("heart");
    s.innerHTML = HEART;
    const size = 12 + Math.random() * 22;
    s.style.width = s.style.height = size + "px";
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDuration = 7 + Math.random() * 7 + "s";
    s.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
    s.style.setProperty("--rot", (Math.random() * 90 - 45) + "deg");
    s.style.setProperty("--o", (0.25 + Math.random() * 0.45).toFixed(2));
    s.addEventListener("animationend", () => s.remove());
    heartsBox.appendChild(s);
  }
  function startHearts() { setInterval(spawnHeart, 900); }

  /* ---------- 4. Ảnh đầu trang tự đổi ---------- */
  const slides = $("#heroSlides");
  CONFIG.heroPhotos.forEach((src, i) => {
    const img = new Image();
    img.src = src;
    img.alt = CONFIG.heroCaption;
    if (i === 0) img.classList.add("active");
    slides.appendChild(img);
  });
  let heroIdx = 0;
  if (CONFIG.heroPhotos.length > 1) {
    setInterval(() => {
      const imgs = slides.querySelectorAll("img");
      imgs[heroIdx].classList.remove("active");
      heroIdx = (heroIdx + 1) % imgs.length;
      imgs[heroIdx].classList.add("active");
    }, CONFIG.heroInterval || 3500);
  }

  /* ---------- 5. Bộ sưu tập ảnh ---------- */
  const gallery = $("#gallery");
  const tilts = [-3, 2, -1.5, 2.5, -2, 1.5, -2.5, 1];
  CONFIG.gallery.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.className = "g-item";
    btn.type = "button";
    btn.setAttribute("aria-label", "Xem ảnh: " + p.caption);
    btn.style.setProperty("--r", tilts[i % tilts.length] + "deg");
    btn.innerHTML = '<span class="g-img"><img loading="lazy" alt=""></span><span class="g-cap"></span>';
    btn.querySelector("img").src = p.src;
    btn.querySelector("img").alt = p.caption;
    btn.querySelector(".g-cap").textContent = p.caption;
    btn.addEventListener("click", () => openLightbox(i));
    // nghiêng 3D theo chuột (máy tính)
    btn.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      btn.style.setProperty("--tx", (x * 14).toFixed(1) + "deg");
      btn.style.setProperty("--ty", (-y * 14).toFixed(1) + "deg");
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.setProperty("--tx", "0deg");
      btn.style.setProperty("--ty", "0deg");
    });
    gallery.appendChild(btn);
  });

  /* ---------- 6. Hiện dần khi cuộn tới ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.classList.contains("g-item")) {
        const idx = [...gallery.children].indexOf(el);
        el.style.transitionDelay = (idx % 3) * 0.15 + "s";
        setTimeout(() => (el.style.transitionDelay = ""), 1200);
      }
      el.classList.add("in");
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal, .g-item").forEach((el) => io.observe(el));

  /* ---------- 7. Xem ảnh lớn ---------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let lbIdx = 0;
  function showLb(i) {
    lbIdx = (i + CONFIG.gallery.length) % CONFIG.gallery.length;
    const p = CONFIG.gallery[lbIdx];
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    lbImg.src = p.src; lbImg.alt = p.caption; lbCap.textContent = p.caption;
  }
  function openLightbox(i) { showLb(i); lb.hidden = false; document.body.classList.add("locked"); }
  function closeLightbox() { lb.hidden = true; document.body.classList.remove("locked"); }
  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", () => showLb(lbIdx - 1));
  $("#lbNext").addEventListener("click", () => showLb(lbIdx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLb(lbIdx - 1);
    if (e.key === "ArrowRight") showLb(lbIdx + 1);
  });
  let touchX = null;
  lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showLb(lbIdx + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- 8. Lá thư ---------- */
  const envelope = $("#envelope"), letter = $("#letter"), body = $("#letterBody");
  let typingDone = false, skip = false;
  envelope.addEventListener("click", () => {
    envelope.classList.add("open");
    setTimeout(() => {
      $("#envelopeWrap").classList.add("gone");
      setTimeout(() => {
        $("#envelopeWrap").style.display = "none";
        letter.hidden = false;
        typeLetter();
      }, 450);
    }, 1300);
  });
  letter.addEventListener("click", () => { if (!typingDone) skip = true; });

  async function typeLetter() {
    const speed = CONFIG.typingSpeed || 35;
    for (const text of CONFIG.letter.paragraphs) {
      const p = document.createElement("p");
      p.className = "typing";
      body.appendChild(p);
      for (let i = 0; i < text.length; i++) {
        if (skip) { p.textContent = text; break; }
        p.textContent += text[i];
        await wait(text[i] === "," || text[i] === "." ? speed * 6 : speed);
      }
      p.classList.remove("typing");
      if (!skip) await wait(350);
    }
    typingDone = true;
    letter.querySelector(".letter-sign").classList.add("show");
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- 9. Hộp quà + nhạc ---------- */
  const gift = $("#gift"), player = $("#player"), audio = $("#song");
  const playBtn = $("#playBtn"), seek = $("#seek"), cur = $("#cur"), dur = $("#dur");
  audio.src = CONFIG.song.src;

  // thanh sóng nhạc
  const bars = $("#bars");
  for (let i = 0; i < 36; i++) {
    const b = document.createElement("span");
    b.style.setProperty("--h", 30 + Math.round(Math.abs(Math.sin(i * 0.7)) * 70) + "%");
    b.style.setProperty("--d", (0.35 + Math.random() * 0.5).toFixed(2) + "s");
    bars.appendChild(b);
  }

  gift.addEventListener("click", () => {
    if (gift.classList.contains("open")) return;
    gift.classList.add("open");
    audio.play().catch(() => {}); // phải gọi ngay khi bấm để điện thoại cho phép phát
    confetti();
    setTimeout(() => {
      $("#giftWrap").classList.add("gone");
      player.hidden = false;
      $("#giftNote").hidden = false;
    }, 800);
  });

  playBtn.addEventListener("click", () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
  audio.addEventListener("play", () => { player.classList.add("playing"); playBtn.setAttribute("aria-label", "Tạm dừng"); });
  audio.addEventListener("pause", () => { player.classList.remove("playing"); playBtn.setAttribute("aria-label", "Phát bài hát"); });
  audio.addEventListener("loadedmetadata", () => (dur.textContent = fmt(audio.duration)));
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    seek.value = (audio.currentTime / audio.duration) * 100;
    cur.textContent = fmt(audio.currentTime);
  });
  seek.addEventListener("input", () => { if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration; });
  audio.addEventListener("ended", () => { seek.value = 0; cur.textContent = "0:00"; });
  audio.addEventListener("error", () => ($("#playerError").hidden = false));
  const fmt = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");

  /* ---------- 10. Pháo giấy ---------- */
  function confetti() {
    const c = $("#confetti"), ctx = c.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const colors = ["#C9506F", "#F6D7A7", "#E07A93", "#FFFFFF", "#A3304C"];
    const parts = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2, y: innerHeight * 0.55,
      vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 17 - 6,
      s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      c: colors[(Math.random() * colors.length) | 0], heart: Math.random() < 0.3,
    }));
    const start = performance.now();
    (function frame(now) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.vy += 0.4; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.heart) {
          const k = p.s / 24; ctx.scale(k, k); ctx.translate(-12, -12);
          ctx.fill(new Path2D("M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.3 5 6.6 5c2 0 3.4 1.1 4.4 2.5C12 6.1 13.4 5 15.4 5 18.7 5 21 8.3 19.5 11.8 17.5 16.4 12 21 12 21z"));
        } else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      });
      if (now - start < 4000) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(start);
  }

  /* ---------- 11. Nút Trang chủ ---------- */
  const homeBtn = $("#homeBtn");
  addEventListener("scroll", () => homeBtn.classList.toggle("show", scrollY > 500), { passive: true });
})();
