/* =========================================================
   main.js – Zentrale Steuerung für alle Seiten
   ========================================================= */

window.addEventListener("DOMContentLoaded", () => {
  console.log("📋 main.js geladen und bereit.");

   // Audio unlock 

// === Zentrale SFX: success + wrong, mit globalem Event-Listener ===
(function setupSFX() {
  if (window.sfx && window.sfx.__ready) return; // already set

  const makeAudio = (src) => {
    const a = new Audio(src);
    a.preload = 'auto';
    return a;
  };

/* ===========================
   🔗 Globaler Level-Launcher
   (einmalig, außerhalb des if(levelSelect)-Blocks)
   =========================== */
(function ensureGlobalLauncher(){
  const prev = window.__startLevel;

  function launcher(n){
    console.log("⏭️ __startLevel →", n);
    if (typeof window.__realStartLevel === "function") {
      window.__realStartLevel(n);
    } else {
      console.warn("startLevel() noch nicht bereit – zeige Baustelle:", n);
      if (typeof window.showComingSoon === "function") {
        window.showComingSoon(n);
      }
    }
  }
  launcher.__isLauncher = true;

  // Nur ersetzen, wenn kein kompatibler Launcher existiert
  if (typeof prev !== "function" || !prev.__isLauncher) {
    window.__startLevel = launcher;
  }
})();

  const success = makeAudio('assets/sounds/erfolg.mp3');
  const wrong   = makeAudio('assets/sounds/wrong.mp3'); // Platzhalter-Datei, kann leer sein

  let unlocked = false;
  const unlock = () => {
    // beide einmal „stumm“ unlocken
    const tryUnlock = (a) => a?.play().then(() => { a.pause(); a.currentTime = 0; }).catch(()=>{});
    success.muted = true; wrong.muted = true;
    Promise.all([tryUnlock(success), tryUnlock(wrong)]).finally(() => {
      success.muted = false; wrong.muted = false;
      unlocked = true;
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    });
  };
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown',   unlock, { once: true });

  // kleine Schutzbremse (Throttling), falls Events doppelt feuern
  let lastAt = 0;
  async function play(a) {
    if (!unlocked || !a) return;
    const now = performance.now();
    if (now - lastAt < 120) return; // 120ms debounce
    lastAt = now;
    try { a.pause(); a.currentTime = 0; await a.play(); } catch {}
  }

  window.sfx = {
    success: () => play(success),
    wrong:   () => play(wrong),
    __ready: true
  };

  // 🔊 Globale Event-Hooks: Alle Level können nur Events dispatchen.
  document.addEventListener('answer:correct', () => window.sfx.success());
  document.addEventListener('answer:wrong',   () => window.sfx.wrong());
})();

  /* ---------------------------------------------------------
     🔹 Globale Variablen & Selektoren
  --------------------------------------------------------- */
  const container = document.getElementById("gameContainer");
  const levelSelect = document.getElementById("levelSelect");
  const currentPage = document.body.dataset.page || "default";

  /* ---------------------------------------------------------
     🔹 Navigation zwischen Unterseiten
     (index.html, lernspiel.html, uhr.html, test.html, opt.html)
  --------------------------------------------------------- */
  window.navigateTo = function(page) {
    console.log("🌐 Navigiere zu:", page);
    const routes = {
      lernspiel: "lernspiel.html",
      uhr: "uhr.html",
      test: "test.html",
      opt: "opt.html",
      start: "index.html"
    };
    if (routes[page]) {
      window.location.href = routes[page];
    } else {
      console.warn("⚠️ Unbekannte Seite:", page);
    }
  };

  /* ---------------------------------------------------------
   🔹 Lernspiel: Levelsteuerung (in main.js innerhalb deines
      if (levelSelect) { ... }-Blocks einfügen/ersetzen)
  --------------------------------------------------------- */
if (levelSelect) {
  console.log("🎮 Lernspiel: Levelauswahl aktiv");

  // ——— delegierter Handler für Klick/Tap auf Level-Karten ———
  const delegate = (e) => {
    const card = e.target.closest(".level-card");
    if (!card || !container.contains(card)) return;

    const raw = card.dataset.level;
    // Karten ohne gültiges data-level (z. B. Video-Karte) ignorieren
    if (!raw || isNaN(parseInt(raw, 10))) return;

    e.preventDefault();
    startLevel(parseInt(raw, 10));
  };

  // Events (Debounce gegen Doppelfeuer)
  let _lastStartAt = 0;
  function maybeStart(evt) {
    const now = performance.now();
    if (now - _lastStartAt < 200) return;
    _lastStartAt = now;
    delegate(evt);
  }

  document.addEventListener("pointerup", maybeStart, { passive: false });
  document.addEventListener("click",     maybeStart);

  // ——— optional: Übersicht ausblenden, wenn ein Level läuft ———
  function hideOverview() {
    if (levelSelect) levelSelect.style.display = "none";
  }

  // ——— „Weiter“-Button für Level, die explizit einen Callback nutzen ———
  function showNextButton(nextLevel) {
    const btn = document.createElement("button");
    btn.className = "next-level-btn";

    if (nextLevel) {
      btn.textContent = `➡️ Weiter zu Level ${nextLevel}`;
      btn.addEventListener("click", () => window.__startLevel(nextLevel));
    } else {
      btn.textContent = "🎉 Alle Level geschafft!";
      btn.disabled = true;
    }

    container.appendChild(btn);
  }

  // ——— zentrale Startfunktion für nummerierte Level ———
  function startLevel(n) {
    console.log("▶️ Starte Level:", n);
    hideOverview();

    // Mapping: hier trägst du neue Level-Funktionen einfach nach
    if (n === 1 && typeof window.initLevel1 === "function") {
      window.initLevel1(showNextButton);
    }
    else if (n === 2 && typeof window.startLevel2 === "function") {
      window.startLevel2(showNextButton);
    }
    else if (n === 3 && typeof window.initLevel3 === "function") {
      window.initLevel3(showNextButton);
    }
    else if (n === 4 && typeof window.initLevel4 === "function") {
      window.initLevel4(showNextButton);
    }
    else if (n === 5 && typeof window.startLevel5 === "function") {
      window.startLevel5(showNextButton);
    }
    else if (n === 6 && typeof window.initLevel6 === "function") {
  		window.initLevel6(showNextButton);
		}
    else if (n === 16 && typeof window.startLevel16 === "function") {
  		window.startLevel16(showNextButton);
		}
    // Platz für weitere:
    // else if (n === 6 && typeof window.startLevel6 === "function") { ... }

    else {
      console.warn("⚠️ Level-Funktion fehlt oder wurde nicht geladen:", n);
      if (typeof window.showComingSoon === "function") {
        window.showComingSoon(n);
      }
    }
  }

  // Stelle die Startfunktion dem globalen Launcher zur Verfügung
  window.__realStartLevel = startLevel;
}

  /* ---------------------------------------------------------
     🔹 Uhr-Seite: Interaktive Uhrsteuerung (wenn vorhanden)
  --------------------------------------------------------- */
  if (document.querySelector(".clock-container")) {
    console.log("🕒 Uhr-Seite erkannt – Initialisierung läuft...");

    if (typeof initClock === "function") {
      initClock();
    } else {
      console.warn("⚠️ Keine Funktion initClock() gefunden.");
    }
  }

  /* ---------------------------------------------------------
     🔹 Test-Seite: Quiz oder Aufgabenmodus
  --------------------------------------------------------- */
  if (document.getElementById("testContainer")) {
    console.log("🧩 Test-Seite aktiv");
    if (typeof initTest === "function") {
      initTest();
    } else {
      console.warn("⚠️ initTest() nicht definiert.");
    }
  }

  /* ---------------------------------------------------------
     🔹 Optionen-Seite: Einstellungen
  --------------------------------------------------------- */
  if (document.getElementById("optContainer")) {
    console.log("⚙️ Optionen-Seite aktiv");
    if (typeof initOptions === "function") {
      initOptions();
    } else {
      console.warn("⚠️ initOptions() nicht definiert.");
    }
  }

  /* ---------------------------------------------------------
     🔹 Debug-Hinweis
  --------------------------------------------------------- */
  console.log("✅ Initialisierung abgeschlossen für:", currentPage);
});


