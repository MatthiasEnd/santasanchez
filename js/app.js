// Lucky Sanchez: Christmas Special (v2.5) - Mobile-First Indie UI Router
(function () {
  const LSX = window.LSX;
  const t = (path) => LSX.t(LSX.storage.get().lang, path);

  const screens = {
    menu: document.getElementById('screen-menu'),
    levels: document.getElementById('screen-levels'),
    instructions: document.getElementById('screen-instructions'),
    credits: document.getElementById('screen-credits'),
    game: document.getElementById('screen-game'),
  };

  const pauseModal = document.getElementById('pause-modal');
  const settingsModal = document.getElementById('settings-modal');
  const winModal = document.getElementById('win-modal');

  let activeScreen = 'menu';
  let activeChapter = 0;
  let returnFromSub = 'menu';
  let hintTimeout = null;
  let lastWinInfo = null;
  let reloadPending = false;   // A new version is ready: reload as soon as the player is back in the menu
  let menuSnowRunning = false;

  const canvas = document.getElementById('game-canvas');
  const engine = new LSX.ChristmasEngine(canvas, {
    onHudUpdate(s) { updateHud(s); },
    onWin(info) { lastWinInfo = info; showWinModal(info); },
  });

  const PORTRAIT_BLOCK_MQ = '(orientation: portrait) and (max-width: 680px), (orientation: portrait) and (hover: none) and (pointer: coarse)';

  const portraitMq = window.matchMedia(PORTRAIT_BLOCK_MQ);

  function isOverlayPaused() {
    return (
      portraitMq.matches ||
      !pauseModal.classList.contains('hidden') ||
      !settingsModal.classList.contains('hidden')
    );
  }

  function syncPauseState() {
    engine.setPaused(isOverlayPaused());
  }

  function showScreen(name) {
    pauseModal.classList.add('hidden');
    settingsModal.classList.add('hidden');
    winModal.classList.add('hidden');
    if (activeScreen === 'game' && name !== 'game') {
      engine.stop();
    }
    Object.entries(screens).forEach(([k, el]) => el.classList.toggle('active', k === name));
    activeScreen = name;
    applyTranslations();
    if (name === 'levels') {
      const save = LSX.storage.get();
      let nextIdx = 0;
      for (let i = 0; i < window.LSX_LEVELS.length; i++) {
        if (save.unlocked[i] && !save.stars[i]) { nextIdx = i; break; }
        if (save.unlocked[i]) nextIdx = i;
      }
      activeChapter = Math.floor(nextIdx / 6);
      renderLevels();
    }
    if (name === 'menu') {
      if (reloadPending) { window.location.reload(); return; }
      startMenuSnow();
    }
    if (name === 'game') {
      engine.start();
      syncPauseState();
    }
    if (LSX.music) {
      if (name !== 'game' && LSX.music.setTipsy) LSX.music.setTipsy(0);
      LSX.music.setTrack(name === 'game' ? 'game' : 'menu');
    }
  }

  function openSettings() {
    settingsModal.classList.remove('hidden');
    applyTranslations();
    syncPauseState();
  }

  function closeSettings() {
    settingsModal.classList.add('hidden');
    syncPauseState();
  }

  function openPause() {
    if (activeScreen !== 'game' || !winModal.classList.contains('hidden')) return;
    pauseModal.classList.remove('hidden');
    applyTranslations();
    syncPauseState();
  }

  function closePause() {
    pauseModal.classList.add('hidden');
    syncPauseState();
  }

  function starsHtml(count, size) {
    let out = '';
    for (let i = 0; i < 3; i++) {
      const src = i < count ? 'assets/ui/star_full.png' : 'assets/ui/star_empty.png';
      out += `<img class="star-icon" src="${src}" style="width:${size}px;height:${size}px" alt="" />`;
    }
    return out;
  }

  // Only touch the DOM when something changed: every write repaints the painted HUD
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && el.textContent !== text) el.textContent = text;
  }

  function updateHud(s) {
    if (!s) return;
    const lang = LSX.storage.get().lang;
    const lv = window.LSX_LEVELS[s.levelId];
    setText('game-level-pill', lv.name[lang] || lv.name.en);
    setText('hud-moves', `${t('hud.moves')}: ${s.moves}`);
    setText('hud-cookies-val', `${s.cookies}`);
    setText('hud-moves-mini', `${t('hud.moves')}: ${s.moves}`);
    setText('hud-cookies-mini', `${s.cookies}`);
    setText('hud-gluhwein-label', t('hud.gluhwein'));
    document.getElementById('hud-gluhwein-fill').style.width = `${(s.gluhwein / 4) * 100}%`;
    setText('hud-gluhwein-val', `${s.gluhwein}/4`);
    document.getElementById('btn-hud-undo').disabled = s.undoStack.length === 0 || s.won;

    // Contextually hide the Glühwein vial when the level has no mulled wine & player is sober
    const hasGluhwein = s.gluhwein > 0 || s.pickups.some((p) => p.kind === 'gluhwein');
    const gluhWrap = document.querySelector('.gluhwein-wrap');
    if (gluhWrap) gluhWrap.classList.toggle('gluh-empty', !hasGluhwein);

    const badge = document.getElementById('drunk-badge');
    setText('drunk-badge', t('hud.drunkAlert'));
    badge.classList.toggle('hidden', !s.drunk);
    if (LSX.music && LSX.music.setTipsy) {
      LSX.music.setTipsy(Math.max(0, Math.min(1, (s.gluhwein || 0) / 4)));
    }
  }

  function showWinModal(info) {
    const isLast = info.levelId >= window.LSX_LEVELS.length - 1;
    document.getElementById('win-stars').innerHTML = starsHtml(info.stars, 42);
    document.getElementById('win-title').textContent = isLast ? t('hud.allDoneTitle') : t('hud.winTitle');
    document.getElementById('win-body').textContent = isLast
      ? t('hud.allDoneBody')
      : t('hud.winMoves').replace('{m}', info.moves).replace('{p}', info.par);
    document.getElementById('btn-win-replay').textContent = t('hud.replay');
    document.getElementById('btn-win-next').textContent = isLast ? t('hud.backToMenu') : t('hud.nextLevel');
    winModal.classList.remove('hidden');
  }

  function startLevel(id) {
    winModal.classList.add('hidden');
    pauseModal.classList.add('hidden');
    settingsModal.classList.add('hidden');
    engine.loadLevel(id);
    showScreen('game');
    const lang = LSX.storage.get().lang;
    const lv = window.LSX_LEVELS[id];
    const hintEl = document.getElementById('level-hint');
    const hintText = lv.hint[lang] || lv.hint.en;
    hintEl.textContent = hintText;
    hintEl.classList.remove('hidden');
    clearTimeout(hintTimeout);
    const hintDuration = Math.max(8500, Math.min(13000, hintText.length * 105));
    hintTimeout = setTimeout(() => hintEl.classList.add('hidden'), hintDuration);
  }

  const MAP_NODE_POS = [
    { x: 11.5, y: 66 },
    { x: 26.5, y: 27 },
    { x: 42.0, y: 66 },
    { x: 57.5, y: 27 },
    { x: 73.0, y: 66 },
    { x: 88.5, y: 27 },
  ];

  const PER_CHAPTER = 6;
  const CHAPTER_LABELS = {
    de: ['1ter Advent', '2ter Advent', '3ter Advent', '4ter Advent'],
    en: ['1st Advent', '2nd Advent', '3rd Advent', '4th Advent'],
  };

  function renderLevels() {
    const grid = document.getElementById('levels-grid');
    const tabsEl = document.getElementById('chapter-tabs');
    const save = LSX.storage.get();
    const totalChapters = Math.ceil(window.LSX_LEVELS.length / PER_CHAPTER);
    if (activeChapter >= totalChapters) activeChapter = totalChapters - 1;
    if (activeChapter < 0) activeChapter = 0;

    // Render chapter selector pills
    if (tabsEl) {
      tabsEl.innerHTML = '';
      const labels = CHAPTER_LABELS[save.lang] || CHAPTER_LABELS.en;
      for (let c = 0; c < totalChapters; c++) {
        const start = c * PER_CHAPTER;
        const end = Math.min(start + PER_CHAPTER, window.LSX_LEVELS.length);
        let earned = 0;
        let chUnlocked = false;
        for (let i = start; i < end; i++) {
          earned += save.stars[i] || 0;
          if (save.unlocked[i]) chUnlocked = true;
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chapter-tab' + (c === activeChapter ? ' active' : '') + (chUnlocked ? '' : ' locked');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', c === activeChapter ? 'true' : 'false');
        const labelText = labels[c] || `${start + 1}–${end}`;
        btn.innerHTML = `<span class="chapter-tab-title">${labelText}</span><span class="chapter-tab-stars">★ ${earned}/${(end - start) * 3}</span>`;
        btn.addEventListener('click', () => {
          activeChapter = c;
          renderLevels();
        });
        tabsEl.appendChild(btn);
      }
    }

    grid.innerHTML = '';
    const startIdx = activeChapter * PER_CHAPTER;
    const endIdx = Math.min(startIdx + PER_CHAPTER, window.LSX_LEVELS.length);

    for (let idx = startIdx; idx < endIdx; idx++) {
      const lv = window.LSX_LEVELS[idx];
      const unlocked = Boolean(save.unlocked[lv.id]);
      const stars = save.stars[lv.id] || 0;
      const best = save.bestMoves[lv.id];
      const pos = MAP_NODE_POS[idx - startIdx] || { x: 15 + (idx - startIdx) * 14, y: 50 };

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'map-node' + (unlocked ? ' unlocked' : ' locked') + (stars > 0 ? ' done' : '');
      card.style.left = `${pos.x}%`;
      card.style.top = `${pos.y}%`;
      card.disabled = !unlocked;

      const houseWrap = document.createElement('div');
      houseWrap.className = 'map-node-icon';
      const houseImg = document.createElement('img');
      houseImg.className = 'map-house-base';
      houseImg.src = 'assets/sprites/house.png';
      houseImg.alt = '';
      houseWrap.appendChild(houseImg);

      const chimneyImg = document.createElement('img');
      chimneyImg.className = 'map-chimney-overlay';
      chimneyImg.src = unlocked && stars > 0
        ? 'assets/sprites/chimney_open.png'
        : 'assets/sprites/chimney_closed.png';
      chimneyImg.alt = '';
      houseWrap.appendChild(chimneyImg);

      if (!unlocked) {
        const lockImg = document.createElement('img');
        lockImg.className = 'map-lock-badge';
        lockImg.src = 'assets/ui/lock.png';
        lockImg.alt = 'Locked';
        houseWrap.appendChild(lockImg);
      } else {
        const num = document.createElement('span');
        num.className = 'map-num-badge';
        num.textContent = String(lv.id + 1);
        houseWrap.appendChild(num);
      }
      card.appendChild(houseWrap);

      const label = document.createElement('div');
      label.className = 'map-node-label';
      const title = document.createElement('div');
      title.className = 'level-card-title';
      title.textContent = lv.name[save.lang] || lv.name.en;
      label.appendChild(title);

      if (unlocked) {
        const st = document.createElement('div');
        st.className = 'map-node-stars';
        st.innerHTML = starsHtml(stars, 16);
        label.appendChild(st);
      }
      if (best != null) {
        const meta = document.createElement('div');
        meta.className = 'level-card-meta';
        meta.textContent = `${t('levels.best').replace('{n}', best)}`;
        label.appendChild(meta);
      }
      card.appendChild(label);

      if (unlocked) card.addEventListener('click', () => startLevel(lv.id));
      grid.appendChild(card);
    }
  }

  function applyTranslations() {
    const save = LSX.storage.get();
    document.documentElement.lang = save.lang;

    // Menu
    document.getElementById('btn-play').textContent = t('menu.play');
    document.getElementById('btn-levels').textContent = t('menu.levels');
    document.getElementById('btn-install').textContent = t('menu.install');
    document.getElementById('rotate-title').textContent = t('menu.rotateTitle');
    document.getElementById('rotate-body').textContent = t('menu.rotateBody');
    const rotateInstallEl = document.getElementById('rotate-install');
    if (rotateInstallEl) {
      const isInstalled = window.navigator.standalone === true ||
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches;
      rotateInstallEl.classList.toggle('hidden', isInstalled);
      document.getElementById('rotate-install-title').textContent = t('menu.rotateInstallTitle');
      document.getElementById('rotate-install-ios').textContent = t('menu.rotateInstallIos');
      document.getElementById('rotate-install-android').textContent = t('menu.rotateInstallAndroid');
    }

    // Sound toggle medallion icons (Menu & In-Game) — always reflect real playable audio state!
    syncSoundUi();

    // Settings Modal
    document.getElementById('settings-title').textContent = t('menu.settings');
    document.getElementById('btn-set-sound').textContent = isSoundReallyOn() ? `🔊  ${t('menu.soundOn')}` : `🔇  ${t('menu.soundOff')}`;
    document.getElementById('btn-set-snow').textContent = save.snow ? `❄  ${t('menu.snowOn')}` : `❄  ${t('menu.snowOff')}`;
    document.getElementById('btn-set-lang').textContent = `🌐  ${t('menu.langLabel')}: ${save.lang.toUpperCase()}`;
    document.getElementById('btn-set-instr').textContent = t('menu.instructions');
    document.getElementById('btn-set-credits').textContent = t('menu.credits');
    document.getElementById('btn-set-unlock').textContent = t('levels.unlockAll');
    document.getElementById('btn-set-reset').textContent = t('levels.reset');
    document.getElementById('btn-set-close').textContent = t('menu.close');

    // Pause Modal
    document.getElementById('pause-title').textContent = t('hud.pause');
    document.getElementById('btn-pause-resume').textContent = t('hud.resume');
    document.getElementById('btn-pause-retry').textContent = t('hud.retry');
    document.getElementById('btn-pause-instr').textContent = t('hud.howToPlay');
    document.getElementById('btn-pause-levels').textContent = t('hud.menu');
    document.getElementById('btn-pause-settings').textContent = t('hud.settings');
    document.getElementById('btn-pause-home').textContent = t('hud.home');

    // Submenus
    document.getElementById('levels-title').textContent = t('levels.title');
    document.getElementById('instr-title').textContent = t('instructions.title');
    document.getElementById('instr-goal').textContent = t('instructions.goal');
    document.getElementById('instr-controls').textContent = t('instructions.controls');
    const itemsEl = document.getElementById('instr-items');
    itemsEl.innerHTML = '';
    for (const it of t('instructions.items')) {
      const div = document.createElement('div');
      div.className = 'instr-item';
      div.innerHTML = `<img src="${it.img}" alt="" /><div><strong>${it.label}</strong><span>${it.desc}</span></div>`;
      itemsEl.appendChild(div);
    }

    document.getElementById('credits-title').textContent = t('credits.title');
    document.getElementById('credits-body').innerHTML = t('credits.lines')
      .map((l) => (l ? `<div>${l}</div>` : '<div style="height:10px"></div>'))
      .join('');

    // Game HUD
    document.getElementById('btn-hud-undo-label').textContent = t('hud.undo');

    if (activeScreen === 'game' && engine.state) updateHud(engine.state);
    if (activeScreen === 'levels') renderLevels();
  }

  // Menu & Header actions
  document.getElementById('btn-play').addEventListener('click', () => {
    const save = LSX.storage.get();
    let target = 0;
    for (let i = 0; i < window.LSX_LEVELS.length; i++) {
      if (save.unlocked[i] && !save.stars[i]) { target = i; break; }
    }
    startLevel(target);
  });
  document.getElementById('btn-levels').addEventListener('click', () => showScreen('levels'));
  document.getElementById('btn-levels-back').addEventListener('click', () => showScreen('menu'));
  document.getElementById('btn-instr-back').addEventListener('click', () => showScreen(returnFromSub));
  document.getElementById('btn-credits-back').addEventListener('click', () => showScreen(returnFromSub));

  function isSoundReallyOn() {
    return Boolean(LSX.storage.get().sound && LSX.music && LSX.music.isActive());
  }

  function syncSoundUi() {
    const on = isSoundReallyOn();
    const soundSrc = on ? 'assets/ui/btn_sound_on.png' : 'assets/ui/btn_sound_off.png';
    const imgMenuSound = document.getElementById('img-menu-sound');
    const imgGameSound = document.getElementById('img-game-sound');
    if (imgMenuSound) imgMenuSound.src = soundSrc;
    if (imgGameSound) imgGameSound.src = soundSrc;
    const setSoundBtn = document.getElementById('btn-set-sound');
    if (setSoundBtn) setSoundBtn.textContent = on ? `🔊  ${t('menu.soundOn')}` : `🔇  ${t('menu.soundOff')}`;
  }
  window.LSX.onAudioUiSync = syncSoundUi;

  function toggleSound() {
    const next = !isSoundReallyOn();
    LSX.storage.set({ sound: next });
    if (next) {
      LSX.unlockAudio();
      if (LSX.music) LSX.music.start(activeScreen === 'game' ? 'game' : 'menu');
    } else {
      if (LSX.music) LSX.music.stop();
    }
    syncSoundUi();
  }

  // Sound medallion buttons (Main Menu & In-Game)
  document.getElementById('btn-menu-sound').addEventListener('click', toggleSound);
  document.getElementById('btn-game-sound').addEventListener('click', toggleSound);

  // Settings modal bindings
  document.getElementById('btn-open-settings').addEventListener('click', openSettings);
  document.getElementById('btn-set-close').addEventListener('click', closeSettings);
  document.getElementById('btn-set-sound').addEventListener('click', toggleSound);
  document.getElementById('btn-set-snow').addEventListener('click', () => {
    LSX.storage.set({ snow: !LSX.storage.get().snow });
    applyTranslations();
  });
  document.getElementById('btn-set-lang').addEventListener('click', () => {
    LSX.storage.set({ lang: LSX.storage.get().lang === 'de' ? 'en' : 'de' });
    applyTranslations();
  });
  document.getElementById('btn-set-instr').addEventListener('click', () => {
    returnFromSub = activeScreen === 'game' ? 'game' : 'menu';
    showScreen('instructions');
  });
  document.getElementById('btn-set-credits').addEventListener('click', () => {
    returnFromSub = activeScreen === 'game' ? 'game' : 'menu';
    showScreen('credits');
  });
  document.getElementById('btn-set-unlock').addEventListener('click', () => {
    LSX.storage.unlockAll();
    if (activeScreen === 'levels') renderLevels();
    closeSettings();
  });
  document.getElementById('btn-set-reset').addEventListener('click', () => {
    if (confirm(t('levels.confirmReset'))) {
      LSX.storage.reset();
      if (activeScreen === 'levels') renderLevels();
      closeSettings();
    }
  });

  // Pause modal bindings
  document.getElementById('btn-game-pause').addEventListener('click', openPause);
  document.getElementById('btn-pause-resume').addEventListener('click', closePause);
  document.getElementById('btn-pause-retry').addEventListener('click', () => {
    closePause();
    engine.retry();
  });
  document.getElementById('btn-pause-instr').addEventListener('click', () => {
    returnFromSub = 'game';
    showScreen('instructions');
  });
  document.getElementById('btn-pause-levels').addEventListener('click', () => showScreen('levels'));
  document.getElementById('btn-pause-settings').addEventListener('click', () => {
    pauseModal.classList.add('hidden');
    openSettings();
  });
  document.getElementById('btn-pause-home').addEventListener('click', () => showScreen('menu'));

  // Game HUD Undo
  document.getElementById('btn-hud-undo').addEventListener('click', () => engine.undo());

  // Win Modal
  document.getElementById('btn-win-replay').addEventListener('click', () => {
    if (lastWinInfo) startLevel(lastWinInfo.levelId);
  });
  document.getElementById('btn-win-next').addEventListener('click', () => {
    if (!lastWinInfo) return;
    if (lastWinInfo.levelId >= window.LSX_LEVELS.length - 1) showScreen('menu');
    else startLevel(lastWinInfo.levelId + 1);
  });

  // Keyboard shortcuts
  const KEYS = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      if (!settingsModal.classList.contains('hidden')) { closeSettings(); return; }
      if (!pauseModal.classList.contains('hidden')) { closePause(); return; }
      if (activeScreen === 'game') { openPause(); return; }
      if (activeScreen === 'instructions' || activeScreen === 'credits') { showScreen(returnFromSub); return; }
      if (activeScreen === 'levels') { showScreen('menu'); return; }
    }
    if (activeScreen !== 'game' || isOverlayPaused()) return;
    const d = KEYS[e.code];
    if (d) { e.preventDefault(); engine.setDirectionHeld(d, true); return; }
    if (e.code === 'KeyZ' || e.code === 'Backspace') { e.preventDefault(); engine.undo(); }
    else if (e.code === 'KeyR') { e.preventDefault(); engine.retry(); }
  });
  window.addEventListener('keyup', (e) => {
    const d = KEYS[e.code];
    if (d) engine.setDirectionHeld(d, false);
  });
  window.addEventListener('blur', () => engine.resetInputs());

  // Swipe + Tap-to-Walk on canvas
  let ptrStart = null;
  let swipeHeld = null;
  let didSwipe = false;
  const SWIPE_PX = 24;

  canvas.addEventListener('pointerdown', (e) => {
    if (activeScreen !== 'game' || isOverlayPaused()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    ptrStart = { x: e.clientX, y: e.clientY };
    swipeHeld = null;
    didSwipe = false;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!ptrStart || activeScreen !== 'game' || isOverlayPaused()) return;
    const dx = e.clientX - ptrStart.x;
    const dy = e.clientY - ptrStart.y;
    if (Math.hypot(dx, dy) < SWIPE_PX) return;
    didSwipe = true;
    const dir = Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? 'right' : 'left')
      : (dy > 0 ? 'down' : 'up');
    if (dir !== swipeHeld) {
      if (swipeHeld) engine.setDirectionHeld(swipeHeld, false);
      swipeHeld = dir;
      engine.queueDirection(dir);
      engine.setDirectionHeld(dir, true);
      ptrStart = { x: e.clientX, y: e.clientY };
    }
  });

  function finishPointer(e) {
    if (swipeHeld) {
      engine.setDirectionHeld(swipeHeld, false);
      swipeHeld = null;
    } else if (ptrStart && !didSwipe && e && e.type === 'pointerup') {
      const rect = canvas.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = (e.clientY - rect.top) / rect.height;
      const pt = engine.screenToWorld(normX, normY);
      engine.handleTap(pt.x, pt.y);
    }
    ptrStart = null;
    didSwipe = false;
  }
  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', () => finishPointer(null));

  // Auto-pause in phone/tablet portrait mode
  if (portraitMq.addEventListener) portraitMq.addEventListener('change', syncPauseState);
  window.addEventListener('resize', syncPauseState);
  window.addEventListener('orientationchange', syncPauseState);
  // Fix iOS/iPadOS standalone PWA black-translucent ~20-24px bottom viewport gap
  function syncStandaloneViewport() {
    const root = document.documentElement;
    const isStandalone = window.navigator.standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches;
    const isAppleTouch = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!isStandalone || !isAppleTouch) {
      root.style.removeProperty('--app-height');
      root.classList.remove('ios-standalone');
      return;
    }
    root.classList.add('ios-standalone');
    const sw = window.screen.width || 0;
    const sh = window.screen.height || 0;
    const screenLong = Math.max(sw, sh);
    const screenShort = Math.min(sw, sh);
    const isLandscape = window.innerWidth >= window.innerHeight;
    const expectedW = isLandscape ? screenLong : screenShort;
    const expectedH = isLandscape ? screenShort : screenLong;
    const gap = expectedH - window.innerHeight;
    // Extend only in true fullscreen (not Split View / Stage Manager) when WebKit clips the bottom 1..44px
    if (Math.abs(window.innerWidth - expectedW) <= 4 && gap > 0 && gap <= 44) {
      root.style.setProperty('--app-height', `${expectedH}px`);
    } else {
      root.style.removeProperty('--app-height');
    }
  }
  syncStandaloneViewport();
  window.addEventListener('resize', syncStandaloneViewport);
  window.addEventListener('orientationchange', () => setTimeout(syncStandaloneViewport, 120));

  syncPauseState();

  // PWA install prompt & offline service worker
  let deferredPrompt = null;
  const installBtn = document.getElementById('btn-install');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.remove('hidden');
  });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (_) {}
    deferredPrompt = null;
    installBtn.classList.add('hidden');
  });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    // First visit: the page is already up to date, so no reload. Updates never interrupt a running level.
    let hadController = Boolean(navigator.serviceWorker.controller);
    let reloadedForSw = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) { hadController = true; return; }
      if (reloadedForSw) return;
      reloadedForSw = true;
      if (activeScreen === 'menu') window.location.reload();
      else reloadPending = true;
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        try { reg.update(); } catch (_) {}
      }).catch(() => {});
    });
  }

  // Gentle 4-frame idle animation for frontal Santa Sanchez on the main menu.
  // The soft shadow is baked in once per frame instead of being re-filtered on every swap.
  const menuSantaEl = document.getElementById('menu-santa');
  const menuSantaCtx = menuSantaEl.getContext('2d');
  const santaFrames = [];
  let santaFrontIdx = 0;

  function drawMenuSanta() {
    const frame = santaFrames[santaFrontIdx];
    if (!frame) return;
    menuSantaCtx.clearRect(0, 0, menuSantaEl.width, menuSantaEl.height);
    menuSantaCtx.drawImage(frame, 0, 0);
  }

  [0, 1, 2, 3].forEach((i) => {
    const src = `assets/sprites/santa_front${i ? `_${i}` : ''}.png`;
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas');
      c.width = menuSantaEl.width;
      c.height = menuSantaEl.height;
      const cx = c.getContext('2d');
      cx.shadowColor = 'rgba(8, 12, 24, 0.55)';
      cx.shadowBlur = 22;
      cx.shadowOffsetY = 12;
      cx.drawImage(im, 0, 0, c.width, c.height);
      santaFrames[i] = c;
      if (i === santaFrontIdx) drawMenuSanta();
    };
    im.src = src;
  });
  setInterval(() => {
    if (activeScreen !== 'menu' || document.hidden) return;
    santaFrontIdx = (santaFrontIdx + 1) % 4;
    drawMenuSanta();
  }, 280);

  // Animated watercolor snowstorm canvas on the Main Menu (30 fps is plenty for drifting snow)
  const menuSnowCanvas = document.getElementById('menu-snow-canvas');
  const menuSnowCtx = menuSnowCanvas ? menuSnowCanvas.getContext('2d') : null;
  const menuSnow = new LSX.WatercolorSnow(896, 632, 120);
  let lastSnowTs = 0;
  let menuSnowVisible = false;

  function animateMenuSnow(now) {
    if (activeScreen !== 'menu') { menuSnowRunning = false; return; }
    requestAnimationFrame(animateMenuSnow);
    if (now - lastSnowTs < 30) return;
    const dt = Math.min(now - lastSnowTs, 100) / 1000;
    lastSnowTs = now;
    const snowOn = LSX.storage.get().snow;
    if (!snowOn && !menuSnowVisible) return;
    menuSnowCtx.clearRect(0, 0, 896, 632);
    menuSnowVisible = snowOn;
    if (snowOn) {
      menuSnow.density = engine.snow.density;
      menuSnow.update(dt);
      menuSnow.draw(menuSnowCtx);
    }
  }

  function startMenuSnow() {
    if (menuSnowRunning || !menuSnowCtx) return;
    menuSnowRunning = true;
    lastSnowTs = performance.now();
    requestAnimationFrame(animateMenuSnow);
  }
  startMenuSnow();

  // Always start muted on every fresh app launch; only the explicit Sound/Unmute button turns audio ON
  LSX.storage.set({ sound: false });
  if (LSX.music) LSX.music.stop();

  LSX.loadAssets().then(() => applyTranslations());
  applyTranslations();
})();