/* ---------------------------------------------------------
   🔹 Uhr.html – Funktionen
--------------------------------------------------------- */
function initClock() {
  // --- Menüsteuerung ---
  const menuToggle = document.getElementById("menuToggle");
  const sideMenu   = document.getElementById("sideMenu");
  const closeMenu  = document.getElementById("closeMenu");

  if (menuToggle && sideMenu) {
    menuToggle.addEventListener("click", () =>
      sideMenu.classList.toggle("visible")
    );
  }
  if (closeMenu && sideMenu) {
    closeMenu.addEventListener("click", () =>
      sideMenu.classList.remove("visible")
    );
  }

  // --- Uhrsteuerung über Slider ---
  const slider = document.getElementById("timeSlider");
  if (slider) {
    slider.max = 2878;
    slider.step = 1;

    slider.addEventListener("input", () => {
      const totalMinutes = Math.round(parseInt(slider.value, 10) / 2);
      if (typeof updateClockFromSlider === "function") {
        updateClockFromSlider(totalMinutes);
      } else if (typeof setTime === "function") {
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        setTime(h, m);
      }
    });

    if (typeof updateClockFromSlider === "function") {
      updateClockFromSlider(0);
    } else if (typeof setTime === "function") {
      setTime(0, 0);
    }
  }

  // --- Echtzeitmodus ---
  const modeSwitch = document.getElementById("modeSwitch");
  const sliderContainer = document.getElementById("sliderContainer");

  if (modeSwitch) {
    modeSwitch.addEventListener("change", () => {
      const isRealtime = modeSwitch.checked;
      if (isRealtime) {
        if (sliderContainer) sliderContainer.style.display = "none";
        startRealtimeClock();
      } else {
        if (sliderContainer) sliderContainer.style.display = "block";
        stopRealtimeClock();
      }
    });
  }

  // --- 12h / 24h-Umschalter ---
  const displaySwitch = document.getElementById("displaySwitch");
  if (displaySwitch) {
    displaySwitch.addEventListener("change", () => {
      window.displayMode = displaySwitch.checked ? "24h" : "12h";
      if (typeof applyDialForMode === "function") applyDialForMode();

      const total = window.currentTotalMinutes ?? 0;
      if (typeof updateClockFromSlider === "function") {
        updateClockFromSlider(total);
      } else if (typeof setTime === "function") {
        const h = Math.floor(total / 60);
        const m = total % 60;
        setTime(h, m);
      }
    });

    window.displayMode = displaySwitch.checked ? "24h" : "12h";
    if (typeof applyDialForMode === "function") applyDialForMode();
  }

  // --- Zurück zum Startbildschirm ---
  const backToStart = document.getElementById("backToStart");
  if (backToStart) {
    backToStart.addEventListener("click", (e) => {
      e.preventDefault();
      if (typeof window.navigateTo === "function") {
        window.navigateTo("start");
      } else {
        window.location.href = "index.html";
      }
    });
  }
}
/* Lernvideos neben Kapitel-Boxen anordnen (mehrere Paare, links ODER rechts) */
(function arrangeVideosBesideChapters(){
  // ➜ Hier deine Paare eintragen: videoId, chapterId, side: 'left' | 'right'
  const pairs = [
    { videoId: 'learnVideoCard',   chapterId: 'chapter2', side: 'left'  }, // schon vorhanden
    { videoId: 'quarterVideoCard', chapterId: 'chapter3', side: 'right' }, // Beispiel
    { videoId: 'minutesVideoCard', chapterId: 'chapter4', side: 'right' }  // Beispiel
  ];

  function mountPair({ videoId, chapterId, side = 'left' }) {
    const video = document.getElementById(videoId);
    const chap  = document.getElementById(chapterId);
    if (!video || !chap) return;

    // Schon in einer section-row gruppiert?
    let row = chap.previousElementSibling;
    const alreadyGrouped = row && row.classList?.contains('section-row') && row.contains(video);
    if (alreadyGrouped) return;

    // Wrapper vor das Kapitel setzen
    row = document.createElement('div');
    row.className = `section-row section-row--video-${side}`;
    chap.parentNode.insertBefore(row, chap);

    // Reihenfolge je nach Seite
    if (side === 'right') {
      row.appendChild(chap);
      row.appendChild(video);
    } else {
      row.appendChild(video);
      row.appendChild(chap);
    }

    // optionale Marker-Klassen (falls du später stylen willst)
    video.classList.add('section-col','section-col--video');
    chap.classList.add('section-col','section-col--content');
  }

  function mountAll(){ pairs.forEach(mountPair); }

  // iPad-sicher: wiederholt versuchen und auf DOM-Änderungen hören
  function tryMount(){ mountAll(); }
  tryMount();
  const mo = new MutationObserver(tryMount);
  mo.observe(document.body, { childList: true, subtree: true });
})();


/* -----------------------------------------------------------
   Dark Mode Umschalter (global)
----------------------------------------------------------- */
const themeSwitch = document.getElementById("themeSwitch");
if (themeSwitch) {
  themeSwitch.addEventListener("change", () => {
    document.body.classList.toggle("dark", themeSwitch.checked);
    localStorage.setItem("darkMode", themeSwitch.checked ? "true" : "false");
  });

  if (localStorage.getItem("darkMode") === "true") {
    themeSwitch.checked = true;
    document.body.classList.add("dark");
  }
}

/* ========= HUD im Level: Herzen, Punkte, Streak ========= */
(function () {
  const HEARTS_TOTAL = 3;
  const POINTS_CORRECT = 100;

  function createHUD() {
    const el = document.createElement("div");
    el.className = "hud";
    el.innerHTML = `
      <div class="hud__left">
        <div class="hud__hearts" aria-label="Leben"></div>
      </div>
      <div class="hud__right">
        <span class="hud__pill">Punkte: <b id="hudScore">0</b></span>
        <span class="hud__pill">Streak: <b id="hudStreak">0</b></span>
      </div>
    `;
    return el;
  }

  // setzt/aktualisiert HUD im aktuellen Level-Container
  function mountHUD(container) {
    container = container || document.getElementById("gameContainer");
    if (!container) return;

    // alte HUD entfernen (falls neu gerendert)
    container.querySelector(".hud")?.remove();

    const hud = createHUD();
    container.prepend(hud);

    let lives  = HEARTS_TOTAL;
    let score  = 0;
    let streak = 0;

    function render() {
      const hearts = hud.querySelector(".hud__hearts");
      hearts.innerHTML = "";
      for (let i = 0; i < HEARTS_TOTAL; i++) {
        const span = document.createElement("span");
        span.textContent = i < lives ? "❤️" : "🤍";
        hearts.appendChild(span);
      }
      hud.querySelector("#hudScore").textContent  = String(score);
      hud.querySelector("#hudStreak").textContent = String(streak);
    }
    render();

    function onCorrect() { score += POINTS_CORRECT; streak += 1; render(); }
    function onWrong()   { streak = 0; if (lives > 0) lives -= 1; render(); }

    // an deine globalen Events andocken
    const c = () => onCorrect();
    const w = () => onWrong();
    document.addEventListener("answer:correct", c);
    document.addEventListener("answer:wrong",   w);

    // beim Entfernen des HUDs sauber lösen
    const obs = new MutationObserver(() => {
      if (!hud.isConnected) {
        document.removeEventListener("answer:correct", c);
        document.removeEventListener("answer:wrong",   w);
        obs.disconnect();
      }
    });
    obs.observe(container, { childList: true, subtree: false });
  }

  // global verfügbar
  window.mountHUD = mountHUD;
})();