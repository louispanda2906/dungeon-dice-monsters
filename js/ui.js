/**
 * Dungeon Dice Monsters v4.0 - Master UI Controller
 * Features:
 * - Minimalist Chakra Petch UI & Touch/Mouse Swipeable Sliders
 * - Spinning Gacha Prize Wheel (Daily Free Spin + Gold Spin) & Pack Shop
 * - Explicit Manual Normal Attack vs Skill Choice (no accidental auto-attack)
 * - Pre-Summon Clickable Skill Detail Icons & Modal across all dice views
 * - AI Optimal Dungeon Net & Placement Advisor for Human Players
 * - Unmistakable Turn Transition Banner & Live Turn Badges
 * - Sequential Online Packet Queue + Fair-Bag Crypto Dice Sync
 */

(function () {
  const engine = new window.DDMEngine();
  const ai = new window.DDM_AI(engine);
  const online = window.DDMOnline;

  const DECK_SIZE = window.DDM_DATA.DECK_SIZE || 15;
  const SAVE_STORAGE_KEY = 'ddm_v40_player_save';

  function sortDeckByLevel(deckArr) {
    if (!Array.isArray(deckArr)) return [];
    const db = window.DDM_DATA.MONSTER_DB;
    return [...deckArr].sort((idA, idB) => {
      const a = db[idA];
      const b = db[idB];
      const lvDiff = (a ? a.level : 0) - (b ? b.level : 0);
      if (lvDiff !== 0) return lvDiff;
      return (a ? a.name : idA).localeCompare(b ? b.name : idB, 'vi');
    });
  }
  const LEGACY_SAVE_KEY = 'ddm_v31_player_save';

  function createDefaultProfile() {
    const ownedDice = {};
    window.DDM_DATA.STARTER_BASIC_DECK.forEach(mid => {
      ownedDice[mid] = (ownedDice[mid] || 0) + 1;
    });
    return {
      version: 40,
      gold: 250,
      clearedStage: 0,
      unlockedUniverses: ['yugioh'],
      unlockedChars: ['yugi'],
      ownedDice,
      savedDeck: [...window.DDM_DATA.STARTER_BASIC_DECK],
      adminUnlocked: false,
      tutorialCompleted: false,
      lastFreeSpinDate: ''
    };
  }

  function sanitizeProfile(rawObj) {
    const base = createDefaultProfile();
    if (!rawObj || typeof rawObj !== 'object') return base;
    const validUnis = Object.keys(window.DDM_DATA.UNIVERSES);
    const validChars = Object.keys(window.DDM_DATA.CHARACTERS);
    const validMons = window.DDM_DATA.MONSTER_DB;

    const unlockedUniverses = Array.isArray(rawObj.unlockedUniverses)
      ? rawObj.unlockedUniverses.filter(u => validUnis.includes(u))
      : ['yugioh'];
    if (!unlockedUniverses.includes('yugioh')) unlockedUniverses.unshift('yugioh');
    if (rawObj.adminUnlocked || (typeof rawObj.clearedStage === 'number' && rawObj.clearedStage >= 5)) {
      validUnis.forEach(u => {
        if (!unlockedUniverses.includes(u)) unlockedUniverses.push(u);
      });
    }

    const unlockedChars = Array.isArray(rawObj.unlockedChars)
      ? rawObj.unlockedChars.filter(c => validChars.includes(c))
      : ['yugi'];
    if (!unlockedChars.includes('yugi')) unlockedChars.unshift('yugi');

    const ownedDice = { ...base.ownedDice };
    if (rawObj.ownedDice && typeof rawObj.ownedDice === 'object') {
      Object.entries(rawObj.ownedDice).forEach(([k, v]) => {
        if (validMons[k] && typeof v === 'number' && v > 0) {
          ownedDice[k] = Math.min(3, Math.max(ownedDice[k] || 0, v));
        }
      });
    }

    let savedDeck = [...base.savedDeck];
    if (Array.isArray(rawObj.savedDeck) && rawObj.savedDeck.length >= 12) {
      const seen = new Set();
      const cleaned = [];
      rawObj.savedDeck.forEach(mid => {
        if (cleaned.length < DECK_SIZE && validMons[mid] && !seen.has(mid)) {
          seen.add(mid);
          cleaned.push(mid);
        }
      });
      for (const fallbackId of base.savedDeck) {
        if (cleaned.length >= DECK_SIZE) break;
        if (!seen.has(fallbackId)) {
          seen.add(fallbackId);
          cleaned.push(fallbackId);
        }
      }
      if (cleaned.length === DECK_SIZE) savedDeck = sortDeckByLevel(cleaned);
    }

    return {
      ...base,
      ...rawObj,
      version: 40,
      unlockedUniverses,
      unlockedChars,
      ownedDice,
      savedDeck,
      tutorialCompleted: !!(rawObj.tutorialCompleted || rawObj.adminUnlocked || (typeof rawObj.clearedStage === 'number' && rawObj.clearedStage > 0)),
      lastFreeSpinDate: typeof rawObj.lastFreeSpinDate === 'string' ? rawObj.lastFreeSpinDate : ''
    };
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);
      if (!raw) return createDefaultProfile();
      return sanitizeProfile(JSON.parse(raw));
    } catch (_) {
      return createDefaultProfile();
    }
  }

  let Profile = loadProfile();

  function saveProfile() {
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(Profile));
    } catch (_) {}
    syncProfileHeaderUI();
  }

  function syncProfileHeaderUI() {
    const goldEl = document.getElementById('profile-gold-val');
    if (goldEl) goldEl.textContent = Profile.gold.toLocaleString();
    const gachaGold = document.getElementById('gacha-gold-val');
    if (gachaGold) gachaGold.textContent = Profile.gold.toLocaleString();
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  const UIState = {
    p1Universe: 'yugioh',
    p2Universe: 'yugioh',
    deckFilterUni: 'all',

    p1Char: 'yugi',
    p2Char: 'joey',
    mode: 'campaign',
    campaignStage: Math.min(window.DDM_DATA.CAMPAIGN_STAGES.length, (Profile.clearedStage || 0) + 1),
    campaignArcTab: null,
    aiDifficulty: 'hard',
    boardType: 'classic',
    bestOf: 1,
    series: { bestOf: 1, gameIndex: 1, p1Wins: 0, p2Wins: 0, history: [] },
    onlineTab: 'host',
    customDeck: [...Profile.savedDeck],
    tempDeck: [],
    tempPoolSelection: [],

    zoomedIn: false,
    boardZoom: 1.0,
    aiBusy: false,
    waitingRemote: false,
    onlineWaitTimer: null,
    onlineWaitPendingAttack: null,
    reactionTimerHandle: null,
    tutorialEnemySummoned: false,
    tutorialTargetCell: null,
    onlineOpponentLeftShown: false,
    turnSecondsLeft: 60,
    turnTimerHandle: null,
    turnToastTimer: null,
    matchStartTime: 0,
    matchClockHandle: null,

    // Summon / Dimension placement + AI Advisor state
    placingDieUid: null,
    netIndex: 0,
    netRotation: 0,
    netFlipped: false,
    previewAnchor: null,
    aiNetSuggestions: [],
    aiNetSuggestIdx: 0,
    aiNetHintText: '',
    unfoldedCellsAnim: new Map(),
    dyingUnitsAnim: new Map(),
    dimToolbarCollapsed: false,
    pendingSkipOrigin: null,

    // Unit selection & Explicit Action Mode: 'MOVE' | 'ATTACK' | 'MAGIC'
    selectedUnitId: null,
    inspectedEntity: null,
    inspectedP1: null,
    inspectedP2: null,
    actionSubMode: 'MOVE',
    mobileActionMenuClosed: false,

    // Gacha Wheel state
    gachaTab: 'wheel',
    wheelSpinning: false,
    wheelAngle: 0,

    // Online sequential async packet queue
    onlineQueue: [],
    onlineProcessing: false,

    cutinSkipFn: null
  };

  const FACE_ROTATIONS = [
    [0, 0],
    [0, 180],
    [0, -90],
    [0, 90],
    [-90, 0],
    [90, 0]
  ];

  const sleep = (ms) => new Promise(res => setTimeout(res, ms));
  const el = (id) => document.getElementById(id);
  const starsOf = (lv) => window.DDM_DATA.formatLevelStars(lv);

  function isLocalHumanTurn() {
    if (UIState.aiBusy || UIState.waitingRemote || engine.phase === 'GAMEOVER') return false;
    if (engine.mode === 'ai' || engine.mode === 'campaign') return engine.currentPlayer === 1;
    if (engine.mode === 'online') return engine.currentPlayer === online.myPlayerId;
    return true;
  }

  // ==================== UNIVERSAL TOUCH & MOUSE DRAG-SWIPE HELPER ====================
  function enableDragSwipe(container) {
    if (!container || container.dataset.swipeReady === '1') return;
    container.dataset.swipeReady = '1';

    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let moved = false;

    container.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return; // native smooth touch momentum
      if (e.button !== 0) return;
      isDown = true;
      moved = false;
      startX = e.clientX;
      scrollStart = container.scrollLeft;
      container.classList.add('dragging');
    });

    container.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      container.scrollLeft = scrollStart - dx;
    });

    const stopDrag = () => {
      if (!isDown) return;
      isDown = false;
      container.classList.remove('dragging');
      if (moved) {
        const suppress = (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        container.addEventListener('click', suppress, { capture: true, once: true });
        setTimeout(() => container.removeEventListener('click', suppress, { capture: true }), 80);
      }
    };

    container.addEventListener('pointerup', stopDrag);
    container.addEventListener('pointerleave', stopDrag);
    container.addEventListener('pointercancel', stopDrag);
  }

  function initAllSwipeTracks() {
    document.querySelectorAll('.swipe-track').forEach(enableDragSwipe);
  }

  // ==================== PRE-SUMMON SKILL DETAIL ICON & MODAL (NEW v4.0) ====================
  function buildSkillPeekBadge(m) {
    if (!m || (!m.magic && !m.trap)) return '';
    const isTrapOnly = !m.magic && !!m.trap;
    const icon = m.magic && m.trap ? '✨⚡' : (m.magic ? '✨' : '⚡');
    return `<button type="button" class="skill-peek-btn ${isTrapOnly ? 'trap-only' : ''}" data-skill-mid="${m.id}" title="Xem chi tiết kỹ năng ${m.name}">${icon}</button>`;
  }

  function buildLordSkillBadge(c) {
    if (!c || !c.masterSkill) return '';
    return `<button type="button" class="skill-peek-btn lord-skill-btn" data-lord-skill="${c.id}" title="Xem Kỹ Năng Chúa Tể ${c.name}">👑</button>`;
  }

  function bindLordSkillButtons(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-lord-skill]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        window.SFX.click();
        openLordSkillModal(btn.dataset.lordSkill);
      });
    });
  }

  function openLordSkillModal(charId) {
    const c = window.DDM_DATA.CHARACTERS[charId];
    if (!c) return;
    const uni = window.DDM_DATA.UNIVERSES[c.universe];
    const ms = c.masterSkill;
    el('skill-preview-title').textContent = `👑 Kỹ Năng Chúa Tể — ${c.name}`;
    el('skill-preview-body').innerHTML = `
      <div class="inspect-wrap">
        <div class="inspect-top">
          <div class="inspect-art">${c.svg}</div>
          <div>
            <strong>${c.name}</strong>
            <div style="font-size:0.74rem; color:#ffd166">${c.title}</div>
            <div style="font-size:0.7rem; color:#94a3b8">${uni ? uni.name : ''}</div>
          </div>
        </div>
        ${ms ? `
          <div class="skill-box trap-box">
            <div style="font-weight:700; color:#ffd166; margin-bottom:4px">👑 Thức Tỉnh Chúa Tể: ${ms.name}</div>
            <div style="font-size:0.76rem; color:#f8fafc">${ms.desc}</div>
          </div>
        ` : ''}
        <div style="font-size:0.74rem; font-style:italic; color:#cbd5e1; padding:6px 8px; background:rgba(0,0,0,0.35); border-radius:7px">“${c.quote}”</div>
      </div>
    `;
    el('skill-preview-modal').classList.remove('hidden');
  }

  function bindSkillPeekButtons(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-skill-mid]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        window.SFX.click();
        openSkillPreviewModal(btn.dataset.skillMid);
      });
    });
  }

  function openSkillPreviewModal(monsterId) {
    const m = window.DDM_DATA.MONSTER_DB[monsterId];
    if (!m) return;

    const uni = window.DDM_DATA.UNIVERSES[m.universe];
    const shapeNames = { SELF: 'Bản thân', DIAMOND: 'Vùng Kim Cương', LINE: 'Trục Thẳng Hàng', AROUND_8: '8 Ô Xung Quanh' };
    const facesHtml = m.faces.map(f => `<div class="face-mini">${window.DDM_DATA.getCrestSVG(f.type, f.mult, m.level)}</div>`).join('');
    const probInfo = window.DDM_DATA.DICE_LV_PROBABILITY[m.level];

    let magicBlock = '';
    if (m.magic) {
      const costsHTML = window.DDM_DATA.formatSkillCostsHTML(m.magic.costs);
      const shapeTxt = shapeNames[m.magic.shape] || m.magic.shape;
      const rangeTxt = m.magic.range > 0 ? `Tầm ${m.magic.range} ô (${shapeTxt})` : shapeTxt;
      const cdTxt = m.magic.cooldown > 0 ? `⏳ Hồi chiêu ${m.magic.cooldown} lượt` : '⚡ Không hồi chiêu';
      magicBlock = `
        <div class="skill-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px; margin-bottom:4px">
            <strong style="color:#e9d5ff">✨ ${m.magic.name}</strong>
            <span class="cost-crest-group">${costsHTML}</span>
          </div>
          <div style="font-size:0.7rem; color:#bae6fd; margin-bottom:4px">📐 ${rangeTxt} · ${cdTxt}</div>
          <div>${m.magic.desc}</div>
        </div>
      `;
    }

    let trapBlock = '';
    if (m.trap) {
      const trapCostHTML = window.DDM_DATA.formatSkillCostsHTML({ TRAP: m.trap.cost });
      trapBlock = `
        <div class="skill-box trap-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px; margin-bottom:4px">
            <strong style="color:#fed7aa">⚡ Bẫy: ${m.trap.name}</strong>
            <span class="cost-crest-group">${trapCostHTML}</span>
          </div>
          <div>${m.trap.desc}</div>
        </div>
      `;
    }

    el('skill-preview-title').textContent = `✨ Kỹ Năng — ${m.name}`;
    el('skill-preview-body').innerHTML = `
      <div class="inspect-wrap">
        <div class="inspect-top">
          <div class="inspect-art">${m.svg}</div>
          <div>
            <strong>${m.name}</strong>
            <div style="font-size:0.74rem; color:#fbbf24">${starsOf(m.level)} · ${m.tribe} ${m.flying ? '· 🪽Bay' : ''} ${m.speed > 1 ? `· 👟×${m.speed}` : ''}</div>
            <div style="font-size:0.7rem; color:#94a3b8">${uni ? uni.name : ''}</div>
          </div>
        </div>
        <div class="inspect-stats">
          <span class="stat-pill">❤️ HP: ${m.hp}</span>
          <span class="stat-pill">⚔️ ATK: ${m.atk}</span>
          <span class="stat-pill">🛡️ DEF: ${m.def}</span>
        </div>
        ${m.passiveDesc ? `<div style="font-size:0.74rem; color:#bae6fd">🔹 <strong>Nội tại:</strong> ${m.passiveDesc}</div>` : ''}
        ${magicBlock}
        ${trapBlock}
        ${!m.magic && !m.trap ? `<div class="modal-hint">Quái thú này không có kỹ năng chủ động hay bẫy, tập trung vào chỉ số chiến đấu cơ bản.</div>` : ''}
        <div style="font-size:0.68rem; color:#94a3b8">${probInfo ? `🎲 ${probInfo.label}` : ''}</div>
        <div class="faces-preview">${facesHtml}</div>
      </div>
    `;
    el('skill-preview-modal').classList.remove('hidden');
  }

  // ==================== CLEAR TURN TRANSITION BANNER (BUG #2 FIX) ====================
  function showTurnNotificationBanner() {
    const toast = el('turn-toast');
    const card = el('turn-toast-card');
    const titleEl = el('turn-toast-title');
    const subEl = el('turn-toast-sub');
    if (!toast || !card || engine.phase === 'GAMEOVER') return;

    const curP = engine.players[engine.currentPlayer];
    if (!curP) return;

    const myTurn = isLocalHumanTurn();
    if (window.SFX && typeof window.SFX.turnStart === 'function') {
      window.SFX.turnStart(myTurn);
    }

    card.classList.toggle('enemy-turn', !myTurn);
    if (engine.mode === 'pvp') {
      const icon = engine.currentPlayer === 1 ? '🔵' : '🔴';
      titleEl.textContent = `${icon} LƯỢT NGƯỜI CHƠI ${engine.currentPlayer}: ${curP.name.toUpperCase()}`;
      subEl.textContent = `Lượt ${engine.turnNumber} · Chọn 3 xúc xắc và Đổ!`;
    } else if (myTurn) {
      titleEl.textContent = `⚔️ ĐẾN LƯỢT CỦA BẠN! (${curP.name})`;
      subEl.textContent = `Lượt ${engine.turnNumber} · Hãy chọn & đổ xúc xắc`;
    } else {
      titleEl.textContent = `⏳ LƯỢT ĐỐI THỦ: ${curP.name.toUpperCase()}`;
      subEl.textContent = `Lượt ${engine.turnNumber} · Chờ đối thủ hành động`;
    }

    toast.classList.remove('hidden');
    if (UIState.turnToastTimer) clearTimeout(UIState.turnToastTimer);
    UIState.turnToastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 1550);
  }

  function updateRuleTierHint() {
    const hints = {
      easy: '🌱 Tập Sự: Luật tối giản, kỹ năng chỉ tốn 1 Ấn cơ bản, không hồi chiêu.',
      normal: '⚔️ Cao Thủ: Đa Ấn Ký, Hồi chiêu, Bỏng/Trói Chân & 3 Thánh Tích 💎.',
      hard: '👑 Vua Trò Chơi: Toàn bộ luật đầy đủ + Khắc Tộc +10⚔️ & Thức Tỉnh Chúa Tể 👑!'
    };
    const hintEl = el('rule-tier-hint');
    if (hintEl) hintEl.textContent = hints[UIState.aiDifficulty] || hints.hard;
  }

  function syncModePanels() {
    el('campaign-tower-group').classList.toggle('hidden', UIState.mode !== 'campaign');
    el('ai-diff-group').classList.toggle('hidden', UIState.mode !== 'ai');
    el('opponent-picker-wrap').classList.toggle('hidden', UIState.mode === 'online' || UIState.mode === 'campaign');
    const boardGroup = el('board-select-group');
    if (boardGroup) boardGroup.classList.add('hidden');
    if (!Profile.tutorialCompleted) {
      el('btn-start-game').textContent = '🎓 BẮT ĐẦU HƯỚNG DẪN TÂN THỦ!';
      return;
    }
    if (UIState.mode === 'online') {
      el('btn-start-game').textContent = '🌐 MỞ PHÒNG ONLINE!';
    } else if (UIState.mode === 'campaign') {
      const st = window.DDM_DATA.CAMPAIGN_STAGES.find(s => s.stage === UIState.campaignStage);
      if (st) {
        const oppName = window.DDM_DATA.CHARACTERS[st.opponentId].name.toUpperCase();
        const isCleared = st.stage <= Math.min(window.DDM_DATA.CAMPAIGN_STAGES.length, Profile.clearedStage || 0);
        el('btn-start-game').textContent = isCleared
          ? `🔄 ĐẤU LẠI ẢI ${st.stage}: ${oppName}`
          : `🏰 KHIÊU CHIẾN ẢI ${st.stage}: ${oppName}`;
      } else {
        el('btn-start-game').textContent = '🏰 KHIÊU CHIẾN CỐT TRUYỆN!';
      }
    } else {
      el('btn-start-game').textContent = '⚔️ KHAI MỞ ĐẤU TRƯỜNG!';
    }
  }

  // ==================== INITIALIZATION ====================
  function initSplashScreen() {
    const splash = el('splash-screen');
    if (!splash) return;
    let dismissed = false;
    const hide = () => {
      if (dismissed) return;
      dismissed = true;
      splash.classList.add('splash-hide');
      setTimeout(() => {
        splash.classList.add('hidden');
        // First-time players must complete the interactive Tutorial before main play
        const hasRoomInvite = !!(window.location.search && window.location.search.includes('room='));
        if (!Profile.tutorialCompleted && !hasRoomInvite && el('setup-screen').classList.contains('active')) {
          startInteractiveTutorial();
        }
      }, 420);
    };
    splash.addEventListener('click', hide);
    setTimeout(hide, 1380);
  }

  function initSetupScreen() {
    initSplashScreen();
    syncProfileHeaderUI();
    renderUniverseTabs();
    renderCharacterSelectors();
    syncModePanels();
    renderCampaignStages();
    populateRulesCrestList();
    setupOnlineHandlers();
    setupGachaAndAdminHandlers();
    updateRuleTierHint();
    syncModePanels();
    initAllSwipeTracks();
    if (el('p1-deck-label')) el('p1-deck-label').textContent = `Túi Xúc Xắc: ${UIState.customDeck.length}/${DECK_SIZE} viên`;
    renderHomeDeckPreview();

    document.querySelectorAll('#mode-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.mode = btn.dataset.mode;
        document.querySelectorAll('#mode-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
        syncModePanels();
      });
    });

    document.querySelectorAll('#diff-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.aiDifficulty = btn.dataset.diff;
        document.querySelectorAll('#diff-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
        updateRuleTierHint();
      });
    });

    document.querySelectorAll('#board-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.boardType = btn.dataset.board;
        document.querySelectorAll('#board-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    // Deck Builder modal
    if (el('btn-open-deck')) el('btn-open-deck').addEventListener('click', () => {
      window.SFX.click();
      openDeckBuilder();
    });
    el('btn-close-deck').addEventListener('click', () => el('deck-modal').classList.add('hidden'));
    el('btn-reset-deck').addEventListener('click', () => {
      window.SFX.click();
      const charDef = window.DDM_DATA.CHARACTERS[UIState.p1Char].defaultDeck;
      const availableDefault = [];
      const tempCounts = {};
      charDef.forEach(mid => {
        const owned = Profile.adminUnlocked ? 3 : (Profile.ownedDice[mid] || 0);
        const used = tempCounts[mid] || 0;
        if (used < owned) {
          availableDefault.push(mid);
          tempCounts[mid] = used + 1;
        }
      });
      UIState.tempDeck = sortDeckByLevel(availableDefault.length === DECK_SIZE
        ? availableDefault
        : [...window.DDM_DATA.STARTER_BASIC_DECK]);
      renderDeckBuilder();
    });
    el('btn-save-deck').addEventListener('click', () => {
      if (UIState.tempDeck.length !== DECK_SIZE) return;
      window.SFX.click();
      UIState.customDeck = sortDeckByLevel(UIState.tempDeck);
      Profile.savedDeck = [...UIState.customDeck];
      saveProfile('💾 Đã lưu Túi!');
      if (el('p1-deck-label')) el('p1-deck-label').textContent = `Túi Xúc Xắc: ${DECK_SIZE}/${DECK_SIZE} viên`;
      renderHomeDeckPreview();
      el('deck-modal').classList.add('hidden');
    });

    // Modals: Rules, Inspect, Skill Preview
    const openRules = () => {
      window.SFX.click();
      el('rules-modal').classList.remove('hidden');
    };
    el('btn-open-rules-home').addEventListener('click', openRules);
    el('btn-open-rules').addEventListener('click', openRules);
    el('btn-desk-rules').addEventListener('click', openRules);
    el('btn-close-rules').addEventListener('click', () => el('rules-modal').classList.add('hidden'));
    el('btn-close-inspect').addEventListener('click', () => el('inspect-modal').classList.add('hidden'));
    // Close #inspect-modal on backdrop tap too (better mobile UX)
    el('inspect-modal').addEventListener('click', (e) => {
      if (e.target === el('inspect-modal')) el('inspect-modal').classList.add('hidden');
    });
    el('btn-close-skill-preview').addEventListener('click', () => el('skill-preview-modal').classList.add('hidden'));
    el('skill-preview-modal').addEventListener('click', (e) => {
      if (e.target === el('skill-preview-modal')) el('skill-preview-modal').classList.add('hidden');
    });

    // Cut-in tap to skip
    el('battle-cutin').addEventListener('click', () => {
      if (UIState.cutinSkipFn) {
        const fn = UIState.cutinSkipFn;
        UIState.cutinSkipFn = null;
        fn();
      }
    });

    el('btn-start-game').addEventListener('click', () => {
      window.SFX.init();
      if (!Profile.tutorialCompleted) {
        window.SFX.click();
        startInteractiveTutorial();
        return;
      }
      if (UIState.mode === 'online') {
        window.SFX.click();
        el('online-modal').classList.remove('hidden');
      } else {
        window.SFX.dimensionUnfold();
        startLocalMatch();
      }
    });

    const syncAudioButtons = () => {
      el('btn-bgm-toggle').textContent = window.SFX.bgmMuted ? '🔕' : '🎵';
      el('btn-desk-bgm').textContent = window.SFX.bgmMuted ? '🔕 Nhạc' : '🎵 Nhạc';
      el('btn-sound-toggle').textContent = window.SFX.muted ? '🔇' : '🔊';
      el('btn-desk-sfx').textContent = window.SFX.muted ? '🔇 SFX' : '🔊 SFX';
    };
    const handleBGMToggle = () => { window.SFX.toggleBGM(); syncAudioButtons(); };
    const handleSFXToggle = () => { window.SFX.toggleMute(); syncAudioButtons(); };
    el('btn-bgm-toggle').addEventListener('click', handleBGMToggle);
    el('btn-desk-bgm').addEventListener('click', handleBGMToggle);
    el('btn-sound-toggle').addEventListener('click', handleSFXToggle);
    el('btn-desk-sfx').addEventListener('click', handleSFXToggle);

    const setBoardZoom = (nextZoom) => {
      UIState.boardZoom = Math.max(0.75, Math.min(2.0, Math.round(nextZoom * 20) / 20));
      UIState.zoomedIn = UIState.boardZoom > 1.05;
      el('btn-zoom-toggle').textContent = UIState.zoomedIn ? '🔎' : '🗺️';
      const pctBtn = el('btn-zoom-reset');
      if (pctBtn) pctBtn.textContent = `${Math.round(UIState.boardZoom * 100)}%`;
      updateBoardCellSize();
    };

    el('btn-zoom-toggle').addEventListener('click', () => {
      window.SFX.click();
      setBoardZoom(UIState.boardZoom > 1.05 ? 1.0 : 1.45);
    });
    el('btn-zoom-in').addEventListener('click', () => {
      window.SFX.click();
      setBoardZoom(UIState.boardZoom + 0.2);
    });
    el('btn-zoom-out').addEventListener('click', () => {
      window.SFX.click();
      setBoardZoom(UIState.boardZoom - 0.2);
    });
    el('btn-zoom-reset').addEventListener('click', () => {
      window.SFX.click();
      setBoardZoom(1.0);
    });

    // Mobile 2-finger pinch-to-zoom + smooth 1-finger/mouse drag-to-pan on board viewport
    const bv = el('board-viewport');
    if (bv) {
      let pinchStartDist = 0;
      let pinchStartZoom = 1.0;
      let dragActive = false;
      let dragMoved = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragScrollL = 0;
      let dragScrollT = 0;

      bv.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 2) {
          dragActive = false;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchStartDist = Math.hypot(dx, dy);
          pinchStartZoom = UIState.boardZoom;
        }
      }, { passive: true });
      bv.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches.length === 2 && pinchStartDist > 10) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const curDist = Math.hypot(dx, dy);
          setBoardZoom(pinchStartZoom * (curDist / pinchStartDist));
        }
      }, { passive: true });
      bv.addEventListener('touchend', () => { pinchStartDist = 0; }, { passive: true });

      bv.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') return; // native touch scroll/pan + 2-finger pinch
        if (e.button !== 0) return;
        dragActive = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragScrollL = bv.scrollLeft;
        dragScrollT = bv.scrollTop;
        bv.classList.add('dragging');
      });
      bv.addEventListener('pointermove', (e) => {
        if (!dragActive) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 8) dragMoved = true;
        if (dragMoved) {
          bv.scrollLeft = dragScrollL - dx;
          bv.scrollTop = dragScrollT - dy;
        }
      });
      const stopBoardDrag = () => {
        if (!dragActive) return;
        dragActive = false;
        bv.classList.remove('dragging');
        if (dragMoved) {
          const suppress = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
          bv.addEventListener('click', suppress, { capture: true, once: true });
          setTimeout(() => bv.removeEventListener('click', suppress, { capture: true }), 80);
        }
      };
      bv.addEventListener('pointerup', stopBoardDrag);
      bv.addEventListener('pointerleave', stopBoardDrag);
      bv.addEventListener('pointercancel', stopBoardDrag);
    }

    const EXIT_YUGI_QUOTES = [
      '“Một Đấu Sĩ chân chính không bao giờ bỏ rơi Trái Tim của những Viên Xúc Xắc giữa chừng… Ngươi chắc chắn muốn rút lui khỏi Trò Chơi Bóng Tối chứ?” — Pharaoh Yami Yugi',
      '“Hừm, Kaiba Corp chưa từng dạy nhân viên bấm nút Thoát khi chưa mất hết 3 Trái Tim đâu nhé! Đừng để đối thủ cười chê!” — Seto Kaiba',
      '“Này bạn hiền, bỏ cuộc giữa chừng là tự tặng chiến thắng miễn phí đó! Còn nước còn tát, đổ thêm một lượt xúc xắc nữa đi!” — Joey Wheeler',
      '“Chúa Tể Xúc Xắc thực thụ sẽ chiến đấu đến giọt Ấn Ký cuối cùng… Hay là đối thủ lần này hơi… mạnh quá tay?” — Duke Devlin'
    ];

    const requestExitMatch = () => {
      window.SFX.click();
      if (engine.phase === 'GAMEOVER' || engine.mode === 'tutorial') {
        returnToHome();
        return;
      }
      const qEl = el('exit-yugi-quote');
      if (qEl) {
        qEl.textContent = EXIT_YUGI_QUOTES[Math.floor(Math.random() * EXIT_YUGI_QUOTES.length)];
      }
      const warnEl = el('exit-online-warn');
      if (warnEl) {
        warnEl.classList.toggle('hidden', engine.mode !== 'online');
      }
      el('confirm-exit-modal').classList.remove('hidden');
    };

    el('btn-exit-home').addEventListener('click', requestExitMatch);
    el('btn-desk-home').addEventListener('click', requestExitMatch);

    if (el('btn-exit-stay')) {
      el('btn-exit-stay').addEventListener('click', () => {
        window.SFX.click();
        el('confirm-exit-modal').classList.add('hidden');
      });
    }
    if (el('btn-exit-confirm-yes')) {
      el('btn-exit-confirm-yes').addEventListener('click', () => {
        window.SFX.click();
        el('confirm-exit-modal').classList.add('hidden');
        if (engine.mode === 'online' && online.roomOpen) {
          const myP = engine.players[online.myPlayerId];
          online.send({
            type: 'OPPONENT_FORFEIT',
            playerId: online.myPlayerId,
            playerName: myP ? myP.name : online.username
          });
          setTimeout(() => returnToHome(), 90);
          return;
        }
        returnToHome();
      });
    }
    if (el('btn-opp-left-home')) {
      el('btn-opp-left-home').addEventListener('click', () => {
        window.SFX.click();
        el('online-opponent-left-modal').classList.add('hidden');
        returnToHome();
      });
    }

    el('btn-rematch').addEventListener('click', () => {
      const targetWins = Math.ceil(UIState.series.bestOf / 2);
      const seriesFinished = UIState.series.p1Wins >= targetWins || UIState.series.p2Wins >= targetWins;
      el('gameover-modal').classList.add('hidden');
      if (engine.mode === 'tutorial') {
        window.SFX.click();
        returnToHome();
        return;
      }
      if (engine.mode === 'online') {
        if (online.role === 'host') {
          if (seriesFinished) resetSeriesState(online.bestOf);
          else UIState.series.gameIndex += 1;
          startOnlineMatchAsHost(seriesFinished);
        } else {
          online.send({ type: 'REQUEST_NEXT_GAME', resetSeries: seriesFinished });
        }
      } else {
        window.SFX.dimensionUnfold();
        if (seriesFinished) resetSeriesState(UIState.bestOf);
        else UIState.series.gameIndex += 1;
        startLocalMatch(false);
      }
    });
    el('btn-gameover-home').addEventListener('click', () => {
      window.SFX.click();
      el('gameover-modal').classList.add('hidden');
      returnToHome();
    });

    // Pool Picker Modal
    const openPoolHandler = () => {
      if (!isLocalHumanTurn() || engine.phase !== 'ROLL') return;
      window.SFX.click();
      openPoolModal();
    };
    el('btn-pick-dice').addEventListener('click', openPoolHandler);
    el('btn-mobile-pick-dice').addEventListener('click', openPoolHandler);
    el('btn-close-pool').addEventListener('click', () => el('pool-modal').classList.add('hidden'));
    el('btn-pick-max-atk').addEventListener('click', () => {
      window.SFX.click();
      const avail = engine.getAvailablePool(engine.currentPlayer);
      const maxNeed = Math.min(3, avail.length);
      const ranked = [...avail].sort((a, b) => {
        const mA = window.DDM_DATA.MONSTER_DB[a.monsterId];
        const mB = window.DDM_DATA.MONSTER_DB[b.monsterId];
        const atkA = mA ? mA.faces.reduce((s, f) => s + (f.type === 'ATK' ? f.mult : 0), 0) : 0;
        const atkB = mB ? mB.faces.reduce((s, f) => s + (f.type === 'ATK' ? f.mult : 0), 0) : 0;
        if (atkB !== atkA) return atkB - atkA;
        const facesA = mA ? mA.faces.filter(f => f.type === 'ATK').length : 0;
        const facesB = mB ? mB.faces.filter(f => f.type === 'ATK').length : 0;
        return facesB - facesA;
      });
      UIState.tempPoolSelection = ranked.slice(0, maxNeed).map(d => d.uid);
      renderPoolModal();
    });
    el('btn-auto-pick-3').addEventListener('click', () => {
      window.SFX.click();
      engine.autoSelectThreeDice(engine.currentPlayer, false);
      UIState.tempPoolSelection = [...engine.players[engine.currentPlayer].selectedDiceUids];
      renderPoolModal();
    });
    el('btn-confirm-pool').addEventListener('click', () => {
      const maxNeed = Math.min(3, engine.getAvailablePool(engine.currentPlayer).length);
      if (UIState.tempPoolSelection.length !== maxNeed) return;
      window.SFX.click();
      engine.players[engine.currentPlayer].selectedDiceUids = [...UIState.tempPoolSelection];
      if (engine.mode === 'online') {
        online.send({ type: 'PICK_DICE', selectedDiceUids: [...UIState.tempPoolSelection] });
      }
      el('pool-modal').classList.add('hidden');
      renderAll();
    });

    el('btn-roll-dice').addEventListener('click', () => {
      if (!isLocalHumanTurn() || engine.phase !== 'ROLL') return;
      executeHumanRoll();
    });

    el('btn-end-turn').addEventListener('click', () => {
      if (!isLocalHumanTurn() || engine.phase !== 'ACTION') return;
      window.SFX.click();
      finishHumanTurn();
    });

    el('btn-lord-master-skill').addEventListener('click', async () => {
      if (!isLocalHumanTurn() || engine.phase !== 'ACTION') return;
      const info = engine.getMasterSkillInfo(engine.currentPlayer);
      if (!info.canCast) return;
      await executeMasterSkillAction(engine.currentPlayer);
    });
    el('btn-lord-skill-info').addEventListener('click', (e) => {
      e.stopPropagation();
      window.SFX.click();
      let cid = UIState.p1Char;
      if (engine.players && engine.players[1]) {
        const bottomId = engine.mode === 'online'
          ? online.myPlayerId
          : (engine.mode === 'pvp' ? engine.currentPlayer : 1);
        cid = engine.players[bottomId]?.charId || cid;
      }
      openLordSkillModal(cid);
    });

    // Skip Summon Warning
    el('btn-cancel-skip').addEventListener('click', () => {
      window.SFX.click();
      el('confirm-skip-modal').classList.add('hidden');
      if (UIState.pendingSkipOrigin === 'DICE_MODAL') el('dice-modal').classList.remove('hidden');
      UIState.pendingSkipOrigin = null;
    });
    el('btn-confirm-skip-yes').addEventListener('click', () => {
      window.SFX.click();
      el('confirm-skip-modal').classList.add('hidden');
      el('dice-modal').classList.add('hidden');
      UIState.pendingSkipOrigin = null;
      UIState.placingDieUid = null;
      UIState.previewAnchor = null;
      engine.skipSummon();
      if (engine.mode === 'online') online.send({ type: 'SUMMON_SKIP' });
      renderAll();
    });

    // Dimension Toolbar + Collapse Toggle + Mobile Eye Reopen FAB + AI Optimal Net Suggestion Button
    el('btn-dim-collapse').addEventListener('click', () => {
      window.SFX.click();
      UIState.dimToolbarCollapsed = !UIState.dimToolbarCollapsed;
      renderDimensionToolbar();
    });
    el('btn-dim-reopen-eye').addEventListener('click', () => {
      window.SFX.click();
      UIState.dimToolbarCollapsed = false;
      renderDimensionToolbar();
    });
    el('btn-net-ai-hint').addEventListener('click', () => {
      applyAINetSuggestion();
    });
    el('btn-net-rotate').addEventListener('click', () => {
      window.SFX.click();
      UIState.netRotation = (UIState.netRotation + 1) % 4;
      renderDimensionToolbar();
      renderBoard();
    });
    el('btn-net-flip').addEventListener('click', () => {
      window.SFX.click();
      UIState.netFlipped = !UIState.netFlipped;
      renderDimensionToolbar();
      renderBoard();
    });
    el('btn-net-confirm').addEventListener('click', () => confirmDungeonPlacement());
    el('btn-net-skip').addEventListener('click', () => requestSkipSummonConfirmation('DIM_TOOLBAR'));

    window.addEventListener('keydown', (e) => {
      if (!el('game-screen').classList.contains('active') || !isLocalHumanTurn()) return;
      if (engine.phase === 'SUMMON' && UIState.placingDieUid) {
        if (e.key === 'r' || e.key === 'R') {
          UIState.netRotation = (UIState.netRotation + 1) % 4;
          window.SFX.click();
          renderDimensionToolbar();
          renderBoard();
        } else if (e.key === 'f' || e.key === 'F') {
          UIState.netFlipped = !UIState.netFlipped;
          window.SFX.click();
          renderDimensionToolbar();
          renderBoard();
        } else if (e.key === 'h' || e.key === 'H') {
          applyAINetSuggestion();
        } else if (e.key === 'Tab') {
          e.preventDefault();
          UIState.netIndex = (UIState.netIndex + 1) % window.DDM_DATA.CUBE_NETS.length;
          window.SFX.click();
          renderDimensionToolbar();
          renderBoard();
        }
      } else if (e.key === 'Escape') {
        UIState.selectedUnitId = null;
        UIState.actionSubMode = 'MOVE';
        renderAll();
      }
    });

    window.addEventListener('resize', () => {
      if (el('game-screen').classList.contains('active')) updateBoardCellSize();
    });

    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      UIState.mode = 'online';
      document.querySelectorAll('#mode-select .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === 'online'));
      syncModePanels();
      switchOnlineTab('join');
      el('input-join-code').value = roomParam.toUpperCase();
      el('online-modal').classList.remove('hidden');
    }
  }

  function resetSeriesState(bestOf = 1) {
    UIState.series = { bestOf: bestOf === 3 ? 3 : 1, gameIndex: 1, p1Wins: 0, p2Wins: 0, history: [] };
  }

  function requestSkipSummonConfirmation(origin) {
    window.SFX.click();
    UIState.pendingSkipOrigin = origin;
    el('confirm-skip-modal').classList.remove('hidden');
  }

  // ==================== CAMPAIGN, GACHA WHEEL & ADMIN CODE ====================
  function isUniverseUnlocked(uniId) {
    return Profile.adminUnlocked || Profile.unlockedUniverses.includes(uniId);
  }

  function isCharUnlocked(charId) {
    return Profile.adminUnlocked || Profile.unlockedChars.includes(charId);
  }

  const CAMPAIGN_CHAPTERS = [
    { id: 'yugioh',     label: '🎴 Yu-Gi-Oh!',    from: 1,  to: 5,  width: 98 },
    { id: 'naruto',     label: '🍥 Naruto',       from: 6,  to: 8,  width: 90 },
    { id: 'onepiece',   label: '🏴‍☠️ One Piece',  from: 9,  to: 11, width: 85 },
    { id: 'dragonball', label: '🐉 Dragon Ball',  from: 12, to: 14, width: 80 },
    { id: 'pokemon',    label: '⚡ Pokémon',      from: 15, to: 17, width: 75 },
    { id: 'lol',        label: '🏆 Liên Minh',    from: 18, to: 20, width: 70 },
    { id: 'nintendo',   label: '🎮 Nintendo',     from: 21, to: 23, width: 65 },
    { id: 'yaiba',      label: '⚡ Yaiba',        from: 24, to: 26, width: 60 },
    { id: 'conan',      label: '🔍 Conan',        from: 27, to: 29, width: 55 },
    { id: 'summit',     label: '👑 Đỉnh Tháp',    from: 30, to: 30, width: 42 }
  ];

  function getChapterForStage(stageNum) {
    return CAMPAIGN_CHAPTERS.find(ch => stageNum >= ch.from && stageNum <= ch.to) || CAMPAIGN_CHAPTERS[0];
  }

  function renderCampaignStages() {
    const towerEl = el('campaign-tower-model');
    const spotEl = el('campaign-stage-spotlight');
    const progEl = el('campaign-progress-pill');
    if (!towerEl || !spotEl) return;

    const totalStages = window.DDM_DATA.CAMPAIGN_STAGES.length;
    const clearedCount = Math.min(totalStages, Profile.clearedStage || 0);
    const maxUnlockedStage = Profile.adminUnlocked
      ? totalStages
      : Math.min(totalStages, clearedCount + 1);

    if (UIState.campaignStage > maxUnlockedStage) UIState.campaignStage = maxUnlockedStage;
    if (UIState.campaignStage < 1) UIState.campaignStage = 1;
    UIState.campaignArcTab = getChapterForStage(UIState.campaignStage).id;

    if (progEl) {
      const pct = Math.round((clearedCount / totalStages) * 100);
      progEl.textContent = `🏆 ${clearedCount}/${totalStages} (${pct}%)`;
    }

    // Build ascending pyramid/tower from Summit (top) down to Floor 1 Base (bottom)
    // All cleared stages (<= clearedCount) AND the next unlocked stage remain playable for rematch!
    const floorsTopDown = [...CAMPAIGN_CHAPTERS].reverse();
    const floorsHtml = floorsTopDown.map(ch => {
      const chStages = window.DDM_DATA.CAMPAIGN_STAGES.filter(s => s.stage >= ch.from && s.stage <= ch.to);
      const chCleared = chStages.filter(s => s.stage <= clearedCount).length;
      const allCleared = chStages.length > 0 && chCleared === chStages.length;
      const isLockedFloor = ch.from > maxUnlockedStage;
      const isActiveFloor = UIState.campaignStage >= ch.from && UIState.campaignStage <= ch.to;
      const isSummit = ch.id === 'summit';

      const nodesHtml = chStages.map(st => {
        const opp = window.DDM_DATA.CHARACTERS[st.opponentId];
        const locked = st.stage > maxUnlockedStage;
        const cleared = st.stage <= clearedCount;
        const isCurrent = !cleared && !locked && st.stage === maxUnlockedStage;
        const isSelected = st.stage === UIState.campaignStage;
        const cls = [
          'tower-node',
          locked ? 'node-locked' : (cleared ? 'node-cleared' : (isCurrent ? 'node-current' : '')),
          isSelected ? 'node-selected' : ''
        ].filter(Boolean).join(' ');
        const badgeTxt = locked ? '🔒' : st.stage;
        const rewardTip = cleared
          ? `Đấu lại 🪙 +${Math.floor(st.rewardGold * 0.4)}`
          : `🪙 +${st.rewardGold}`;
        return `<button type="button" class="${cls}" data-stage="${st.stage}" ${locked ? 'disabled' : ''} title="${st.name} (${rewardTip})">${opp.svg}<span class="tower-node-num">${badgeTxt}</span></button>`;
      }).join('');

      const floorCls = [
        'tower-floor',
        isSummit ? 'floor-summit' : '',
        isActiveFloor ? 'floor-active' : '',
        allCleared ? 'floor-cleared' : '',
        isLockedFloor ? 'floor-locked' : ''
      ].filter(Boolean).join(' ');

      return `
        <div class="${floorCls}" style="width:${ch.width}%">
          <span class="tower-floor-label">${allCleared ? '✅ ' : ''}${ch.label}</span>
          <div class="tower-floor-nodes">${nodesHtml}</div>
        </div>
      `;
    }).join('');

    towerEl.innerHTML = `<div class="tower-spire-icon">👑</div>${floorsHtml}<div class="tower-base-plinth"></div>`;

    towerEl.querySelectorAll('.tower-node:not(.node-locked)').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.campaignStage = Number(btn.dataset.stage);
        renderCampaignStages();
        syncModePanels();
      });
    });

    // Selected Stage Spotlight Card right below tower base
    const diffBadge = { easy: '🌱 Tập Sự', normal: '⚔️ Cao Thủ', hard: '👑 Vua' };
    const st = window.DDM_DATA.CAMPAIGN_STAGES.find(s => s.stage === UIState.campaignStage) || window.DDM_DATA.CAMPAIGN_STAGES[0];
    const opp = window.DDM_DATA.CHARACTERS[st.opponentId];
    const cleared = st.stage <= clearedCount;
    const statusIcon = cleared ? '✅' : '🔥';
    const replayGold = Math.floor(st.rewardGold * 0.4);
    const rewardLabel = cleared ? `🪙 +${replayGold} (Đấu lại)` : `🪙 +${st.rewardGold}`;
    const quickBtnLabel = cleared ? `🔄 Đấu Lại` : `⚔️ Khiêu Chiến`;
    spotEl.innerHTML = `
      <div class="tower-spot-left">
        <div class="tower-spot-avatar">${opp.svg}</div>
        <div class="tower-spot-meta">
          <strong>${statusIcon} ${st.name}</strong>
          <small>${st.desc}</small>
        </div>
      </div>
      <div class="tower-spot-right">
        <div class="tower-spot-badges">
          <span class="tower-spot-reward">${rewardLabel}</span>
          <span class="tower-spot-diff">${diffBadge[st.diff]}</span>
        </div>
        <button type="button" id="btn-tower-quick-fight" class="btn btn-xs ${cleared ? 'btn-cyber' : 'btn-gold'} tower-quick-btn">${quickBtnLabel}</button>
      </div>
    `;
    const quickBtn = el('btn-tower-quick-fight');
    if (quickBtn) {
      quickBtn.addEventListener('click', () => {
        window.SFX.click();
        startLocalMatch(true);
      });
    }
  }

  function switchGachaTab(tab) {
    UIState.gachaTab = tab === 'packs' ? 'packs' : 'wheel';
    document.querySelectorAll('#gacha-mode-tabs .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.gtab === UIState.gachaTab);
    });
    el('gacha-wheel-panel').classList.toggle('hidden', UIState.gachaTab !== 'wheel');
    el('gacha-packs-panel').classList.toggle('hidden', UIState.gachaTab !== 'packs');
  }

  function renderGachaWheelSVG() {
    const svg = el('gacha-wheel-svg');
    if (!svg) return;
    const prizes = window.DDM_DATA.GACHA_WHEEL_PRIZES;
    const n = prizes.length;
    const sliceDeg = 360 / n;
    const cx = 160;
    const cy = 160;
    const r = 154;

    const slicesMarkup = prizes.map((p, idx) => {
      const startDeg = idx * sliceDeg - 90;
      const endDeg = (idx + 1) * sliceDeg - 90;
      const startRad = (startDeg * Math.PI) / 180;
      const endRad = (endDeg * Math.PI) / 180;
      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);

      const midDeg = idx * sliceDeg + sliceDeg / 2 - 90;
      const midRad = (midDeg * Math.PI) / 180;
      const tx = cx + 104 * Math.cos(midRad);
      const ty = cy + 104 * Math.sin(midRad);
      const textRot = midDeg + 90;

      const pegX = cx + 146 * Math.cos(startRad);
      const pegY = cy + 146 * Math.sin(startRad);

      return `
        <path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z"
          fill="${p.color}" stroke="#0f172a" stroke-width="2.2"/>
        <circle cx="${pegX.toFixed(1)}" cy="${pegY.toFixed(1)}" r="3.2" fill="#fde047"/>
        <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="${p.accent}" font-size="11.5" font-weight="700"
          font-family="'Chakra Petch', sans-serif" text-anchor="middle" dominant-baseline="middle"
          transform="rotate(${textRot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${p.short}</text>
      `;
    }).join('');

    svg.innerHTML = `<circle cx="160" cy="160" r="158" fill="#0b1120"/>${slicesMarkup}`;
  }

  function syncWheelSpinButton() {
    const btn = el('btn-spin-wheel');
    const hint = el('wheel-free-hint');
    if (!btn) return;
    const freeAvailable = Profile.lastFreeSpinDate !== getTodayKey();
    if (UIState.wheelSpinning) {
      btn.disabled = true;
      btn.textContent = '🎡 ĐANG QUAY...';
      return;
    }
    if (freeAvailable) {
      btn.disabled = false;
      btn.textContent = '🎁 QUAY MIỄN PHÍ HÔM NAY!';
      if (hint) hint.textContent = '✨ Bạn còn 1 lượt quay miễn phí hôm nay! Quay để nhận Vàng hoặc Xúc Xắc hiếm.';
    } else {
      const canPay = Profile.gold >= 90;
      btn.disabled = !canPay;
      btn.textContent = '🎡 QUAY BÁNH XE (🪙 90 Vàng)';
      if (hint) hint.textContent = canPay
        ? 'Quay bánh xe để nhận thưởng Vàng, Xúc Xắc ⭐–⭐⭐⭐⭐ & Hộp Quà x2!'
        : 'Cần 90 🪙 Vàng để quay thêm (hoặc đấu trận kiếm Vàng).';
    }
  }

  function pickWeightedWheelSlice() {
    const prizes = window.DDM_DATA.GACHA_WHEEL_PRIZES;
    const total = prizes.reduce((s, p) => s + p.weight, 0);
    let r = Math.random() * total;
    for (let i = 0; i < prizes.length; i++) {
      r -= prizes[i].weight;
      if (r <= 0) return i;
    }
    return 0;
  }

  function openGachaRewardPopup(title, bodyHtml) {
    const popup = el('gacha-reward-popup');
    const titleEl = el('gacha-reward-title');
    const bodyEl = el('gacha-reward-body');
    if (!popup || !titleEl || !bodyEl) return;
    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    bindSkillPeekButtons(bodyEl);
    popup.classList.remove('hidden');
  }

  async function spinGachaWheel() {
    if (UIState.wheelSpinning) return;
    const today = getTodayKey();
    const isFree = Profile.lastFreeSpinDate !== today;
    const spinCost = isFree ? 0 : 90;
    if (Profile.gold < spinCost) return;

    UIState.wheelSpinning = true;
    try {
      if (isFree) Profile.lastFreeSpinDate = today;
      else Profile.gold -= spinCost;
      syncProfileHeaderUI();
      syncWheelSpinButton();
      el('gacha-pull-result').classList.add('hidden');

      const prizes = window.DDM_DATA.GACHA_WHEEL_PRIZES;
      const sliceDeg = 360 / prizes.length;
      const winIdx = pickWeightedWheelSlice();
      const prize = prizes[winIdx];

      // Slice center sits at (winIdx + 0.5) * sliceDeg clockwise from 12 o'clock.
      // To land slice center under 12 o'clock pointer, final rotation mod 360 must equal (360 - (winIdx + 0.5) * sliceDeg).
      const jitter = (Math.random() - 0.5) * (sliceDeg * 0.55);
      const desiredMod = (360 - ((winIdx + 0.5) * sliceDeg + jitter) + 360) % 360;
      const curMod = ((UIState.wheelAngle % 360) + 360) % 360;
      const delta = ((desiredMod - curMod) + 360) % 360;
      const targetAngle = UIState.wheelAngle + 5 * 360 + delta;

      const rotEl = el('gacha-wheel-rotator');
      if (rotEl) {
        rotEl.style.transition = 'transform 4.1s cubic-bezier(0.14, 0.86, 0.22, 1)';
        rotEl.style.transform = `rotate(${targetAngle}deg)`;
      }
      UIState.wheelAngle = targetAngle;

      // Rhythmic peg tick SFX decelerating over 4.1s
      let tickDelay = 55;
      let elapsed = 0;
      while (elapsed < 3850) {
        if (window.SFX && typeof window.SFX.wheelTick === 'function') {
          window.SFX.wheelTick(Math.max(0, 260 - elapsed * 0.06));
        }
        await sleep(tickDelay);
        elapsed += tickDelay;
        tickDelay = Math.min(340, Math.round(tickDelay * 1.09));
      }
      await sleep(300);

      if (window.SFX && typeof window.SFX.wheelJackpot === 'function') {
        window.SFX.wheelJackpot();
      }

      const resBox = el('gacha-pull-result');
      resBox.classList.remove('hidden');

      if (prize.rewardType === 'GOLD') {
        Profile.gold += prize.amount;
        saveProfile(`🪙 +${prize.amount} Vàng!`);
        const rewardHtml = `
          <div style="font-weight:700; color:#ffd166; font-size:0.95rem">🎉 CHÚC MỪNG TRÚNG THƯỞNG VÒNG QUAY!</div>
          <div style="font-size:1.7rem; font-weight:700; color:#ffd166; text-shadow:0 0 18px rgba(255,209,102,0.55)">🪙 +${prize.amount} VÀNG</div>
          <small style="color:#9aa7c0">Phần thưởng đã được cộng trực tiếp vào ví của bạn!</small>
        `;
        resBox.innerHTML = rewardHtml;
        openGachaRewardPopup('🎉 TRÚNG THƯỞNG VÒNG QUAY!', rewardHtml);
      } else {
        const allMons = Object.values(window.DDM_DATA.MONSTER_DB);
        const poolBase = prize.rewardType === 'DICE_ALL_UNI'
          ? allMons
          : allMons.filter(m => isUniverseUnlocked(m.universe));
        const lvFiltered = poolBase.filter(m => m.level >= prize.minLv && m.level <= prize.maxLv);
        const finalPool = lvFiltered.length > 0 ? lvFiltered : allMons;

        const wonList = [];
        let refundGold = 0;
        const count = prize.count || 1;
        for (let i = 0; i < count; i++) {
          const mon = finalPool[Math.floor(Math.random() * finalPool.length)];
          const curOwned = Profile.ownedDice[mon.id] || 0;
          let isMaxDup = false;
          if (curOwned >= 3) {
            isMaxDup = true;
            refundGold += 45;
          } else {
            Profile.ownedDice[mon.id] = curOwned + 1;
          }
          wonList.push({ mon, countAfter: Profile.ownedDice[mon.id], isMaxDup });
        }
        if (refundGold > 0) Profile.gold += refundGold;
        saveProfile('🎡 Đã nhận quà Vòng Quay!');

        const rewardHtml = `
          <div style="font-weight:700; color:#ffd166; font-size:0.92rem">🎉 TRÚNG THƯỞNG: ${prize.label.toUpperCase()}!</div>
          <div class="gacha-cards-row">
            ${wonList.map(w => `
              <div class="gacha-won-card">
                ${buildSkillPeekBadge(w.mon)}
                <div class="gw-art">${w.mon.svg}</div>
                <strong style="font-size:0.76rem">${w.mon.name}</strong>
                <small style="color:#ffd166">${starsOf(w.mon.level)} · ${window.DDM_DATA.UNIVERSES[w.mon.universe].name}</small>
                <span class="badge-tag" style="background:rgba(0,229,255,0.18); color:#bae6fd">
                  ${w.isMaxDup ? 'Đủ 3/3 (+45🪙)' : `Sở hữu: ${w.countAfter}/3`}
                </span>
              </div>
            `).join('')}
          </div>
          <small style="color:#9aa7c0">Xúc xắc mới đã sẵn sàng trong phần Sửa Túi Xúc Xắc!</small>
        `;
        resBox.innerHTML = rewardHtml;
        bindSkillPeekButtons(resBox);
        openGachaRewardPopup('🎉 TRÚNG THƯỞNG VÒNG QUAY!', rewardHtml);
      }
    } finally {
      UIState.wheelSpinning = false;
      renderGachaShop();
    }
  }

  function setupGachaAndAdminHandlers() {
    renderGachaWheelSVG();

    document.querySelectorAll('#gacha-mode-tabs .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (UIState.wheelSpinning) return;
        window.SFX.click();
        switchGachaTab(btn.dataset.gtab);
      });
    });

    el('btn-spin-wheel').addEventListener('click', () => {
      window.SFX.init();
      spinGachaWheel();
    });

    el('btn-open-gacha').addEventListener('click', () => {
      window.SFX.click();
      el('gacha-pull-result').classList.add('hidden');
      renderGachaShop();
      el('gacha-modal').classList.remove('hidden');
    });

    // v6.0: Interactive Step-by-Step Playable Tutorial Mode
    if (el('btn-start-tutorial')) {
      el('btn-start-tutorial').addEventListener('click', () => {
        window.SFX.init();
        window.SFX.click();
        startInteractiveTutorial();
      });
    }
    if (el('btn-exit-tutorial')) {
      el('btn-exit-tutorial').addEventListener('click', () => {
        window.SFX.click();
        returnToHome();
      });
    }

    // v6.0: Art Style Toggle (🎨 Hình vẽ Chi Tiết <-> ✏️ Hình vẽ Line)
    const artStyleBtn = el('btn-art-style');
    const syncArtStyleBtn = () => {
      if (!artStyleBtn || !window.DDM_ART) return;
      const isLine = window.DDM_ART.getStyle() === 'line';
      artStyleBtn.textContent = isLine ? '✏️ Line' : '🎨 Chi Tiết';
      artStyleBtn.title = isLine
        ? 'Đang dùng Hình vẽ Line — Bấm để chuyển sang Hình vẽ Chi Tiết'
        : 'Đang dùng Hình vẽ Chi Tiết — Bấm để chuyển sang Hình vẽ Line';
    };
    syncArtStyleBtn();
    if (artStyleBtn && window.DDM_ART) {
      artStyleBtn.addEventListener('click', () => {
        window.SFX.click();
        const next = window.DDM_ART.getStyle() === 'line' ? 'detailed' : 'line';
        window.DDM_ART.applyStyle(next);
        syncArtStyleBtn();
        renderCharacterSelectors();
        renderCampaignStages();
        renderHomeDeckPreview();
        if (el('game-screen').classList.contains('active')) renderAll();
      });
    }
    el('btn-close-gacha').addEventListener('click', () => {
      if (UIState.wheelSpinning) return;
      el('gacha-reward-popup').classList.add('hidden');
      el('gacha-modal').classList.add('hidden');
    });
    el('gacha-modal').addEventListener('click', (e) => {
      if (e.target === el('gacha-modal') && !UIState.wheelSpinning) {
        el('gacha-reward-popup').classList.add('hidden');
        el('gacha-modal').classList.add('hidden');
      }
    });

    const closeRewardPopup = () => {
      window.SFX.click();
      el('gacha-reward-popup').classList.add('hidden');
    };
    el('btn-close-gacha-reward').addEventListener('click', closeRewardPopup);
    el('btn-gacha-spin-again').addEventListener('click', closeRewardPopup);
    el('gacha-reward-popup').addEventListener('click', (e) => {
      if (e.target === el('gacha-reward-popup')) closeRewardPopup();
    });
    el('btn-gacha-back-play').addEventListener('click', () => {
      window.SFX.click();
      el('gacha-reward-popup').classList.add('hidden');
      el('gacha-modal').classList.add('hidden');
    });

    el('btn-open-admin').addEventListener('click', () => {
      window.SFX.click();
      el('input-admin-code').value = '';
      el('admin-code-msg').textContent = 'Nhấn Enter hoặc bấm Kích Hoạt để xác nhận.';
      el('admin-modal').classList.remove('hidden');
      setTimeout(() => {
        if (el('input-admin-code')) el('input-admin-code').focus();
      }, 60);
    });
    el('btn-close-admin').addEventListener('click', () => el('admin-modal').classList.add('hidden'));
    el('input-admin-code').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        el('btn-submit-admin').click();
      }
    });

    el('btn-submit-admin').addEventListener('click', () => {
      const code = el('input-admin-code').value.trim().toUpperCase();
      if (!code) return;
      if (window.DDM_DATA.ADMIN_CODES.includes(code)) {
        window.SFX.victory();
        Profile.adminUnlocked = true;
        Profile.tutorialCompleted = true;
        Profile.gold += 99999;
        Profile.clearedStage = window.DDM_DATA.CAMPAIGN_STAGES.length;
        Profile.unlockedUniverses = Object.keys(window.DDM_DATA.UNIVERSES);
        Profile.unlockedChars = Object.keys(window.DDM_DATA.CHARACTERS);
        Object.keys(window.DDM_DATA.MONSTER_DB).forEach(mid => {
          Profile.ownedDice[mid] = 3;
        });
        saveProfile();
        el('admin-code-msg').innerHTML = '🎉 <strong style="color:#ffd166">KÍCH HOẠT THÀNH CÔNG!</strong> Đã mở khóa toàn bộ 6 Vũ Trụ (Yu-Gi-Oh!, Naruto, Dragon Ball, One Piece, Pokémon, Liên Minh), 19 Chúa Tể, x3 mọi Xúc Xắc & +99,999 Vàng!';
        renderUniverseTabs();
        renderCharacterSelectors();
        renderCampaignStages();
        syncModePanels();
      } else if (code === 'GOLD500') {
        window.SFX.diceLock(true);
        Profile.gold += 500;
        saveProfile('🪙 +500 Vàng!');
        el('admin-code-msg').textContent = '✅ Nhận quà +500 Vàng thành công!';
      } else {
        window.SFX.trapTrigger();
        el('admin-code-msg').textContent = '❌ Mã code không chính xác!';
      }
    });

    el('btn-reset-save').addEventListener('click', () => {
      if (!confirm('Xóa toàn bộ Save Game và chơi lại từ đầu?')) return;
      Profile = createDefaultProfile();
      UIState.p1Universe = 'yugioh';
      UIState.p1Char = 'yugi';
      UIState.customDeck = [...Profile.savedDeck];
      UIState.campaignStage = 1;
      saveProfile('🔄 Đã reset Save!');
      renderUniverseTabs();
      renderCharacterSelectors();
      renderCampaignStages();
      renderHomeDeckPreview();
      syncModePanels();
      el('admin-modal').classList.add('hidden');
    });
  }

  function renderGachaShop() {
    syncProfileHeaderUI();
    syncWheelSpinButton();
    const totalTypes = Object.keys(window.DDM_DATA.MONSTER_DB).length;
    const ownedTypes = Object.keys(Profile.ownedDice).filter(k => (Profile.ownedDice[k] || 0) > 0 && window.DDM_DATA.MONSTER_DB[k]).length;
    el('gacha-collection-stat').textContent = `Bộ sưu tập: ${ownedTypes}/${totalTypes} loại`;

    el('gacha-packs-grid').innerHTML = window.DDM_DATA.GACHA_PACKS.map(pack => {
      const canBuy = Profile.gold >= pack.cost;
      return `
        <div class="gacha-pack-card">
          <div>
            <h4>${pack.name}</h4>
            <p style="margin-top:4px">${pack.desc}</p>
          </div>
          <button type="button" class="btn ${canBuy ? 'btn-gold' : 'btn-outline'} btn-pull-pack" data-pid="${pack.id}" ${canBuy ? '' : 'disabled'}>
            📦 Mở Gói (🪙 ${pack.cost} Vàng)
          </button>
        </div>
      `;
    }).join('');

    el('gacha-packs-grid').querySelectorAll('.btn-pull-pack').forEach(btn => {
      btn.addEventListener('click', () => executeGachaPull(btn.dataset.pid));
    });
  }

  function rollOneGachaMonster(poolMonsters, minLevel = 1) {
    let targetLv = 1;
    if (minLevel >= 3) {
      targetLv = Math.random() < 0.72 ? 3 : 4;
    } else {
      const r = Math.random() * 100;
      if (r < 40) targetLv = 1;
      else if (r < 72) targetLv = 2;
      else if (r < 92) targetLv = 3;
      else targetLv = 4;
    }
    let bucket = poolMonsters.filter(m => m.level === targetLv);
    if (bucket.length === 0) bucket = poolMonsters;
    return bucket[Math.floor(Math.random() * bucket.length)];
  }

  function executeGachaPull(packId) {
    const pack = window.DDM_DATA.GACHA_PACKS.find(p => p.id === packId);
    if (!pack || Profile.gold < pack.cost) return;

    Profile.gold -= pack.cost;
    window.SFX.dimensionUnfold();

    const allMons = Object.values(window.DDM_DATA.MONSTER_DB);
    const pool = pack.allUniversesPool ? allMons : allMons.filter(m => isUniverseUnlocked(m.universe));

    const wonList = [];
    let refundGold = 0;
    for (let i = 0; i < pack.count; i++) {
      const minLv = (pack.guaranteedMinLv && i === pack.count - 1) ? pack.guaranteedMinLv : 1;
      const mon = rollOneGachaMonster(pool.length ? pool : allMons, minLv);
      const curOwned = Profile.ownedDice[mon.id] || 0;
      let isMaxDup = false;
      if (curOwned >= 3) {
        isMaxDup = true;
        refundGold += 35;
      } else {
        Profile.ownedDice[mon.id] = curOwned + 1;
      }
      wonList.push({ mon, countAfter: Profile.ownedDice[mon.id], isMaxDup });
    }
    if (refundGold > 0) Profile.gold += refundGold;

    saveProfile('🎰 Đã mở Gacha!');
    renderGachaShop();

    const resBox = el('gacha-pull-result');
    resBox.classList.remove('hidden');
    const packRewardHtml = `
      <div style="font-weight:700; color:#ffd166; font-size:0.92rem">✨ KẾT QUẢ MỞ GÓI: ${pack.name.toUpperCase()} ✨</div>
      <div class="gacha-cards-row">
        ${wonList.map(w => `
          <div class="gacha-won-card">
            ${buildSkillPeekBadge(w.mon)}
            <div class="gw-art">${w.mon.svg}</div>
            <strong style="font-size:0.76rem">${w.mon.name}</strong>
            <small style="color:#ffd166">${starsOf(w.mon.level)} · ${window.DDM_DATA.UNIVERSES[w.mon.universe].name}</small>
            <span class="badge-tag" style="background:rgba(0,229,255,0.18); color:#bae6fd">
              ${w.isMaxDup ? 'Đủ 3/3 (+35🪙)' : `Sở hữu: ${w.countAfter}/3`}
            </span>
          </div>
        `).join('')}
      </div>
    `;
    resBox.innerHTML = packRewardHtml;
    bindSkillPeekButtons(resBox);
    openGachaRewardPopup('📦 QUÀ MỞ GÓI XÚC XẮC!', packRewardHtml);
  }

  // ==================== STORY UNIVERSE TABS & CHARACTER SELECTORS ====================
  function renderUniverseTabs() {
    const unis = Object.values(window.DDM_DATA.UNIVERSES);

    el('p1-universe-tabs').innerHTML = unis.map(u => {
      const unlocked = isUniverseUnlocked(u.id);
      return `<button type="button" class="uni-tab ${UIState.p1Universe === u.id ? 'active' : ''} ${unlocked ? '' : 'locked-uni'}" data-uni="${u.id}">${unlocked ? '' : '🔒 '}${u.name}</button>`;
    }).join('');

    el('p2-universe-tabs').innerHTML = unis.map(u => {
      const unlocked = isUniverseUnlocked(u.id);
      return `<button type="button" class="uni-tab ${UIState.p2Universe === u.id ? 'active' : ''} ${unlocked ? '' : 'locked-uni'}" data-uni="${u.id}">${unlocked ? '' : '🔒 '}${u.name}</button>`;
    }).join('');

    el('p1-universe-tabs').querySelectorAll('.uni-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.uni;
        if (!isUniverseUnlocked(uid)) {
          window.SFX.trapTrigger();
          alert('🔒 Vượt qua Ải 5 Cốt Truyện (Yami Marik) để mở khóa Đa Vũ Trụ!');
          return;
        }
        window.SFX.click();
        UIState.p1Universe = uid;
        const firstChar = Object.values(window.DDM_DATA.CHARACTERS).find(c => c.universe === uid && isCharUnlocked(c.id));
        if (firstChar) {
          UIState.p1Char = firstChar.id;
          applyCharacterDeckIfOwned(firstChar);
        }
        renderUniverseTabs();
        renderCharacterSelectors();
      });
    });

    el('p2-universe-tabs').querySelectorAll('.uni-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.uni;
        if (!isUniverseUnlocked(uid)) {
          window.SFX.trapTrigger();
          alert('🔒 Hoàn thành Ải 5 Cốt Truyện để mở khóa đối thủ Vũ Trụ này!');
          return;
        }
        window.SFX.click();
        UIState.p2Universe = uid;
        const firstChar = Object.values(window.DDM_DATA.CHARACTERS).find(c => c.universe === uid);
        if (firstChar) UIState.p2Char = firstChar.id;
        renderUniverseTabs();
        renderCharacterSelectors();
      });
    });
  }

  function applyCharacterDeckIfOwned(charObj) {
    if (Profile.adminUnlocked) {
      UIState.customDeck = sortDeckByLevel(charObj.defaultDeck);
      Profile.savedDeck = [...UIState.customDeck];
      saveProfile();
      if (el('p1-deck-label')) el('p1-deck-label').textContent = `Túi Xúc Xắc: ${DECK_SIZE}/${DECK_SIZE} (${charObj.name})`;
      renderHomeDeckPreview();
    }
  }

  function renderCharacterSelectors() {
    const p1Chars = Object.values(window.DDM_DATA.CHARACTERS).filter(c => c.universe === UIState.p1Universe);
    const p2Chars = Object.values(window.DDM_DATA.CHARACTERS).filter(c => c.universe === UIState.p2Universe);

    el('p1-char-list').innerHTML = p1Chars.map(c => {
      const unlocked = isCharUnlocked(c.id);
      return `
        <div class="char-option ${UIState.p1Char === c.id ? 'selected' : ''} ${unlocked ? '' : 'locked-char'}" data-char="${c.id}">
          ${buildLordSkillBadge(c)}
          <div class="char-svg-wrap">${c.svg}</div>
          <strong>${unlocked ? '' : '🔒 '}${c.name}</strong>
          <small>${unlocked ? c.title : 'Vượt Cốt Truyện'}</small>
        </div>
      `;
    }).join('');

    el('p2-char-list').innerHTML = p2Chars.map(c => `
      <div class="char-option ${UIState.p2Char === c.id ? 'selected' : ''}" data-char="${c.id}">
        ${buildLordSkillBadge(c)}
        <div class="char-svg-wrap">${c.svg}</div>
        <strong>${c.name}</strong>
      </div>
    `).join('');

    bindLordSkillButtons(el('p1-char-list'));
    bindLordSkillButtons(el('p2-char-list'));

    el('p1-char-list').querySelectorAll('.char-option').forEach(node => {
      node.addEventListener('click', () => {
        const cid = node.dataset.char;
        if (!isCharUnlocked(cid)) {
          window.SFX.trapTrigger();
          alert('🔒 Chiến thắng nhân vật này trong Cốt Truyện để mở khóa!');
          return;
        }
        window.SFX.click();
        UIState.p1Char = cid;
        applyCharacterDeckIfOwned(window.DDM_DATA.CHARACTERS[cid]);
        renderCharacterSelectors();
      });
    });

    el('p2-char-list').querySelectorAll('.char-option').forEach(node => {
      node.addEventListener('click', () => {
        window.SFX.click();
        UIState.p2Char = node.dataset.char;
        renderCharacterSelectors();
      });
    });
  }

  function populateRulesCrestList() {
    el('rules-crest-list').innerHTML = Object.values(window.DDM_DATA.CRESTS).map(c => `
      <li>
        ${window.DDM_DATA.getCrestSVG(c.id, 1, 1)}
        <div><strong>Ấn ${c.name}:</strong> ${c.desc}</div>
      </li>
    `).join('');
  }

  // ==================== HOME DECK PREVIEW & DECK BUILDER ====================
  function renderHomeDeckPreview() {
    const previewEl = el('home-deck-preview');
    if (!previewEl) return;
    const deck = sortDeckByLevel(UIState.customDeck || []);
    UIState.customDeck = deck;
    const slots = [];
    for (let i = 0; i < DECK_SIZE; i++) {
      const mId = deck[i];
      const m = mId ? window.DDM_DATA.MONSTER_DB[mId] : null;
      if (m) {
        slots.push(`
          <div class="home-deck-slot" data-slot="${i}" data-lv="${m.level}" title="${m.name} (${starsOf(m.level)}) — Nhấn để sửa Túi">
            ${buildSkillPeekBadge(m)}
            <span class="hd-lv">${starsOf(m.level)}</span>
            <div class="hd-art">${m.svg}</div>
            <span class="hd-name">${m.name}</span>
          </div>
        `);
      } else {
        slots.push(`<div class="home-deck-slot" style="opacity:0.35; justify-content:center;"><span class="hd-name">Trống</span></div>`);
      }
    }
    previewEl.innerHTML = slots.join('');
    bindSkillPeekButtons(previewEl);
    previewEl.querySelectorAll('.home-deck-slot').forEach(slot => {
      slot.addEventListener('click', () => {
        window.SFX.click();
        openDeckBuilder();
      });
    });
  }

  function openDeckBuilder() {
    UIState.tempDeck = [...UIState.customDeck];
    UIState.deckFilterUni = 'all';
    renderDeckBuilder();
    el('deck-modal').classList.remove('hidden');
  }

  function renderDeckBuilder() {
    UIState.tempDeck = sortDeckByLevel(UIState.tempDeck);
    el('deck-count-badge').textContent = `${UIState.tempDeck.length}/${DECK_SIZE}`;
    el('btn-save-deck').disabled = UIState.tempDeck.length !== DECK_SIZE;

    const stripHtml = [];
    for (let i = 0; i < DECK_SIZE; i++) {
      const mId = UIState.tempDeck[i];
      if (mId && window.DDM_DATA.MONSTER_DB[mId]) {
        const m = window.DDM_DATA.MONSTER_DB[mId];
        stripHtml.push(`<div class="deck-chip" data-idx="${i}" data-lv="${m.level}" title="Gỡ ${m.name}">${m.svg}<span class="star-lv">${starsOf(m.level)}</span><span class="dc-name">${m.name}</span></div>`);
      } else {
        stripHtml.push(`<div class="deck-chip" style="opacity:0.35; justify-content:center;">Trống</div>`);
      }
    }
    el('current-deck-strip').innerHTML = stripHtml.join('');
    el('current-deck-strip').querySelectorAll('.deck-chip[data-idx]').forEach(chip => {
      chip.addEventListener('click', () => {
        window.SFX.click();
        UIState.tempDeck.splice(Number(chip.dataset.idx), 1);
        renderDeckBuilder();
      });
    });

    const filterOpts = [
      { id: 'all', name: '🌟 Đã Sở Hữu' },
      ...Object.values(window.DDM_DATA.UNIVERSES).map(u => ({ id: u.id, name: u.name }))
    ];
    el('deck-filter-tabs').innerHTML = filterOpts.map(f =>
      `<button type="button" class="uni-tab ${UIState.deckFilterUni === f.id ? 'active' : ''}" data-f="${f.id}">${f.name}</button>`
    ).join('');
    el('deck-filter-tabs').querySelectorAll('.uni-tab').forEach(b => {
      b.addEventListener('click', () => {
        window.SFX.click();
        UIState.deckFilterUni = b.dataset.f;
        renderDeckBuilder();
      });
    });

    const monsters = Object.values(window.DDM_DATA.MONSTER_DB).filter(m => {
      const owned = Profile.adminUnlocked ? 3 : (Profile.ownedDice[m.id] || 0);
      if (UIState.deckFilterUni === 'all') return owned > 0;
      return m.universe === UIState.deckFilterUni;
    }).sort((a, b) => (a.level !== b.level ? a.level - b.level : a.name.localeCompare(b.name, 'vi')));

    el('catalog-grid').innerHTML = monsters.map(m => {
      const ownedMax = Profile.adminUnlocked ? 3 : (Profile.ownedDice[m.id] || 0);
      const countInDeck = UIState.tempDeck.filter(id => id === m.id).length;
      const maxed = ownedMax === 0 || countInDeck >= Math.min(3, ownedMax) || UIState.tempDeck.length >= DECK_SIZE;
      return `
        <div class="pool-item ${maxed ? 'used' : ''}" data-mid="${m.id}">
          ${buildSkillPeekBadge(m)}
          <div class="pool-item-top">
            <div class="pool-item-art">${m.svg}</div>
            <div class="pool-item-meta">
              <strong>${ownedMax === 0 ? '🔒 ' : ''}${m.name}</strong>
              <small>${starsOf(m.level)} (${countInDeck}/${ownedMax})</small>
            </div>
          </div>
          <div class="pool-item-stats">❤️${m.hp} ⚔️${m.atk} 🛡️${m.def}${m.flying ? ' 🪽' : ''}</div>
        </div>
      `;
    }).join('');

    bindSkillPeekButtons(el('catalog-grid'));
    el('catalog-grid').querySelectorAll('.pool-item').forEach(card => {
      card.addEventListener('click', () => {
        const mid = card.dataset.mid;
        const ownedMax = Profile.adminUnlocked ? 3 : (Profile.ownedDice[mid] || 0);
        const count = UIState.tempDeck.filter(id => id === mid).length;
        if (ownedMax <= 0 || count >= Math.min(3, ownedMax) || UIState.tempDeck.length >= DECK_SIZE) return;
        window.SFX.click();
        UIState.tempDeck.push(mid);
        renderDeckBuilder();
      });
    });
  }

  // ==================== ONLINE P2P MULTIPLAYER + SEQUENTIAL PACKET QUEUE ====================
  function switchOnlineTab(tab) {
    UIState.onlineTab = tab === 'join' ? 'join' : 'host';
    document.querySelectorAll('#online-mode-tabs .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.otab === UIState.onlineTab));
    el('online-panel-host').classList.toggle('hidden', UIState.onlineTab !== 'host');
    el('online-panel-join').classList.toggle('hidden', UIState.onlineTab !== 'join');
  }

  function renderParticipantsMarkup(participants, bestOf) {
    const rows = [];
    for (let slot = 1; slot <= 2; slot++) {
      const p = (participants || []).find(item => item.id === slot);
      if (p) {
        const c = window.DDM_DATA.CHARACTERS[p.charId] || window.DDM_DATA.CHARACTERS.yugi;
        rows.push(`
          <div class="participant-row">
            <div class="participant-left">
              <div class="participant-avatar">${c.svg}</div>
              <div>
                <strong>${p.name}</strong>
                <div style="font-size:0.68rem; color:#94a3b8">${c.name} · ${p.roleLabel || (slot === 1 ? 'Chủ Phòng' : 'Khách')}</div>
              </div>
            </div>
            <span class="badge-tag" style="background:rgba(34,197,94,0.22); color:#86efac">🟢 Sẵn Sàng</span>
          </div>
        `);
      } else {
        rows.push(`<div class="participant-row empty-slot"><span>⏳ Chờ Người chơi #${slot}...</span></div>`);
      }
    }
    return rows.join('');
  }

  function enqueueOnlineMessage(msg) {
    UIState.onlineQueue.push(msg);
    if (!UIState.onlineProcessing) processOnlineQueue();
  }

  async function processOnlineQueue() {
    UIState.onlineProcessing = true;
    while (UIState.onlineQueue.length > 0) {
      const nextMsg = UIState.onlineQueue.shift();
      try {
        await handleOnlineMessage(nextMsg);
      } catch (_) {}
    }
    UIState.onlineProcessing = false;
  }

  function setupOnlineHandlers() {
    try {
      const savedName = localStorage.getItem('ddm_online_username') || '';
      if (savedName) {
        el('input-host-username').value = savedName;
        el('input-join-username').value = savedName;
      }
    } catch (_) {}

    document.querySelectorAll('#online-mode-tabs .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => { window.SFX.click(); switchOnlineTab(btn.dataset.otab); });
    });

    el('btn-close-online').addEventListener('click', () => el('online-modal').classList.add('hidden'));
    online.onStatusChange = (msg) => { el('online-status-msg').textContent = msg; };

    online.onRoomUpdate = (participants, bestOf) => {
      const html = renderParticipantsMarkup(participants, bestOf);
      el('host-participants-list').innerHTML = html;
      el('guest-participants-list').innerHTML = html;
      el('host-player-count').textContent = `${participants.length}/2`;
      const startBtn = el('btn-host-start-match');
      if (participants.length >= 2) {
        startBtn.disabled = false;
        startBtn.textContent = '⚔️ BẮT ĐẦU TRẬN ĐẤU!';
      } else {
        startBtn.disabled = true;
        startBtn.textContent = '⏳ Chờ người chơi thứ 2...';
      }
    };

    online.onDisconnect = () => {
      if (el('game-screen').classList.contains('active') && engine.mode === 'online' && engine.phase !== 'GAMEOVER') {
        const oppId = online.myPlayerId === 1 ? 2 : 1;
        const oppName = engine.players[oppId] ? engine.players[oppId].name : 'Đối thủ';
        showOnlineOpponentLeftModal(oppName, 'đã rời phòng hoặc mất kết nối mạng');
      }
    };

    el('btn-host-room').addEventListener('click', async () => {
      window.SFX.init();
      window.SFX.click();
      const uname = el('input-host-username').value.trim() || window.DDM_DATA.CHARACTERS[UIState.p1Char].name;
      try { localStorage.setItem('ddm_online_username', uname); } catch (_) {}
      el('btn-host-room').disabled = true;
      try {
        const hostDeck = [...(window.DDM_DATA.CHARACTERS[UIState.p1Char]?.defaultDeck || UIState.customDeck)];
        const code = await online.hostRoom({ username: uname, charId: UIState.p1Char, deck: hostDeck, bestOf: UIState.bestOf });
        el('host-room-panel').classList.remove('hidden');
        el('online-room-code').textContent = code;
        el('btn-host-room').textContent = '🔄 Tạo Mã Khác';
      } catch (err) {
        el('online-status-msg').textContent = '❌ ' + err.message;
      } finally {
        el('btn-host-room').disabled = false;
      }
    });

    el('btn-host-start-match').addEventListener('click', () => {
      if (online.role !== 'host' || online.participants.length < 2) return;
      window.SFX.dimensionUnfold();
      resetSeriesState(online.bestOf);
      startOnlineMatchAsHost(true);
    });

    el('btn-copy-invite').addEventListener('click', async () => {
      if (!online.roomCode) return;
      const isHttp = window.location.protocol.startsWith('http');
      const copyText = isHttp ? `${window.location.origin}${window.location.pathname}?room=${online.roomCode}` : online.roomCode;
      try {
        await navigator.clipboard.writeText(copyText);
        el('btn-copy-invite').textContent = `✅ Đã chép!`;
        setTimeout(() => { el('btn-copy-invite').textContent = '📋 Chép Mã'; }, 2000);
      } catch (_) {
        prompt('Sao chép Mã Phòng / Link:', copyText);
      }
    });

    el('btn-join-room').addEventListener('click', async () => {
      window.SFX.init();
      window.SFX.click();
      const uname = el('input-join-username').value.trim() || window.DDM_DATA.CHARACTERS[UIState.p1Char].name;
      try { localStorage.setItem('ddm_online_username', uname); } catch (_) {}
      const code = el('input-join-code').value;
      el('btn-join-room').disabled = true;
      try {
        const guestDeck = [...(window.DDM_DATA.CHARACTERS[UIState.p1Char]?.defaultDeck || UIState.customDeck)];
        const joined = await online.joinRoom({ roomCode: code, username: uname, charId: UIState.p1Char, deck: guestDeck });
        el('guest-lobby-panel').classList.remove('hidden');
        el('online-status-msg').textContent = `✅ Đã vào phòng [${joined.roomCode}]! Chờ Chủ Phòng bắt đầu...`;
      } catch (err) {
        el('online-status-msg').textContent = '❌ ' + err.message;
      } finally {
        el('btn-join-room').disabled = false;
      }
    });

    el('input-join-code').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        el('btn-join-room').click();
      }
    });

    online.onMessage = (msg) => enqueueOnlineMessage(msg);
  }

  function startOnlineMatchAsHost(isFreshSeries = false) {
    const hostP = online.participants[0];
    const guestP = online.participants[1];
    if (!hostP || !guestP) return;
    if (isFreshSeries) resetSeriesState(online.bestOf);

    UIState.p2Char = guestP.charId || 'duke';
    const relicSeed = Math.floor(Math.random() * 100);
    const firstPlayer = Math.random() < 0.5 ? 1 : 2;
    const config = {
      mode: 'online',
      boardType: UIState.boardType,
      p1Char: UIState.p1Char,
      p2Char: guestP.charId || 'duke',
      p1Name: hostP.name,
      p2Name: guestP.name,
      p1Deck: hostP.deck || window.DDM_DATA.CHARACTERS[UIState.p1Char].defaultDeck,
      p2Deck: guestP.deck || window.DDM_DATA.CHARACTERS[guestP.charId || 'duke'].defaultDeck,
      relicSeed,
      firstPlayer
    };
    online.send({ type: 'START_MATCH', config, series: { ...UIState.series } });
    launchArenaWithConfig(config);
  }

  async function handleOnlineMessage(msg) {
    if (!msg || !msg.type) return;

    switch (msg.type) {
      case 'REQUEST_NEXT_GAME':
        if (online.role === 'host') {
          el('gameover-modal').classList.add('hidden');
          if (msg.resetSeries) resetSeriesState(online.bestOf);
          else UIState.series.gameIndex += 1;
          startOnlineMatchAsHost(false);
        }
        break;

      case 'START_MATCH':
        el('gameover-modal').classList.add('hidden');
        if (msg.series) UIState.series = msg.series;
        launchArenaWithConfig(msg.config);
        break;

      case 'PICK_DICE':
        engine.players[engine.currentPlayer].selectedDiceUids = msg.selectedDiceUids;
        renderAll();
        break;

      case 'ROLL_DICE': {
        if (engine.phase !== 'ROLL') break;
        engine.players[engine.currentPlayer].selectedDiceUids = msg.selectedDiceUids;
        const rollData = engine.rollSelectedDice(msg.faceIndices);
        await play3DDiceRollModal(rollData, true);
        renderAll();
        break;
      }

      case 'SUMMON_PLACE': {
        const res = engine.placeDungeonAndSummon(engine.currentPlayer, msg.dieUid, msg.x, msg.y, msg.netIndex, msg.rotation, msg.flipped);
        if (res.ok) {
          window.SFX.dimensionUnfold();
          const mCry = window.DDM_DATA.MONSTER_DB[res.unit.monsterId];
          if (mCry && window.SFX.playMonsterCry) window.SFX.playMonsterCry(mCry);
          if (res.relicPickup) spawnFloatingText(res.relicPickup.x, res.relicPickup.y, `💎 ${res.relicPickup.bonusText}`, '#fde047');
          setUnfoldStagger(res.coords, msg.x, msg.y);
          renderAll();
          setTimeout(() => UIState.unfoldedCellsAnim.clear(), 540);
        }
        break;
      }

      case 'SUMMON_SKIP':
        engine.skipSummon();
        renderAll();
        break;

      case 'MOVE_UNIT': {
        const mvRes = engine.moveUnit(msg.unitId, msg.x, msg.y);
        if (mvRes.ok) {
          window.SFX.step();
          if (mvRes.relicPickup) spawnFloatingText(mvRes.relicPickup.x, mvRes.relicPickup.y, `💎 ${mvRes.relicPickup.bonusText}`, '#fde047');
          renderAll();
        }
        break;
      }

      case 'CAST_MAGIC': {
        const mRes = engine.castUnitMagic(msg.unitId, msg.x, msg.y, msg.forcedBonus);
        if (mRes.ok) {
          await presentSkillEffectsAndCutin(mRes);
          renderAll();
        }
        break;
      }

      case 'MASTER_SKILL': {
        const msRes = engine.castMasterSkill(msg.playerId);
        if (msRes.ok) {
          await presentMasterSkillCutin(msRes);
          renderAll();
        }
        break;
      }

      case 'ATTACK_LORD': {
        const lRes = engine.attackLord(msg.unitId, msg.targetPlayerId);
        if (lRes.ok) {
          await presentLordHitCutin(lRes);
          renderAll();
          if (lRes.gameOver) showGameOverModal();
        }
        break;
      }

      case 'ATTACK_UNIT_REQ': {
        const attacker = engine.getUnitById(msg.attackerId);
        const defender = engine.getUnitById(msg.defenderId);
        let reaction = 'NONE';
        if (attacker && defender && defender.owner === online.myPlayerId) {
          reaction = await promptHumanDefenseReaction(attacker, defender, { timeoutSec: 15 });
        }
        online.send({ type: 'ATTACK_UNIT_RES', attackerId: msg.attackerId, defenderId: msg.defenderId, reaction });
        const cRes = engine.resolveUnitCombat(msg.attackerId, msg.defenderId, reaction);
        if (cRes.ok) {
          await presentUnitCombatCutin(cRes);
          renderAll();
        }
        break;
      }

      case 'ATTACK_UNIT_RES': {
        hideOnlineWaitOverlay();
        UIState.waitingRemote = false;
        const cRes = engine.resolveUnitCombat(msg.attackerId, msg.defenderId, msg.reaction);
        if (cRes.ok) {
          await presentUnitCombatCutin(cRes);
          if (!engine.getUnitById(UIState.selectedUnitId)) UIState.selectedUnitId = null;
          renderAll();
        }
        break;
      }

      case 'OPPONENT_FORFEIT': {
        const oppId = online.myPlayerId === 1 ? 2 : 1;
        const oppName = msg.playerName || (engine.players[oppId] ? engine.players[oppId].name : 'Đối thủ');
        showOnlineOpponentLeftModal(oppName, 'đã chủ động thoát trận và nhận thua');
        break;
      }

      case 'END_TURN': {
        const endRes = engine.endTurn();
        if (endRes && endRes.burnEvents && endRes.burnEvents.length > 0) {
          await presentBurnEvents(endRes.burnEvents);
        }
        resetOnlineTurnTimer();
        renderAll();
        showTurnNotificationBanner();
        break;
      }
    }
  }

  function stopOnlineTurnTimer() {
    if (UIState.turnTimerHandle) {
      clearInterval(UIState.turnTimerHandle);
      UIState.turnTimerHandle = null;
    }
    el('turn-timer-pill').classList.add('hidden');
  }

  function resetOnlineTurnTimer() {
    stopOnlineTurnTimer();
    if (engine.mode !== 'online' || engine.phase === 'GAMEOVER') return;
    UIState.turnSecondsLeft = 60;
    const pill = el('turn-timer-pill');
    pill.classList.remove('hidden', 'urgent');
    pill.textContent = '⏱️ 60s';

    UIState.turnTimerHandle = setInterval(() => {
      if (engine.phase === 'GAMEOVER') { stopOnlineTurnTimer(); return; }
      if (UIState.waitingRemote) return;
      UIState.turnSecondsLeft = Math.max(0, UIState.turnSecondsLeft - 1);
      pill.textContent = `⏱️ ${UIState.turnSecondsLeft}s`;
      pill.classList.toggle('urgent', UIState.turnSecondsLeft <= 12);

      if (UIState.turnSecondsLeft === 0 && isLocalHumanTurn()) {
        el('dice-modal').classList.add('hidden');
        el('confirm-skip-modal').classList.add('hidden');
        if (engine.phase === 'ROLL') {
          executeHumanRoll();
        } else {
          if (engine.phase === 'SUMMON') {
            UIState.placingDieUid = null;
            UIState.previewAnchor = null;
            engine.skipSummon();
            online.send({ type: 'SUMMON_SKIP' });
          }
          finishHumanTurn();
        }
      }
    }, 1000);
  }

  // ==================== START & LAUNCH ARENA ====================
  function startLocalMatch(freshSeries = true) {
    if (freshSeries) {
      resetSeriesState(UIState.mode === 'campaign' ? 1 : UIState.bestOf);
    }

    if (UIState.mode === 'campaign') {
      const stageObj = window.DDM_DATA.CAMPAIGN_STAGES.find(s => s.stage === UIState.campaignStage) || window.DDM_DATA.CAMPAIGN_STAGES[0];
      launchArenaWithConfig({
        mode: 'campaign',
        aiDifficulty: stageObj.diff,
        ruleTier: stageObj.diff,
        boardType: 'classic',
        p1Char: UIState.p1Char,
        p2Char: stageObj.opponentId,
        p1Deck: UIState.customDeck
      });
      return;
    }

    launchArenaWithConfig({
      mode: UIState.mode,
      aiDifficulty: UIState.aiDifficulty,
      ruleTier: UIState.mode === 'ai' ? UIState.aiDifficulty : 'hard',
      boardType: UIState.boardType,
      p1Char: UIState.p1Char,
      p2Char: UIState.p2Char,
      p1Deck: UIState.mode === 'pvp' ? window.DDM_DATA.CHARACTERS[UIState.p1Char].defaultDeck : UIState.customDeck
    });
  }

  function showOnlineOpponentLeftModal(oppName, reasonText) {
    if (UIState.onlineOpponentLeftShown) return;
    UIState.onlineOpponentLeftShown = true;
    UIState.waitingRemote = false;
    hideOnlineWaitOverlay();
    stopOnlineTurnTimer();
    stopMatchElapsedClock();
    engine.phase = 'GAMEOVER';
    engine.winner = online.myPlayerId;
    if (el('confirm-exit-modal')) el('confirm-exit-modal').classList.add('hidden');
    if (el('reaction-modal')) el('reaction-modal').classList.add('hidden');
    if (el('dice-modal')) el('dice-modal').classList.add('hidden');
    if (el('opp-left-title')) el('opp-left-title').textContent = '🏳️ ĐỐI THỦ ĐÃ THOÁT TRẬN!';
    if (el('opp-left-msg')) {
      el('opp-left-msg').innerHTML = `<strong>${oppName}</strong> ${reasonText}. Bạn được xử <strong>CHIẾN THẮNG</strong> trận Đấu Online này! 🏆`;
    }
    if (window.SFX && typeof window.SFX.victory === 'function') window.SFX.victory();
    if (el('online-opponent-left-modal')) el('online-opponent-left-modal').classList.remove('hidden');
  }

  async function playAutoCoinFlipModal(firstPlayerId) {
    const modal = el('coin-flip-modal');
    const coinEl = el('coin-3d-el');
    const banner = el('coin-result-banner');
    if (!modal || !coinEl || !banner) return;

    const p1 = engine.players[1];
    const p2 = engine.players[2];
    if (el('coin-p1-label')) el('coin-p1-label').textContent = p1 ? p1.name : 'Người chơi 1';
    if (el('coin-p2-label')) el('coin-p2-label').textContent = p2 ? p2.name : 'Người chơi 2';

    banner.className = 'coin-result-banner';
    banner.textContent = '🪙 Đang tung đồng xu...';

    coinEl.style.transition = 'none';
    coinEl.style.transform = 'rotateY(0deg)';
    modal.classList.remove('hidden');
    void coinEl.offsetWidth;

    if (window.SFX && typeof window.SFX.diceRoll === 'function') window.SFX.diceRoll();

    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    const targetDeg = firstPlayerId === 1 ? 1800 : 1980; // 1800deg = Blue front, 1980deg = Red back
    coinEl.style.transition = 'transform 1.45s cubic-bezier(0.2, 0.82, 0.22, 1)';
    coinEl.style.transform = `rotateY(${targetDeg}deg)`;

    await sleep(1500);

    if (window.SFX && typeof window.SFX.diceLock === 'function') window.SFX.diceLock(true);
    if (firstPlayerId === 1) {
      banner.classList.add('win-blue');
      banner.textContent = `⚔️ ${p1 ? p1.name : 'Người chơi 1'} đi trước!`;
    } else {
      banner.classList.add('win-red');
      banner.textContent = `⚔️ ${p2 ? p2.name : 'Người chơi 2'} đi trước!`;
    }

    await sleep(1150);
    modal.classList.add('hidden');
  }

  function launchArenaWithConfig(config) {
    el('online-modal').classList.add('hidden');
    if (el('online-opponent-left-modal')) el('online-opponent-left-modal').classList.add('hidden');
    if (el('confirm-exit-modal')) el('confirm-exit-modal').classList.add('hidden');
    engine.initGame(config);

    UIState.aiBusy = false;
    UIState.waitingRemote = false;
    UIState.tutorialEnemySummoned = false;
    UIState.onlineOpponentLeftShown = false;
    hideOnlineWaitOverlay();
    UIState.placingDieUid = null;
    UIState.previewAnchor = null;
    UIState.aiNetSuggestions = [];
    UIState.aiNetSuggestIdx = 0;
    UIState.aiNetHintText = '';
    UIState.selectedUnitId = null;
    UIState.inspectedEntity = null;
    UIState.inspectedP1 = null;
    UIState.inspectedP2 = null;
    UIState.actionSubMode = 'MOVE';
    UIState.unfoldedCellsAnim.clear();
    UIState.dyingUnitsAnim.clear();
    UIState.boardZoom = 1.0;
    UIState.zoomedIn = false;
    const pctBtn = el('btn-zoom-reset');
    if (pctBtn) pctBtn.textContent = '100%';

    el('setup-screen').classList.remove('active');
    el('game-screen').classList.add('active');

    const localCharId = engine.mode === 'online'
      ? (engine.players[online.myPlayerId]?.charId || config.p1Char)
      : config.p1Char;
    window.SFX.startBGM(false, localCharId);
    startMatchElapsedClock();
    resetOnlineTurnTimer();

    requestAnimationFrame(async () => {
      updateBoardCellSize();
      renderAll();
      initAllSwipeTracks();
      await playAutoCoinFlipModal(engine.currentPlayer);
      if (!el('game-screen').classList.contains('active') || engine.phase === 'GAMEOVER') return;
      renderAll();
      showTurnNotificationBanner();
      if ((engine.mode === 'ai' || engine.mode === 'campaign') && engine.currentPlayer === 2) {
        await runAITurnSequence();
      }
    });
  }

  function formatElapsedTime(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function startMatchElapsedClock() {
    stopMatchElapsedClock();
    UIState.matchStartTime = Date.now();
    const pill = el('match-elapsed-pill');
    if (pill) pill.textContent = '⏱️ 00:00';
    UIState.matchClockHandle = setInterval(() => {
      const p = el('match-elapsed-pill');
      if (p && UIState.matchStartTime) {
        p.textContent = `⏱️ ${formatElapsedTime(Date.now() - UIState.matchStartTime)}`;
      }
    }, 1000);
  }

  function stopMatchElapsedClock() {
    if (UIState.matchClockHandle) {
      clearInterval(UIState.matchClockHandle);
      UIState.matchClockHandle = null;
    }
  }

  function isFirstSummonForPlayer(playerId) {
    const p = engine.players[playerId];
    if (!p) return false;
    for (let y = 0; y < engine.rows; y++) {
      for (let x = 0; x < engine.cols; x++) {
        const cell = engine.grid[y][x];
        if (cell.tileOwner === playerId && cell.isLord === 0) return false;
      }
    }
    return true;
  }

  function startInteractiveTutorial() {
    resetSeriesState(1);
    launchArenaWithConfig({
      mode: 'tutorial',
      aiDifficulty: 'easy',
      ruleTier: 'easy',
      boardType: 'classic',
      p1Char: 'yugi',
      p2Char: 'joey',
      p1Name: 'Bạn (Tân Thủ)',
      p2Name: 'Joey (Huấn Luyện)',
      p1Deck: window.DDM_DATA.CHARACTERS.yugi.defaultDeck,
      p2Deck: window.DDM_DATA.CHARACTERS.joey.defaultDeck
    });
  }

  function returnToHome() {
    UIState.aiBusy = false;
    UIState.waitingRemote = false;
    hideOnlineWaitOverlay();
    clearTutorialHighlights();
    if (el('tutorial-coach-bar')) el('tutorial-coach-bar').classList.add('hidden');
    stopOnlineTurnTimer();
    stopMatchElapsedClock();
    window.SFX.stopBGM();
    if (engine.mode === 'online') {
      online.cleanup();
      el('host-room-panel').classList.add('hidden');
      el('guest-lobby-panel').classList.add('hidden');
      el('btn-host-room').textContent = '🏠 TẠO PHÒNG MỚI';
    }
    el('game-screen').classList.remove('active');
    el('setup-screen').classList.add('active');
    renderUniverseTabs();
    renderCharacterSelectors();
    syncModePanels();
    renderCampaignStages();
    renderHomeDeckPreview();
    syncModePanels();
  }

  function updateBoardCellSize() {
    const viewport = el('board-viewport');
    if (!viewport) return;
    const isMobile = window.innerWidth < 960;

    const padAllowance = isMobile ? 10 : 20;
    const vw = viewport.clientWidth - padAllowance;
    const vh = viewport.clientHeight - padAllowance;
    const gapPx = isMobile ? 1.5 : 2;
    const boardPad = isMobile ? 8 : 14;
    const gapTotalX = (engine.cols - 1) * gapPx + boardPad;
    const gapTotalY = (engine.rows - 1) * gapPx + boardPad;

    const maxCellW = Math.floor((vw - gapTotalX) / engine.cols);
    const maxCellH = Math.floor((vh - gapTotalY) / engine.rows);
    const minCell = isMobile ? 14 : 20;
    const baseOptimal = Math.max(minCell, Math.min(44, Math.min(maxCellW, maxCellH)));
    const scaled = Math.max(12, Math.min(64, Math.round(baseOptimal * (UIState.boardZoom || 1.0))));
    document.documentElement.style.setProperty('--cell-size', `${scaled}px`);
  }

  function setUnfoldStagger(coords, anchorX, anchorY) {
    UIState.unfoldedCellsAnim = new Map();
    (coords || []).forEach(([cx, cy]) => {
      const dist = Math.abs(cx - anchorX) + Math.abs(cy - anchorY);
      UIState.unfoldedCellsAnim.set(`${cx},${cy}`, Math.min(200, dist * 55));
    });
    if (window.DDM_3D && typeof window.DDM_3D.spawnShockwaveOnCell === 'function') {
      setTimeout(() => window.DDM_3D.spawnShockwaveOnCell(anchorX, anchorY, '#ffd166'), 40);
    }
  }

  async function presentBurnEvents(burnEvents) {
    if (!Array.isArray(burnEvents) || burnEvents.length === 0) return;
    let hasDeath = false;
    burnEvents.forEach(ev => {
      if (window.SFX && typeof window.SFX.burnTick === 'function') {
        window.SFX.burnTick(ev.isPoison);
      }
      const icon = ev.isPoison ? '☠️' : '🔥';
      spawnFloatingText(ev.x, ev.y, `${icon} -${ev.dmg} HP${ev.died ? ' 💀' : ''}`, ev.isPoison ? '#4ade80' : '#ff6b00');
      if (ev.died && ev.unitSnapshot) {
        hasDeath = true;
        UIState.dyingUnitsAnim.set(`${ev.x},${ev.y}`, {
          unit: ev.unitSnapshot,
          isPoison: !!ev.isPoison
        });
      }
    });
    if (hasDeath) {
      if (window.SFX && typeof window.SFX.koFall === 'function') {
        window.SFX.koFall();
      }
      renderBoard();
      await sleep(560);
      UIState.dyingUnitsAnim.clear();
      renderBoard();
    } else {
      await sleep(240);
    }
  }

  function buildSkillVFXMarkup(fxStyle = 'DARK_MAGIC') {
    switch (fxStyle) {
      case 'FIRE':
        return `<div class="vfx-scene"><div class="vfx-fire-proj"><div class="vfx-fire-tail"></div><div class="vfx-fire-core"></div></div><div class="vfx-impact-ring" style="border-color:#ff6b00"></div></div>`;
      case 'LIGHTNING':
        return `<div class="vfx-scene"><svg class="vfx-bolt-svg" viewBox="0 0 180 84"><polyline class="vfx-bolt-glow" points="4,46 42,18 68,54 108,14 132,48 176,34"/><polyline class="vfx-bolt-path" points="4,46 42,18 68,54 108,14 132,48 176,34"/></svg><div class="vfx-impact-ring" style="border-color:#00e5ff"></div></div>`;
      case 'WATER':
        return `<div class="vfx-scene"><div class="vfx-water-stream"></div><div class="vfx-water-ring"></div><div class="vfx-impact-ring" style="border-color:#38bdf8"></div></div>`;
      case 'WIND_SPIRAL':
        return `<div class="vfx-scene"><div class="vfx-cyclone"></div><div class="vfx-impact-ring" style="border-color:#34d399"></div></div>`;
      case 'LIGHT_BEAM':
        return `<div class="vfx-scene"><div class="vfx-beam-core"></div><div class="vfx-impact-ring" style="border-color:#ffd166"></div></div>`;
      case 'TELEPORT':
        return `<div class="vfx-scene"><div class="vfx-warp-portal"></div></div>`;
      case 'BUFF':
        return `<div class="vfx-scene"><div class="vfx-buff-aura"></div></div>`;
      case 'DARK_MAGIC':
      default:
        return `<div class="vfx-scene"><div class="vfx-dark-orb"></div><div class="vfx-impact-ring" style="border-color:#c084fc"></div></div>`;
    }
  }

  // ==================== 2-MONSTER ACTION CUT-IN CINEMATICS ====================
  function showCutinOverlay({ theme = 'DARK_MAGIC', bannerText, leftHtml, leftAnim, fxHtml, rightHtml, rightAnim, resultText, duration = 1650, onMounted = null }) {
    return new Promise(resolve => {
      const backdrop = el('battle-cutin');
      const arena = el('cutin-arena');
      arena.className = `cutin-arena theme-${theme}`;
      el('cutin-banner').textContent = bannerText;
      const leftBox = el('cutin-left');
      const rightBox = el('cutin-right');
      leftBox.className = `cutin-fighter left-fighter ${leftAnim || ''}`;
      rightBox.className = `cutin-fighter right-fighter ${rightAnim || ''}`;
      leftBox.innerHTML = leftHtml;
      el('cutin-fx-zone').innerHTML = fxHtml;
      rightBox.innerHTML = rightHtml;
      el('cutin-result-text').textContent = resultText;
      backdrop.classList.remove('hidden');

      let drain = null;
      if (onMounted) drain = onMounted();

      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (drain && drain.stop) drain.stop();
        UIState.cutinSkipFn = null;
        backdrop.classList.add('hidden');
        resolve();
      };

      UIState.cutinSkipFn = finish;
      setTimeout(finish, duration);
    });
  }

  function animateCutinHpDrain(prefix, hpFrom, hpTo, maxHp) {
    const fillEl = document.getElementById(`${prefix}-hp-fill`);
    const trailEl = document.getElementById(`${prefix}-hp-trail`);
    const numEl = document.getElementById(`${prefix}-hp-num`);
    if (!fillEl || !numEl || hpFrom === hpTo) return null;

    const targetPct = Math.max(0, Math.round((hpTo / maxHp) * 100));
    setTimeout(() => {
      fillEl.style.width = `${targetPct}%`;
      if (targetPct <= 38) fillEl.classList.add('danger');
      if (trailEl) trailEl.style.width = `${targetPct}%`;
    }, 260);

    let cur = hpFrom;
    const stepDir = hpTo < hpFrom ? -1 : 1;
    const stepMs = Math.max(20, Math.floor(640 / Math.max(1, Math.abs(hpFrom - hpTo))));
    let started = false;
    const startDelay = setTimeout(() => { started = true; }, 240);
    const timer = setInterval(() => {
      if (!started) return;
      cur += stepDir;
      if ((stepDir < 0 && cur <= hpTo) || (stepDir > 0 && cur >= hpTo)) {
        cur = hpTo;
        clearInterval(timer);
      }
      numEl.textContent = `❤️ ${cur}/${maxHp} HP`;
    }, stepMs);

    return { stop: () => { clearTimeout(startDelay); clearInterval(timer); } };
  }

  function buildFighterCard(unitSnap, customSub = '', barIdPrefix = '') {
    if (!unitSnap) return `<div class="cf-art" style="opacity:0.25">✨</div><div class="cf-name">Không Gian</div>`;
    const m = window.DDM_DATA.MONSTER_DB[unitSnap.monsterId];
    const atk = unitSnap.currentAtk ?? unitSnap.baseAtk;
    const maxHp = unitSnap.maxHp || m.hp;
    const hpStart = unitSnap.hpBefore ?? unitSnap.hp;
    const startPct = Math.max(0, Math.round((hpStart / maxHp) * 100));
    const hpBar = barIdPrefix
      ? `<div class="cf-hp-wrap"><div class="cf-hp-track"><div class="cf-hp-damage-trail" id="${barIdPrefix}-hp-trail" style="width:${startPct}%"></div><div class="cf-hp-fill ${startPct <= 38 ? 'danger' : ''}" id="${barIdPrefix}-hp-fill" style="width:${startPct}%"></div></div><div class="cf-hp-numbers" id="${barIdPrefix}-hp-num">❤️ ${hpStart}/${maxHp} HP</div></div>`
      : '';
    return `<div class="cf-art">${m.svg}</div><div class="cf-name">${starsOf(m.level)} ${m.name}</div>${hpBar}<div class="cf-stat">${customSub || `⚔️${atk} · 🛡️${unitSnap.def}`}</div>`;
  }

  async function presentUnitCombatCutin(res) {
    if (res.reactionUsed === 'DEF') window.SFX.shieldBlock();
    else if (res.reactionUsed === 'TRAP') window.SFX.trapTrigger();
    else window.SFX.swordSlash();

    const atkSnap = res.attackerSnapshot;
    const defSnap = res.defenderSnapshot;
    const defHpAfter = defSnap.hpAfter ?? Math.max(0, defSnap.hp - res.defenderDmg);
    const atkHpAfter = atkSnap.hpAfter ?? Math.max(0, atkSnap.hp - (res.attackerReflectDmg || 0));
    const defenderKO = defHpAfter <= 0;
    const attackerKO = atkHpAfter <= 0;

    let fxHtml = `<div class="fx-projectile" style="color:#f87171">⚔️💥</div>`;
    let leftAnim = attackerKO ? 'anim-lunge anim-ko-left' : 'anim-lunge';
    let rightAnim = defenderKO ? 'anim-hit anim-ko-right' : 'anim-hit';
    const tribeStr = res.tribeBonus > 0 ? ` (Khắc Tộc +${res.tribeBonus}⚔️)` : '';
    let summary = `Sát thương gây ra${tribeStr}: -${res.defenderDmg} HP!`;
    let theme = 'FIRE';

    if (res.reactionUsed === 'TRAP' && res.defenderDmg === 0) {
      fxHtml = `<div class="fx-projectile" style="color:#fb923c">💨⚡</div>`;
      summary = '⚡ TUYỆT KỸ BẪY! Né sạch toàn bộ sát thương!';
      theme = 'TELEPORT';
    } else if (res.reactionUsed === 'DEF') {
      theme = 'WIND_SPIRAL';
      if (res.attackerReflectDmg > 0) {
        fxHtml = `<div class="fx-projectile" style="color:#4ade80">🛡️↩️⚡</div>`;
        summary = `🛡️ KHIÊN VỮNG CHẮC! Chặn sạch & PHẢN ĐÒN -${res.attackerReflectDmg} HP!`;
      } else {
        fxHtml = `<div class="fx-projectile" style="color:#4ade80">⚔️🛡️</div>`;
        summary = `🛡️ Đỡ bằng Khiên! Sát thương giảm còn -${res.defenderDmg} HP!`;
      }
    }
    if (defenderKO) summary += ' 💀 HẠ GỤC!';
    if (attackerKO) summary += ' 💀 PHẢN ĐÒN HẠ GỤC!';
    if ((defenderKO || attackerKO) && window.SFX && typeof window.SFX.koFall === 'function') {
      setTimeout(() => window.SFX.koFall(), 420);
    }

    await showCutinOverlay({
      theme,
      bannerText: (defenderKO || attackerKO) ? '💥 ĐÒN KẾT LIỄU HẠ GỤC!' : '⚔️ QUÁI THÚ GIAO CHIẾN!',
      leftHtml: buildFighterCard(atkSnap, res.tribeBonus > 0 ? `⚔️${atkSnap.currentAtk} (+${res.tribeBonus})` : '', 'cutin-atk'),
      leftAnim,
      fxHtml,
      rightHtml: buildFighterCard(defSnap, '', 'cutin-def'),
      rightAnim,
      resultText: summary,
      duration: (defenderKO || attackerKO) ? 2050 : 1750,
      onMounted: () => {
        const d1 = animateCutinHpDrain('cutin-def', defSnap.hpBefore ?? defSnap.hp, defHpAfter, defSnap.maxHp);
        const d2 = res.attackerReflectDmg > 0 ? animateCutinHpDrain('cutin-atk', atkSnap.hpBefore ?? atkSnap.hp, atkHpAfter, atkSnap.maxHp) : null;
        return { stop: () => { if (d1) d1.stop(); if (d2) d2.stop(); } };
      }
    });

    shakeBoard();
    if (res.reactionUsed === 'TRAP' && res.defenderDmg === 0) spawnFloatingText(res.defenderPos.x, res.defenderPos.y, '⚡ NÉ SẠCH!', '#fb923c');
    else if (res.defenderDmg > 0) spawnFloatingText(res.defenderPos.x, res.defenderPos.y, `-${res.defenderDmg} HP`, '#f87171');
    else spawnFloatingText(res.defenderPos.x, res.defenderPos.y, '🛡️ CHẶN!', '#4ade80');
    if (res.attackerReflectDmg > 0) spawnFloatingText(res.attackerPos.x, res.attackerPos.y, `↩️ -${res.attackerReflectDmg}`, '#fde047');
    if (res.splashHits && res.splashHits.length > 0) {
      window.SFX.explosion();
      res.splashHits.forEach(h => spawnFloatingText(h.x, h.y, `💥 -${h.dmg}`, '#fb923c'));
    }
  }

  async function presentLordHitCutin(res) {
    window.SFX.heartDamage();
    const lordP = engine.players[res.targetPlayerId];
    const lordChar = window.DDM_DATA.CHARACTERS[lordP.charId];
    if (engine.players[1].hearts === 1 || engine.players[2].hearts === 1) window.SFX.setClimaxMode(true);

    await showCutinOverlay({
      theme: 'FIRE',
      bannerText: '💥 TẤN CÔNG TRỰC DIỆN CHÚA TỂ!',
      leftHtml: buildFighterCard(res.attackerSnapshot),
      leftAnim: 'anim-lunge',
      fxHtml: `<div class="fx-projectile" style="color:#ef4444">⚔️💔</div>`,
      rightHtml: `<div class="cf-art">${lordChar.svg}</div><div class="cf-name">Chúa Tể ${lordP.name}</div><div class="cf-stat">${formatHearts(res.remainingHearts)}</div>`,
      rightAnim: 'anim-hit',
      resultText: `💔 ${lordP.name} mất 1 Trái Tim! (Còn ${res.remainingHearts}/3)`,
      duration: 1500
    });
    shakeBoard();
    spawnFloatingText(lordP.lordX, lordP.lordY, '💔 -1 TIM!', '#f43f5e');
  }

  async function presentSkillEffectsAndCutin(res) {
    if (res.type === 'SELF_EXPLODE') window.SFX.explosion();
    else window.SFX.playSkillSFX(res.fxStyle, res.skillName);

    let rightHtml = '';
    let summary = '';
    if (res.type === 'TELEPORT' || res.type === 'TELEPORT_SHOCK') {
      rightHtml = res.targetSnapshot ? buildFighterCard(res.targetSnapshot) : buildFighterCard(res.casterSnapshot, `📍 (${res.casterPos.x + 1}, ${res.casterPos.y + 1})`);
      summary = `🌀 Dịch chuyển tức thời${res.hits.length ? ` & xung kích ${res.hits.length} mục tiêu!` : '!'}`;
    } else if (res.type === 'SWAP_POS' || res.type === 'ALLY_WARP') {
      rightHtml = buildFighterCard(res.targetSnapshot);
      summary = res.type === 'SWAP_POS' ? '🌀 Hoán đổi vị trí tức thời!' : '🌀 Triệu tập đồng minh vượt bản đồ!';
    } else if (res.type === 'BUFF_ATK' || res.type === 'EXTRA_ATK' || res.type === 'ORGOTH_ROLL' || res.type === 'BUFF_SELF') {
      rightHtml = buildFighterCard(res.casterSnapshot, `⚡ +${res.buff || 10} ATK!`);
      summary = `🔥 Bùng nổ chiến khí: +${res.buff || 10} ATK!`;
    } else {
      rightHtml = buildFighterCard(res.targetSnapshot, '', 'cutin-skill-def');
      summary = `💥 Gây -${res.primaryDmg || 25} HP${res.statusNote ? ` · ${res.statusNote}` : ''}${res.hits.length > 1 ? ` (Lan ${res.hits.length} địch)` : ''}!`;
    }

    const skillTargetKO = !!(res.targetSnapshot && typeof res.targetSnapshot.hpAfter === 'number' && res.targetSnapshot.hpAfter <= 0);
    if (skillTargetKO) {
      summary += ' 💀 HẠ GỤC!';
      if (window.SFX && typeof window.SFX.koFall === 'function') {
        setTimeout(() => window.SFX.koFall(), 420);
      }
    }

    await showCutinOverlay({
      theme: res.fxStyle || 'DARK_MAGIC',
      bannerText: `✨ ${res.skillName.toUpperCase()}!`,
      leftHtml: buildFighterCard(res.casterSnapshot, '', 'cutin-skill-atk'),
      leftAnim: 'anim-lunge',
      fxHtml: buildSkillVFXMarkup(res.fxStyle || 'DARK_MAGIC'),
      rightHtml,
      rightAnim: skillTargetKO ? 'anim-hit anim-ko-right' : 'anim-hit',
      resultText: summary,
      duration: skillTargetKO ? 2000 : 1650,
      onMounted: () => {
        if (res.targetSnapshot && typeof res.targetSnapshot.hpBefore === 'number' && typeof res.targetSnapshot.hpAfter === 'number') {
          return animateCutinHpDrain('cutin-skill-def', res.targetSnapshot.hpBefore, res.targetSnapshot.hpAfter, res.targetSnapshot.maxHp);
        }
        return null;
      }
    });

    if (res.relicPickup) spawnFloatingText(res.relicPickup.x, res.relicPickup.y, `💎 ${res.relicPickup.bonusText}`, '#fde047');
    if (res.hits && res.hits.length > 0) {
      shakeBoard();
      res.hits.forEach(h => spawnFloatingText(h.x, h.y, `✨ -${h.dmg} HP`, '#d8b4fe'));
    } else if (res.buff) spawnFloatingText(res.casterPos.x, res.casterPos.y, `✨ +${res.buff} ATK!`, '#fde047');
  }

  async function presentMasterSkillCutin(res) {
    window.SFX.playSkillSFX(res.fxStyle || 'LIGHT_BEAM', res.skillName);
    const c = window.DDM_DATA.CHARACTERS[res.charId];
    await showCutinOverlay({
      theme: res.fxStyle || 'LIGHT_BEAM',
      bannerText: `👑 THỨC TỈNH: ${res.skillName.toUpperCase()}!`,
      leftHtml: `<div class="cf-art">${c.svg}</div><div class="cf-name">${res.lordName}</div><div class="cf-stat">👑 Chúa Tể</div>`,
      leftAnim: 'anim-lunge',
      fxHtml: buildSkillVFXMarkup(res.fxStyle || 'LIGHT_BEAM'),
      rightHtml: `<div class="cf-art">⚡👑⚡</div><div class="cf-name">${res.skillName}</div>`,
      rightAnim: 'anim-hit',
      resultText: res.summaryText,
      duration: 1650
    });
    shakeBoard();
    if (res.hits && res.hits.length > 0) res.hits.forEach(h => spawnFloatingText(h.x, h.y, `👑 -${h.dmg}`, '#fde047'));
  }

  async function executeMasterSkillAction(playerId) {
    const res = engine.castMasterSkill(playerId);
    if (!res.ok) return;
    if (engine.mode === 'online') online.send({ type: 'MASTER_SKILL', playerId });
    await presentMasterSkillCutin(res);
    renderAll();
  }

  // ==================== POOL MODAL (WITH PRE-SUMMON SKILL PEEK ICONS!) ====================
  function openPoolModal() {
    const p = engine.players[engine.currentPlayer];
    UIState.tempPoolSelection = [...p.selectedDiceUids];
    renderPoolModal();
    el('pool-modal').classList.remove('hidden');
  }

  function renderPoolModal() {
    const p = engine.players[engine.currentPlayer];
    const avail = engine.getAvailablePool(engine.currentPlayer);
    const needCount = Math.min(3, avail.length);

    el('pool-modal-title').textContent = `🎒 Chọn ${needCount} Xúc Xắc (${p.name})`;
    el('btn-confirm-pool').textContent = `Xác Nhận (${UIState.tempPoolSelection.length}/${needCount})`;
    el('btn-confirm-pool').disabled = UIState.tempPoolSelection.length !== needCount;

    const sortedPool = [...p.pool].sort((a, b) => {
      const mA = window.DDM_DATA.MONSTER_DB[a.monsterId];
      const mB = window.DDM_DATA.MONSTER_DB[b.monsterId];
      const lvDiff = (mA ? mA.level : 0) - (mB ? mB.level : 0);
      if (lvDiff !== 0) return lvDiff;
      return (mA ? mA.name : '').localeCompare(mB ? mB.name : '', 'vi');
    });

    el('pool-grid').innerHTML = sortedPool.map(d => {
      const m = window.DDM_DATA.MONSTER_DB[d.monsterId];
      const isPicked = UIState.tempPoolSelection.includes(d.uid);
      const facesHtml = m.faces.map(f => `<div class="face-mini">${window.DDM_DATA.getCrestSVG(f.type, f.mult, m.level)}</div>`).join('');
      return `
        <div class="pool-item ${d.used ? 'used' : ''} ${isPicked ? 'picked' : ''}" data-uid="${d.uid}">
          ${buildSkillPeekBadge(m)}
          <div class="pool-item-top">
            <div class="pool-item-art">${m.svg}</div>
            <div class="pool-item-meta">
              <strong>${m.name}</strong>
              <small>${starsOf(m.level)} ${d.used ? '(Đã Gọi)' : ''}</small>
            </div>
          </div>
          <div class="pool-item-stats">❤️${m.hp} ⚔️${m.atk} 🛡️${m.def}${m.flying ? ' 🪽' : ''}</div>
          <div class="faces-preview">${facesHtml}</div>
        </div>
      `;
    }).join('');

    bindSkillPeekButtons(el('pool-grid'));
    el('pool-grid').querySelectorAll('.pool-item:not(.used)').forEach(item => {
      item.addEventListener('click', () => {
        const uid = item.dataset.uid;
        window.SFX.click();
        if (UIState.tempPoolSelection.includes(uid)) {
          UIState.tempPoolSelection = UIState.tempPoolSelection.filter(id => id !== uid);
        } else {
          if (UIState.tempPoolSelection.length >= needCount) UIState.tempPoolSelection.shift();
          UIState.tempPoolSelection.push(uid);
        }
        renderPoolModal();
      });
    });
  }

  // ==================== 3D DICE ROLL MODAL (WITH SKILL ICONS & EXACT 3D REFLOW!) ====================
  async function play3DDiceRollModal(rollData, autoCloseMode = false) {
    const p = engine.players[engine.currentPlayer];
    el('dice-modal-title').textContent = `🎲 ${p.name.toUpperCase()} GIEO XÚC XẮC!`;
    el('dice-roll-summary').textContent = 'Đang lăn xúc xắc...';
    el('summon-choices').classList.add('hidden');
    el('summon-choices').innerHTML = '';
    el('btn-dice-continue').classList.add('hidden');

    const stage = el('dice-3d-stage');
    stage.innerHTML = rollData.results.map((r, idx) => {
      const m = window.DDM_DATA.MONSTER_DB[r.monsterId];
      const facesMarkup = [0, 1, 2, 3, 4, 5].map(fi => {
        const fObj = (fi === r.faceIndex) ? r.face : m.faces[fi];
        return `<div class="cube-face f-${fi} ${fObj.type === 'SUMMON' ? 'summon-face' : ''}">${window.DDM_DATA.getCrestSVG(fObj.type, fObj.mult, r.level)}</div>`;
      }).join('');
      return `
        <div class="die-slot-wrap">
          <div class="cube-scene" id="cube-scene-${idx}" style="transform: rotateX(25deg) rotateY(-35deg);">${facesMarkup}</div>
          <span class="die-owner-caption">${starsOf(r.level)} ${m.name}</span>
        </div>
      `;
    }).join('');

    if (engine.mode === 'tutorial') {
      clearTutorialHighlights();
    }
    el('dice-modal').classList.remove('hidden');
    window.SFX.diceRoll();

    // Force synchronous reflow + 2 animation frames so 3D transition NEVER coalesces/glitches!
    void stage.offsetHeight;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    rollData.results.forEach((r, idx) => {
      const cube = el(`cube-scene-${idx}`);
      if (!cube) return;
      const [rx, ry] = FACE_ROTATIONS[r.faceIndex] || [0, 0];
      const extraSpinsX = (2 + idx) * 360;
      const extraSpinsY = (3 - (idx % 2)) * 360;
      cube.style.transform = `rotateX(${rx + extraSpinsX}deg) rotateY(${ry + extraSpinsY}deg)`;
    });

    await sleep(1120);

    const hasSummon = rollData.summonableDice.length > 0;
    window.SFX.diceLock(hasSummon);

    const parts = [];
    Object.entries(rollData.gainedCrests).forEach(([k, val]) => {
      if (val > 0) parts.push(`+${val} ${window.DDM_DATA.CRESTS[k].name}`);
    });
    el('dice-roll-summary').innerHTML = parts.length > 0
      ? `Thu hoạch Ấn Ký: <span style="color:#fde047">${parts.join(' · ')}</span>`
      : `Tất cả các mặt đều là Ngôi Sao Triệu Hồi ⭐!`;

    renderHUDs();

    if (autoCloseMode) {
      if (hasSummon) {
        el('summon-choices').classList.remove('hidden');
        el('summon-choices').innerHTML = `<div class="summon-banner-glow">⚡ ${p.name} triệu hồi quái thú!</div>`;
      }
      await sleep(850);
      el('dice-modal').classList.add('hidden');
      return;
    }

    if (hasSummon) {
      const uniqueChoices = [];
      const seen = new Set();
      rollData.summonableDice.forEach(c => {
        if (!seen.has(c.dieUid)) { seen.add(c.dieUid); uniqueChoices.push(c); }
      });

      el('summon-choices').classList.remove('hidden');
      el('summon-choices').innerHTML = `
        <div class="summon-banner-glow">⚡ DIMENSION THE DICE! Chọn Quái Thú Xuất Trận:</div>
        <div class="summon-choice-grid" style="grid-template-columns: repeat(${uniqueChoices.length}, minmax(0, 1fr))">
          ${uniqueChoices.map(c => {
            const m = window.DDM_DATA.MONSTER_DB[c.monsterId];
            let skillBtnHtml = `<span class="choice-no-skill">⚔️ Đánh cơ bản</span>`;
            if (m.magic && m.trap) {
              skillBtnHtml = `<button type="button" class="choice-skill-btn" data-skill-mid="${m.id}">✨⚡ Xem Skill &amp; Bẫy</button>`;
            } else if (m.magic) {
              skillBtnHtml = `<button type="button" class="choice-skill-btn" data-skill-mid="${m.id}">✨ Xem Kỹ Năng</button>`;
            } else if (m.trap) {
              skillBtnHtml = `<button type="button" class="choice-skill-btn trap-only" data-skill-mid="${m.id}">⚡ Xem Bẫy</button>`;
            }
            return `
              <div class="summon-choice-card" data-uid="${c.dieUid}">
                <div class="choice-art">${m.svg}</div>
                <strong class="choice-name">${m.name}</strong>
                <div class="choice-stars">${starsOf(m.level)}</div>
                <small class="choice-stats">❤️${m.hp} ⚔️${m.atk} 🛡️${m.def}</small>
                ${skillBtnHtml}
              </div>
            `;
          }).join('')}
        </div>
      `;

      bindSkillPeekButtons(el('summon-choices'));
      el('summon-choices').querySelectorAll('.summon-choice-card').forEach(card => {
        card.addEventListener('click', () => {
          window.SFX.dimensionUnfold();
          el('dice-modal').classList.add('hidden');
          beginHumanSummonPlacement(card.dataset.uid);
        });
      });

      const contBtn = el('btn-dice-continue');
      if (engine.mode === 'tutorial') {
        contBtn.classList.add('hidden');
      } else {
        contBtn.textContent = 'Bỏ Qua Triệu Hồi';
        contBtn.classList.remove('hidden');
        contBtn.onclick = () => {
          el('dice-modal').classList.add('hidden');
          requestSkipSummonConfirmation('DICE_MODAL');
        };
      }
    } else {
      const contBtn = el('btn-dice-continue');
      contBtn.textContent = 'Vào Pha Hành Động ⚔️';
      contBtn.classList.remove('hidden');
      contBtn.onclick = () => {
        window.SFX.click();
        el('dice-modal').classList.add('hidden');
        renderAll();
      };
    }
    if (engine.mode === 'tutorial') {
      renderTutorialCoach();
    }
  }

  async function executeHumanRoll() {
    UIState.selectedUnitId = null;
    UIState.actionSubMode = 'MOVE';
    const forcedTutorialFaces = (engine.mode === 'tutorial')
      ? (engine.turnNumber === 1 ? [0, 1, 3] : [3, 4, 5])
      : null;
    const rollData = engine.rollSelectedDice(forcedTutorialFaces);
    if (engine.mode === 'tutorial' && engine.turnNumber >= 2) {
      const p1 = engine.players[1];
      if (p1.crests.MOVE < 8) p1.crests.MOVE = 8;
      if (p1.crests.ATK < 3) p1.crests.ATK = 3;
    }
    if (engine.mode === 'online') {
      online.send({
        type: 'ROLL_DICE',
        selectedDiceUids: [...engine.players[engine.currentPlayer].selectedDiceUids],
        faceIndices: rollData.faceIndices
      });
    }
    await play3DDiceRollModal(rollData, false);
    renderTutorialCoach();
  }

  // ==================== HUMAN SUMMON PLACEMENT + AI OPTIMAL NET ADVISOR (BUG #3) ====================
  function beginHumanSummonPlacement(dieUid) {
    UIState.placingDieUid = dieUid;
    UIState.netIndex = 0;
    UIState.netRotation = 0;
    UIState.netFlipped = false;
    UIState.aiNetHintText = '';
    UIState.aiNetSuggestIdx = 0;

    const p = engine.players[engine.currentPlayer];
    const dieObj = p.pool.find(d => d.uid === dieUid);
    UIState.aiNetSuggestions = dieObj
      ? ai.suggestBestPlacementsForPlayer(engine.currentPlayer, dieObj.monsterId, 3)
      : [];

    if (UIState.aiNetSuggestions.length > 0) {
      const top = UIState.aiNetSuggestions[0];
      UIState.netIndex = top.netIdx;
      UIState.netRotation = top.rot;
      UIState.netFlipped = top.flip;
      UIState.previewAnchor = { x: top.x, y: top.y };
      UIState.aiNetHintText = `🤖 AI đề xuất tối ưu #1: ${top.reason}`;
    } else {
      UIState.previewAnchor = findDefaultValidSpot(engine.currentPlayer);
    }

    renderAll();
  }

  function applyAINetSuggestion() {
    if (engine.phase !== 'SUMMON' || !UIState.placingDieUid) return;
    if (!UIState.aiNetSuggestions || UIState.aiNetSuggestions.length === 0) {
      const p = engine.players[engine.currentPlayer];
      const dieObj = p.pool.find(d => d.uid === UIState.placingDieUid);
      if (dieObj) UIState.aiNetSuggestions = ai.suggestBestPlacementsForPlayer(engine.currentPlayer, dieObj.monsterId, 3);
    }
    if (!UIState.aiNetSuggestions || UIState.aiNetSuggestions.length === 0) return;

    if (window.SFX && typeof window.SFX.aiHint === 'function') {
      window.SFX.aiHint();
    }
    const pick = UIState.aiNetSuggestions[UIState.aiNetSuggestIdx % UIState.aiNetSuggestions.length];
    const rankNum = (UIState.aiNetSuggestIdx % UIState.aiNetSuggestions.length) + 1;
    UIState.aiNetSuggestIdx = (UIState.aiNetSuggestIdx + 1) % UIState.aiNetSuggestions.length;

    UIState.netIndex = pick.netIdx;
    UIState.netRotation = pick.rot;
    UIState.netFlipped = pick.flip;
    UIState.previewAnchor = { x: pick.x, y: pick.y };
    UIState.aiNetHintText = `🤖 AI Gợi Ý #${rankNum}/${UIState.aiNetSuggestions.length}: ${pick.reason}`;

    renderDimensionToolbar();
    renderBoard();

    const activeNetBtn = el('net-shape-picker').querySelector('.net-preview-btn.active');
    if (activeNetBtn) activeNetBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  function findDefaultValidSpot(playerId) {
    const targetY = playerId === 1 ? 0 : engine.rows - 1;
    const p = engine.players[playerId];
    let best = null;
    let bestDist = Infinity;
    for (let y = 0; y < engine.rows; y++) {
      for (let x = 0; x < engine.cols; x++) {
        const chk = engine.canPlaceDungeon(playerId, x, y, UIState.netIndex, UIState.netRotation, UIState.netFlipped);
        if (chk.valid) {
          const d = Math.abs(x - p.lordX) + Math.abs(y - targetY);
          if (d < bestDist) { bestDist = d; best = { x, y }; }
        }
      }
    }
    return best;
  }

  function confirmDungeonPlacement() {
    if (!UIState.placingDieUid || !UIState.previewAnchor) return;
    const { x, y } = UIState.previewAnchor;
    const dieUid = UIState.placingDieUid;
    const netIdx = UIState.netIndex;
    const rot = UIState.netRotation;
    const flip = UIState.netFlipped;

    const res = engine.placeDungeonAndSummon(engine.currentPlayer, dieUid, x, y, netIdx, rot, flip);
    if (!res.ok) return;

    if (engine.mode === 'online') {
      online.send({ type: 'SUMMON_PLACE', dieUid, x, y, netIndex: netIdx, rotation: rot, flipped: flip });
    }

    window.SFX.dimensionUnfold();
    const mCry = window.DDM_DATA.MONSTER_DB[res.unit.monsterId];
    if (mCry && window.SFX.playMonsterCry) window.SFX.playMonsterCry(mCry);
    if (res.relicPickup) spawnFloatingText(res.relicPickup.x, res.relicPickup.y, `💎 ${res.relicPickup.bonusText}`, '#fde047');
    setUnfoldStagger(res.coords, x, y);
    UIState.placingDieUid = null;
    UIState.dimToolbarCollapsed = false;
    UIState.previewAnchor = null;
    UIState.aiNetSuggestions = [];
    UIState.aiNetHintText = '';
    UIState.selectedUnitId = res.unit.id;
    UIState.actionSubMode = 'MOVE';
    UIState.inspectedEntity = { type: 'UNIT', data: res.unit };

    renderAll();
    setTimeout(() => UIState.unfoldedCellsAnim.clear(), 540);
  }

  // ==================== BOARD TAP HANDLER (MANUAL NORMAL ATTACK VS SKILL!) ====================
  function openMobileInspectModal(entity) {
    if (!entity) return;
    el('inspect-modal-body').innerHTML = buildInspectorMarkup(entity);
    el('inspect-modal').classList.remove('hidden');
  }

  async function handleCellTap(x, y) {
    if (engine.phase === 'GAMEOVER') return;

    if (engine.mode === 'tutorial') {
      if (!UIState.tutorialTargetCell) return;
      if (UIState.tutorialTargetCell !== 'PLACEMENT') {
        if (x !== UIState.tutorialTargetCell.x || y !== UIState.tutorialTargetCell.y) return;
      }
    }

    if (!isLocalHumanTurn()) {
      const u = engine.getUnitAt(x, y);
      const g = engine.grid[y][x];
      if (u) {
        UIState.inspectedEntity = { type: 'UNIT', data: u };
        renderInspector();
        renderMobileInspectStrip();
        if (window.innerWidth < 960) openMobileInspectModal(UIState.inspectedEntity);
      } else if (g.isLord !== 0) {
        UIState.inspectedEntity = { type: 'LORD', playerId: g.isLord };
        renderInspector();
        renderMobileInspectStrip();
        if (window.innerWidth < 960) openMobileInspectModal(UIState.inspectedEntity);
      }
      return;
    }

    // 1. SUMMON PLACEMENT
    if (engine.phase === 'SUMMON' && UIState.placingDieUid) {
      const isDesktop = window.innerWidth >= 960;
      const isSameSpot = UIState.previewAnchor && UIState.previewAnchor.x === x && UIState.previewAnchor.y === y;
      UIState.previewAnchor = { x, y };
      const check = engine.canPlaceDungeon(engine.currentPlayer, x, y, UIState.netIndex, UIState.netRotation, UIState.netFlipped);
      if (engine.mode === 'tutorial') {
        window.SFX.click();
        renderAll();
        return;
      }
      if ((isDesktop || isSameSpot) && check.valid) {
        confirmDungeonPlacement();
      } else {
        window.SFX.click();
        renderDimensionToolbar();
        renderBoard();
      }
      return;
    }

    const clickedUnit = engine.getUnitAt(x, y);
    const cellObj = engine.grid[y][x];

    // 2. ACTION PHASE: Explicit choice between MOVE, ATTACK (Normal Attack), and MAGIC (Skill)!
    if (engine.phase === 'ACTION' && UIState.selectedUnitId) {
      const selUnit = engine.getUnitById(UIState.selectedUnitId);
      if (selUnit && selUnit.owner === engine.currentPlayer) {
        if (UIState.actionSubMode === 'MAGIC') {
          const mInfo = engine.getMagicInfo(selUnit.id);
          const isTarget = mInfo.canCast && mInfo.targets.some(t => t.x === x && t.y === y);
          if (isTarget) {
            await executeMagicAction(selUnit.id, x, y);
            return;
          }
        } else if (UIState.actionSubMode === 'ATTACK') {
          // Normal attack ONLY triggers when the player explicitly activated ATTACK mode!
          const atkTargets = engine.getAttackTargets(selUnit.id);
          const atkMatch = atkTargets.find(t => t.x === x && t.y === y);
          if (atkMatch) {
            UIState.actionSubMode = 'MOVE';
            await executeAttackAction(selUnit.id, atkMatch);
            return;
          }
        } else {
          // Default 'MOVE' mode: blue tiles move unit; NEVER auto-attacks adjacent enemies!
          const reachable = engine.getReachableCells(selUnit.id);
          if (reachable.has(`${x},${y}`)) {
            const mv = engine.moveUnit(selUnit.id, x, y);
            if (mv.ok) {
              if (engine.mode === 'online') online.send({ type: 'MOVE_UNIT', unitId: selUnit.id, x, y });
              window.SFX.step();
              if (mv.relicPickup) spawnFloatingText(mv.relicPickup.x, mv.relicPickup.y, `💎 ${mv.relicPickup.bonusText}`, '#fde047');
              UIState.inspectedEntity = { type: 'UNIT', data: selUnit };
              UIState.mobileActionMenuClosed = false;
              renderAll();
            }
            return;
          }
        }
      }
    }

    // 3. Select / Inspect entity
    UIState.actionSubMode = 'MOVE';
    UIState.mobileActionMenuClosed = false;
    if (clickedUnit) {
      window.SFX.click();
      UIState.inspectedEntity = { type: 'UNIT', data: clickedUnit };
      if (clickedUnit.owner === engine.currentPlayer && engine.phase === 'ACTION') {
        UIState.selectedUnitId = clickedUnit.id;
      } else {
        UIState.selectedUnitId = null;
        if (window.innerWidth < 960) openMobileInspectModal(UIState.inspectedEntity);
      }
      renderAll();
    } else if (cellObj.isLord !== 0) {
      window.SFX.click();
      UIState.selectedUnitId = null;
      UIState.inspectedEntity = { type: 'LORD', playerId: cellObj.isLord };
      if (window.innerWidth < 960) openMobileInspectModal(UIState.inspectedEntity);
      renderAll();
    } else {
      UIState.selectedUnitId = null;
      UIState.inspectedEntity = null;
      renderAll();
    }
  }

  // ==================== VFX & COMBAT ====================
  function getCellScreenCenter(x, y) {
    const cellEl = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (!cellEl) return { cx: window.innerWidth / 2, cy: window.innerHeight / 2 };
    const rect = cellEl.getBoundingClientRect();
    return { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2 };
  }

  function spawnFloatingText(x, y, text, color = '#fde047') {
    const { cx, cy } = getCellScreenCenter(x, y);
    if (window.DDM_3D && typeof window.DDM_3D.spawnShockwave === 'function') {
      window.DDM_3D.spawnShockwave(cx, cy, color);
    }
    const div = document.createElement('div');
    div.className = 'floating-dmg';
    div.style.left = `${cx}px`;
    div.style.top = `${cy}px`;
    div.style.color = color;
    div.textContent = text;
    el('vfx-layer').appendChild(div);
    setTimeout(() => div.remove(), 1100);
  }

  function shakeBoard() {
    const board = el('dungeon-board');
    board.classList.remove('screen-shake');
    void board.offsetWidth;
    board.classList.add('screen-shake');
  }

  function hideOnlineWaitOverlay() {
    if (UIState.onlineWaitTimer) {
      clearInterval(UIState.onlineWaitTimer);
      UIState.onlineWaitTimer = null;
    }
    UIState.onlineWaitPendingAttack = null;
    const ov = el('online-wait-overlay');
    if (ov) ov.classList.add('hidden');
  }

  function showOnlineWaitOverlay(attacker, defender, timeoutSec = 18) {
    hideOnlineWaitOverlay();
    const atkM = window.DDM_DATA.MONSTER_DB[attacker.monsterId];
    const defM = window.DDM_DATA.MONSTER_DB[defender.monsterId];
    const defPlayer = engine.players[defender.owner];
    const opts = engine.getDefenseOptions(attacker.id, defender.id);

    el('online-wait-title').textContent = `Đang chờ ${defPlayer ? defPlayer.name : 'đối phương'} chọn kỹ năng phòng thủ...`;
    el('online-wait-preview').innerHTML = `
      <div class="combatant-col"><div class="c-art">${atkM.svg}</div><strong>${starsOf(atkM.level)} ${atkM.name}</strong><span style="color:#f87171">⚔️ ${opts.atkVal}</span></div>
      <div class="vs-sword">⚔️⏳</div>
      <div class="combatant-col"><div class="c-art">${defM.svg}</div><strong>${starsOf(defM.level)} ${defM.name}</strong><span style="color:#4ade80">❤️ ${defender.hp} · 🛡️ ${opts.defVal}</span></div>
    `;
    const subParts = [];
    if (opts.canDefend) subParts.push('Bật Khiên 🛡️');
    if (opts.canTrap && opts.trapInfo) subParts.push(`Bẫy ${opts.trapInfo.name} ⚡`);
    el('online-wait-sub').textContent = subParts.length > 0
      ? `Đối thủ đang quyết định dùng ${subParts.join(' / ')} hay Chịu Đòn`
      : 'Đang đồng bộ kết quả giao tranh với đối thủ';

    let remain = timeoutSec;
    const fillEl = el('online-wait-timer-fill');
    const cdEl = el('online-wait-countdown');
    if (fillEl) fillEl.style.width = '100%';
    if (cdEl) cdEl.textContent = `⏱️ Tự động tiếp tục sau ${remain}s`;

    UIState.onlineWaitPendingAttack = { attackerId: attacker.id, defenderId: defender.id };
    el('online-wait-overlay').classList.remove('hidden');

    UIState.onlineWaitTimer = setInterval(async () => {
      remain -= 1;
      const pct = Math.max(0, (remain / timeoutSec) * 100);
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (cdEl) cdEl.textContent = `⏱️ Tự động tiếp tục sau ${Math.max(0, remain)}s`;
      if (remain <= 0) {
        const pending = UIState.onlineWaitPendingAttack;
        hideOnlineWaitOverlay();
        if (UIState.waitingRemote && pending) {
          UIState.waitingRemote = false;
          const cRes = engine.resolveUnitCombat(pending.attackerId, pending.defenderId, 'NONE');
          if (cRes.ok) {
            await presentUnitCombatCutin(cRes);
            if (!engine.getUnitById(UIState.selectedUnitId)) UIState.selectedUnitId = null;
            renderAll();
          }
        }
      }
    }, 1000);
  }

  function promptHumanDefenseReaction(attacker, defender, config = {}) {
    return new Promise(resolve => {
      const opts = engine.getDefenseOptions(attacker.id, defender.id);
      if (!opts.canDefend && !opts.canTrap) { resolve('NONE'); return; }

      const atkM = window.DDM_DATA.MONSTER_DB[attacker.monsterId];
      const defM = window.DDM_DATA.MONSTER_DB[defender.monsterId];
      const defPlayer = engine.players[defender.owner];
      const tribeBadge = opts.tribeBonus > 0 ? ` (+${opts.tribeBonus} Khắc Tộc)` : '';

      el('reaction-title').textContent = `${defPlayer.name}: [${defM.name}] đang bị [${atkM.name}] tấn công!`;
      el('reaction-combat-preview').innerHTML = `
        <div class="combatant-col"><div class="c-art">${atkM.svg}</div><strong>${starsOf(atkM.level)} ${atkM.name}</strong><span style="color:#f87171">⚔️ ${opts.atkVal}${tribeBadge}</span></div>
        <div class="vs-sword">⚡⚔️</div>
        <div class="combatant-col"><div class="c-art">${defM.svg}</div><strong>${starsOf(defM.level)} ${defM.name}</strong><span style="color:#4ade80">❤️ ${defender.hp} · 🛡️ ${opts.defVal}</span></div>
      `;

      const btns = [];
      if (opts.canDefend) {
        const subText = opts.reflectIfDef > 0 ? `Chặn sạch & PHẢN ĐÒN ${opts.reflectIfDef}!` : `Giảm sát thương còn ${opts.dmgIfDef}`;
        btns.push(`<button type="button" class="btn btn-gold" data-react="DEF">🛡️ Bật Khiên (-1🛡️) — ${subText}</button>`);
      }
      if (opts.canTrap && opts.trapInfo) {
        btns.push(`<button type="button" class="btn btn-cyber" data-react="TRAP">⚡ Bẫy: ${opts.trapInfo.name} (-${opts.trapInfo.cost}⚡)</button>`);
      }
      btns.push(`<button type="button" class="btn btn-danger" data-react="NONE">Chịu Đòn (-${opts.dmgIfNone} HP)</button>`);

      const btnWrap = el('reaction-buttons');
      btnWrap.innerHTML = btns.join('');

      let settled = false;
      const timerWrap = el('reaction-timer-wrap');
      const timerText = el('reaction-timer-text');
      const timerFill = el('reaction-timer-fill');
      const clearReactionTimer = () => {
        if (UIState.reactionTimerHandle) {
          clearInterval(UIState.reactionTimerHandle);
          UIState.reactionTimerHandle = null;
        }
        if (timerWrap) timerWrap.classList.add('hidden');
      };

      const finish = (choice) => {
        if (settled) return;
        settled = true;
        clearReactionTimer();
        el('reaction-modal').classList.add('hidden');
        resolve(choice);
      };

      clearReactionTimer();
      const timeoutSec = Number(config.timeoutSec) || 0;
      if (timeoutSec > 0 && timerWrap && timerText && timerFill) {
        let left = timeoutSec;
        timerWrap.classList.remove('hidden');
        timerText.textContent = `⏱️ Còn ${left}s để chọn kỹ năng phòng thủ / bẫy...`;
        timerFill.style.width = '100%';
        UIState.reactionTimerHandle = setInterval(() => {
          left -= 1;
          timerText.textContent = `⏱️ Còn ${Math.max(0, left)}s để chọn kỹ năng phòng thủ / bẫy...`;
          timerFill.style.width = `${Math.max(0, (left / timeoutSec) * 100)}%`;
          if (left <= 0) finish('NONE');
        }, 1000);
      }

      if (window.SFX && typeof window.SFX.turnNotify === 'function') {
        window.SFX.turnNotify();
      }
      el('reaction-modal').classList.remove('hidden');

      btnWrap.querySelectorAll('button').forEach(b => {
        b.addEventListener('click', () => finish(b.dataset.react));
      });
    });
  }

  async function executeAttackAction(attackerId, targetInfo) {
    const attacker = engine.getUnitById(attackerId);
    if (!attacker) return;

    if (targetInfo.type === 'LORD') {
      const res = engine.attackLord(attackerId, targetInfo.playerId);
      if (!res.ok) return;
      if (engine.mode === 'online') online.send({ type: 'ATTACK_LORD', unitId: attackerId, targetPlayerId: targetInfo.playerId });
      await presentLordHitCutin(res);
      renderAll();
      if (res.gameOver) { await sleep(350); showGameOverModal(); }
      return;
    }

    const defender = targetInfo.unit;
    if (engine.mode === 'online' && defender.owner !== online.myPlayerId) {
      UIState.waitingRemote = true;
      renderPhaseBanner();
      showOnlineWaitOverlay(attacker, defender, 18);
      online.send({ type: 'ATTACK_UNIT_REQ', attackerId: attacker.id, defenderId: defender.id });
      return;
    }

    let reaction = 'NONE';
    if (engine.mode === 'tutorial' && defender.owner === 2) {
      reaction = 'NONE';
    } else if ((engine.mode === 'ai' || engine.mode === 'campaign') && defender.owner === 2) {
      reaction = ai.decideDefenseReaction(attacker.id, defender.id);
    } else {
      reaction = await promptHumanDefenseReaction(attacker, defender);
    }

    const res = engine.resolveUnitCombat(attacker.id, defender.id, reaction);
    if (!res.ok) return;
    await presentUnitCombatCutin(res);
    if (!engine.getUnitById(UIState.selectedUnitId)) UIState.selectedUnitId = null;
    renderAll();
  }

  async function executeMagicAction(casterId, targetX, targetY) {
    const res = engine.castUnitMagic(casterId, targetX, targetY);
    if (!res.ok) return;
    if (engine.mode === 'online') {
      online.send({ type: 'CAST_MAGIC', unitId: casterId, x: targetX, y: targetY, forcedBonus: res.forcedBonus ?? null });
    }
    UIState.actionSubMode = 'MOVE';
    if (res.type === 'SELF_EXPLODE') UIState.selectedUnitId = null;
    await presentSkillEffectsAndCutin(res);
    renderAll();
  }

  // ==================== TURN END & AI SEQUENCE ====================
  async function finishHumanTurn() {
    UIState.selectedUnitId = null;
    UIState.placingDieUid = null;
    UIState.actionSubMode = 'MOVE';
    const endRes = engine.endTurn();
    if (engine.mode === 'online') {
      online.send({ type: 'END_TURN' });
      resetOnlineTurnTimer();
    }
    if (endRes && endRes.burnEvents && endRes.burnEvents.length > 0) {
      await presentBurnEvents(endRes.burnEvents);
    }
    renderAll();
    showTurnNotificationBanner();

    if (engine.mode === 'tutorial' && engine.currentPlayer === 2 && engine.phase !== 'GAMEOVER') {
      await runTutorialOpponentTurn();
      return;
    }

    if ((engine.mode === 'ai' || engine.mode === 'campaign') && engine.currentPlayer === 2 && engine.phase !== 'GAMEOVER') {
      await runAITurnSequence();
    }
  }

  async function runTutorialOpponentTurn() {
    if (UIState.aiBusy) return;
    UIState.aiBusy = true;
    renderAll();

    try {
      await sleep(500);
      if (!UIState.tutorialEnemySummoned) {
        // Opponent's Turn 1: Real dice roll + first summon from empty board, then link bridge!
        const rollData = engine.rollSelectedDice([0, 1, 3]);
        await play3DDiceRollModal(rollData, true);
        renderAll();

        if (engine.phase === 'SUMMON' && rollData.summonableDice.length > 0) {
          const chosenDie = rollData.summonableDice[0];
          const placement = ai.findBestDungeonPlacement(chosenDie);
          if (placement) {
            await sleep(280);
            const sumRes = engine.placeDungeonAndSummon(2, chosenDie.dieUid, placement.x, placement.y, placement.netIdx, placement.rot, placement.flip);
            if (sumRes.ok) {
              // Tune tutorial enemy unit to gentle stats so player defeats it cleanly on Turn 2
              sumRes.unit.hp = 10;
              sumRes.unit.maxHp = 10;
              sumRes.unit.baseAtk = 10;
              sumRes.unit.def = 8;
              window.SFX.dimensionUnfold();
              setUnfoldStagger(sumRes.coords, placement.x, placement.y);
              engine.ensureTutorialBridgeConnected();
              // Advance opponent's tutorial monster to the center of the 13x19 bridge (midX, 9) so both Step 5 & Step 7 stay 1-hop!
              const midX = Math.floor(engine.cols / 2);
              const tutRow = Math.floor(engine.rows / 2);
              if (!engine.getUnitAt(midX, tutRow)) {
                sumRes.unit.x = midX;
                sumRes.unit.y = tutRow;
              }
              UIState.tutorialEnemySummoned = true;
              renderAll();
              await sleep(520);
              UIState.unfoldedCellsAnim.clear();
            } else {
              engine.skipSummon();
            }
          } else {
            engine.skipSummon();
          }
        }
      } else {
        await sleep(350);
      }

      engine.endTurn();
      const p1 = engine.players[1];
      if (p1) {
        if (p1.crests.MOVE < 10) p1.crests.MOVE = 10;
        if (p1.crests.ATK < 3) p1.crests.ATK = 3;
      }
    } finally {
      UIState.aiBusy = false;
      renderAll();
      showTurnNotificationBanner();
    }
  }

  async function runAITurnSequence() {
    if (UIState.aiBusy) return;
    UIState.aiBusy = true;
    renderAll();

    try {
      await sleep(480);

      ai.chooseDice();
      const rollData = engine.rollSelectedDice();
      await play3DDiceRollModal(rollData, true);
      renderAll();

      if (engine.phase === 'SUMMON' && rollData.summonableDice.length > 0) {
        const chosenDie = ai.pickBestSummonDie(rollData.summonableDice);
        const placement = chosenDie ? ai.findBestDungeonPlacement(chosenDie) : null;
        if (chosenDie && placement) {
          await sleep(320);
          const sumRes = engine.placeDungeonAndSummon(2, chosenDie.dieUid, placement.x, placement.y, placement.netIdx, placement.rot, placement.flip);
          if (sumRes.ok) {
            window.SFX.dimensionUnfold();
            const aiMon = window.DDM_DATA.MONSTER_DB[sumRes.unit.monsterId];
            if (aiMon && window.SFX.playMonsterCry) window.SFX.playMonsterCry(aiMon);
            setUnfoldStagger(sumRes.coords, placement.x, placement.y);
            renderAll();
            await sleep(540);
            UIState.unfoldedCellsAnim.clear();
          } else engine.skipSummon();
        } else engine.skipSummon();
      }

      renderAll();

      if (engine.phase !== 'GAMEOVER' && ai.shouldCastMasterSkill()) {
        await sleep(320);
        await executeMasterSkillAction(2);
      }

      const threat = ai.evaluateLordThreat();
      const aiUnitsList = () => engine.units.filter(u => u.owner === 2);
      const defenderIds = new Set();
      if (threat.underThreat && engine.aiDifficulty !== 'easy') {
        const inv = threat.invaders[0].unit;
        aiUnitsList().filter(u => !u.isItem)
          .sort((a, b) => (Math.abs(a.x - inv.x) + Math.abs(a.y - inv.y)) - (Math.abs(b.x - inv.x) + Math.abs(b.y - inv.y)))
          .slice(0, threat.critical ? 2 : 1)
          .forEach(u => defenderIds.add(u.id));
      }

      for (const u of aiUnitsList()) {
        if (engine.phase === 'GAMEOVER') break;
        if (!engine.getUnitById(u.id)) continue;
        const mInfo = engine.getMagicInfo(u.id);
        if (mInfo.canCast && mInfo.skill.type !== 'EXTRA_ATK') {
          const target = ai.chooseSkillTarget(u);
          if (target) { await sleep(320); await executeMagicAction(u.id, target.x, target.y); }
        }
      }

      for (const u of aiUnitsList()) {
        if (engine.phase === 'GAMEOVER') break;
        if (!engine.getUnitById(u.id)) continue;

        let atkTargets = engine.getAttackTargets(u.id);
        const lordHitNow = atkTargets.find(t => t.type === 'LORD');
        if (lordHitNow) {
          await sleep(340);
          await executeAttackAction(u.id, lordHitNow);
          if (engine.phase === 'GAMEOVER') break;
        }

        if (engine.getUnitById(u.id) && !u.attackedThisTurn) {
          const isAssignedGuard = defenderIds.has(u.id);
          const alreadyAdjInv = isAssignedGuard && threat.underThreat && threat.invaders.some(inv => (Math.abs(inv.unit.x - u.x) + Math.abs(inv.unit.y - u.y)) === 1);
          if (!alreadyAdjInv) {
            const bestDest = ai.chooseMoveDestination(u, isAssignedGuard);
            if (bestDest) {
              await sleep(300);
              const mv = engine.moveUnit(u.id, bestDest.x, bestDest.y);
              if (mv.ok) {
                window.SFX.step();
                renderAll();
              }
            }
          }
        }

        if (engine.getUnitById(u.id)) {
          const postSkill = ai.chooseSkillTarget(u);
          if (postSkill) { await sleep(320); await executeMagicAction(u.id, postSkill.x, postSkill.y); }
        }

        if (engine.getUnitById(u.id)) {
          atkTargets = engine.getAttackTargets(u.id);
          if (atkTargets.length > 0) {
            atkTargets.sort((a, b) => {
              if (a.type === 'LORD') return -1;
              if (b.type === 'LORD') return 1;
              return a.unit.hp - b.unit.hp;
            });
            await sleep(340);
            await executeAttackAction(u.id, atkTargets[0]);
          }
        }
      }

      if (engine.phase !== 'GAMEOVER' && engine.currentPlayer === 2) {
        await sleep(380);
        const aiEndRes = engine.endTurn();
        if (aiEndRes && aiEndRes.burnEvents && aiEndRes.burnEvents.length > 0) {
          await presentBurnEvents(aiEndRes.burnEvents);
        }
      }
    } catch (err) {
      if (typeof console !== 'undefined' && console.error) console.error('AI turn error:', err);
      if (engine.phase !== 'GAMEOVER' && engine.currentPlayer === 2) {
        engine.endTurn();
      }
    } finally {
      UIState.aiBusy = false;
      renderAll();
      if (engine.phase !== 'GAMEOVER') showTurnNotificationBanner();
    }
  }

  function showGameOverModal() {
    stopOnlineTurnTimer();
    stopMatchElapsedClock();
    const elapsedStr = UIState.matchStartTime ? formatElapsedTime(Date.now() - UIState.matchStartTime) : '00:00';
    const winnerId = engine.winner;
    const winnerPlayer = engine.players[winnerId];
    const charObj = window.DDM_DATA.CHARACTERS[winnerPlayer.charId];

    const alreadyRecorded = UIState.series.history.some(h => h.game === UIState.series.gameIndex);
    if (!alreadyRecorded) {
      if (winnerId === 1) UIState.series.p1Wins += 1;
      else if (winnerId === 2) UIState.series.p2Wins += 1;
      UIState.series.history.push({ game: UIState.series.gameIndex, winnerId, winnerName: winnerPlayer.name, turns: engine.turnNumber });
    }

    const targetWins = Math.ceil(UIState.series.bestOf / 2);
    const seriesFinished = UIState.series.p1Wins >= targetWins || UIState.series.p2Wins >= targetWins;
    const finalChampionId = UIState.series.p1Wins >= targetWins ? 1 : 2;
    let myPerspectiveId = 1;
    if (engine.mode === 'online') myPerspectiveId = online.myPlayerId;
    else if (engine.mode === 'pvp') myPerspectiveId = winnerId;

    const wonThisGame = winnerId === myPerspectiveId;
    const wonSeries = finalChampionId === myPerspectiveId;

    let rewardNotice = '';
    if (wonThisGame && engine.mode !== 'pvp') {
      if (engine.mode === 'tutorial') {
        Profile.tutorialCompleted = true;
        Profile.gold += 100;
        saveProfile('🎓 Hoàn thành Hướng Dẫn (+100 🪙 Vàng)!');
        rewardNotice = '🎓 Hoàn thành Hướng Dẫn Chơi: +100 🪙 Vàng!';
      } else if (engine.mode === 'campaign') {
        const st = window.DDM_DATA.CAMPAIGN_STAGES.find(s => s.stage === UIState.campaignStage);
        if (st) {
          const isFirstClear = st.stage > (Profile.clearedStage || 0);
          const goldGain = isFirstClear ? st.rewardGold : Math.floor(st.rewardGold * 0.4);
          Profile.gold += goldGain;
          const notices = [`+${goldGain} 🪙 Vàng`];
          if (isFirstClear) Profile.clearedStage = st.stage;
          if (st.unlockChar && !Profile.unlockedChars.includes(st.unlockChar)) {
            Profile.unlockedChars.push(st.unlockChar);
            notices.push(`Mở khóa [${window.DDM_DATA.CHARACTERS[st.unlockChar].name}]`);
          }
          if (st.unlockMultiverse) {
            Object.keys(window.DDM_DATA.UNIVERSES).forEach(u => {
              if (!Profile.unlockedUniverses.includes(u)) Profile.unlockedUniverses.push(u);
            });
            notices.push('🌌 MỞ KHÓA ĐA VŨ TRỤ (Naruto · Dragon Ball · One Piece · Pokémon · Liên Minh · Nintendo · Yaiba · Conan)!');
          }
          if (isFirstClear && UIState.campaignStage < window.DDM_DATA.CAMPAIGN_STAGES.length) {
            UIState.campaignStage = Math.min(window.DDM_DATA.CAMPAIGN_STAGES.length, Profile.clearedStage + 1);
            UIState.campaignArcTab = getChapterForStage(UIState.campaignStage).id;
          }
          saveProfile('🏆 Đã lưu tiến độ!');
          rewardNotice = `🎁 ${notices.join(' · ')}`;
        }
      } else {
        const diffGold = engine.aiDifficulty === 'hard' ? 120 : (engine.aiDifficulty === 'normal' ? 80 : 50);
        Profile.gold += diffGold;
        saveProfile(`🪙 +${diffGold} Vàng!`);
        rewardNotice = `🎁 Thưởng: +${diffGold} 🪙 Vàng`;
      }
    } else if (!wonThisGame && (engine.mode === 'ai' || engine.mode === 'campaign')) {
      Profile.gold += 25;
      saveProfile('🪙 +25 Vàng!');
      rewardNotice = '🎁 Khích lệ: +25 🪙 Vàng';
    }

    if (seriesFinished ? wonSeries : wonThisGame) {
      window.SFX.victory();
      el('gameover-icon').textContent = '🏆';
    } else {
      window.SFX.defeat();
      el('gameover-icon').textContent = '💀';
    }

    clearTutorialHighlights();
    if (el('tutorial-coach-bar')) el('tutorial-coach-bar').classList.add('hidden');

    el('gameover-title').textContent = (engine.mode === 'tutorial' && wonThisGame)
      ? '🎉 CHÚC MỪNG HOÀN THÀNH HƯỚNG DẪN!'
      : (wonThisGame ? `🏆 ${winnerPlayer.name.toUpperCase()} CHIẾN THẮNG!` : '💀 THẤT BẠI!');
    el('gameover-subtitle').textContent = (engine.mode === 'tutorial' && wonThisGame)
      ? 'Bạn đã nắm vững toàn bộ cách chơi Dungeon Dice Monsters! Sẵn sàng bước vào trận đấu thật chưa?'
      : `${winnerPlayer.name} chiến thắng sau ${engine.turnNumber} lượt (${elapsedStr})!`;
    if (engine.mode === 'tutorial' && wonThisGame) {
      el('gameover-icon').textContent = '🎉';
      el('btn-rematch').textContent = '🏠 Về Trang Chủ Chọn Chúa Tể & Chế Độ Chơi';
      if (el('btn-gameover-home')) el('btn-gameover-home').classList.add('hidden');
    } else {
      el('btn-rematch').textContent = (engine.mode === 'campaign' && wonThisGame) ? `🏰 Tiếp Ải ${UIState.campaignStage}` : '🔄 Đấu Lại';
      if (el('btn-gameover-home')) el('btn-gameover-home').classList.remove('hidden');
    }

    const scoreBox = el('series-scoreboard');
    if (rewardNotice) {
      scoreBox.classList.remove('hidden');
      const extraHint = (engine.mode === 'tutorial' && wonThisGame)
        ? `<div style="color:#7dd3fc; font-size:0.78rem; margin-top:4px">💡 Quay về Trang Chủ để chọn <strong>Chúa Tể Đa Vũ Trụ</strong> &amp; <strong>Chế Độ Chơi</strong> yêu thích (Cốt Truyện, Tự Do, 2P, Online)!</div>`
        : '';
      scoreBox.innerHTML = `<div style="color:#ffd166; font-size:0.84rem; font-weight:700">${rewardNotice}</div>${extraHint}`;
    } else {
      scoreBox.classList.add('hidden');
      scoreBox.innerHTML = '';
    }

    el('gameover-avatar').innerHTML = charObj.svg;
    el('gameover-quote').textContent = (engine.mode === 'tutorial' && wonThisGame)
      ? '“Xuất sắc lắm, Đấu Sĩ mới! Hãy bước vào Đấu Trường Thật và chinh phục danh hiệu Vua Trò Chơi!”'
      : `“${charObj.quote}”`;
    el('gameover-modal').classList.remove('hidden');
  }

  // ==================== MASTER RENDERERS ====================
  const TUT_ALWAYS_ALLOWED_IDS = new Set([
    'btn-bgm-toggle',
    'btn-sound-toggle',
    'btn-exit-home',
    'btn-desk-bgm',
    'btn-desk-sfx',
    'btn-desk-home',
    'btn-exit-tutorial'
  ]);

  let currentTutorialHighlightEls = [];
  let currentTutorialExtraCutouts = [];

  function clearTutorialHighlights() {
    currentTutorialHighlightEls = [];
    currentTutorialExtraCutouts = [];
    document.querySelectorAll('.tut-highlight').forEach(node => node.classList.remove('tut-highlight'));
    document.querySelectorAll('button[data-tut-disabled="1"]').forEach(btn => {
      const prevDisabled = btn.dataset.tutPrevDisabled === '1';
      btn.disabled = prevDisabled;
      delete btn.dataset.tutDisabled;
      delete btn.dataset.tutPrevDisabled;
    });
    document.body.classList.remove('tut-spotlight-lock');
    const maskEl = el('tutorial-spotlight-mask');
    const holesEl = el('tut-cutout-holes');
    if (maskEl) maskEl.classList.add('hidden');
    if (holesEl) holesEl.innerHTML = '';
  }

  function updateTutorialSpotlightCutouts() {
    const maskEl = el('tutorial-spotlight-mask');
    const holesEl = el('tut-cutout-holes');
    if (!maskEl || !holesEl) return;
    if (engine.mode !== 'tutorial' || engine.phase === 'GAMEOVER' || (currentTutorialHighlightEls.length === 0 && currentTutorialExtraCutouts.length === 0)) {
      maskEl.classList.add('hidden');
      holesEl.innerHTML = '';
      return;
    }

    const targets = [...currentTutorialHighlightEls, ...currentTutorialExtraCutouts];
    const coachBar = el('tutorial-coach-bar');
    if (coachBar && !coachBar.classList.contains('hidden')) targets.push(coachBar);
    TUT_ALWAYS_ALLOWED_IDS.forEach(id => {
      const node = el(id);
      if (node) targets.push(node);
    });

    const rects = [];
    targets.forEach(node => {
      if (!node || node.classList.contains('hidden')) return;
      const r = node.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const pad = node === coachBar ? 4 : 6;
      const x = Math.max(0, r.left - pad);
      const y = Math.max(0, r.top - pad);
      const w = r.width + pad * 2;
      const h = r.height + pad * 2;
      rects.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="10" ry="10" fill="#000000" />`);
    });

    if (rects.length === 0) {
      maskEl.classList.add('hidden');
      holesEl.innerHTML = '';
      return;
    }
    holesEl.innerHTML = rects.join('');
    maskEl.classList.remove('hidden');
  }

  function applyTutorialSpotlightAndLock(highlightEls, opts = {}) {
    const visibleHighlights = (highlightEls || []).filter(node => {
      if (!node || node.classList.contains('hidden')) return false;
      const r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const extraCutouts = (opts.extraCutouts || []).filter(Boolean);
    const extraAllowed = (opts.extraAllowed || []).filter(Boolean);
    const allowBoard = !!opts.allowBoard;

    currentTutorialHighlightEls = visibleHighlights;
    currentTutorialExtraCutouts = extraCutouts;
    visibleHighlights.forEach(node => node.classList.add('tut-highlight'));

    // Disable all buttons in game-screen and dice-modal EXCEPT highlighted/allowed ones and Music/SFX/Exit controls
    const allowedContainers = [...visibleHighlights, ...extraAllowed];
    const isAllowedBtn = (btn) => {
      if (btn.id && TUT_ALWAYS_ALLOWED_IDS.has(btn.id)) return true;
      return allowedContainers.some(h => h === btn || h.contains(btn));
    };

    const scopes = [el('game-screen'), el('dice-modal')].filter(Boolean);
    scopes.forEach(scope => {
      scope.querySelectorAll('button').forEach(btn => {
        if (isAllowedBtn(btn)) return;
        btn.dataset.tutPrevDisabled = btn.disabled ? '1' : '0';
        btn.dataset.tutDisabled = '1';
        btn.disabled = true;
      });
    });

    if (visibleHighlights.length > 0 || extraCutouts.length > 0) {
      document.body.classList.toggle('tut-spotlight-lock', !allowBoard);
      updateTutorialSpotlightCutouts();
      requestAnimationFrame(() => updateTutorialSpotlightCutouts());
    } else {
      document.body.classList.remove('tut-spotlight-lock');
      const maskEl = el('tutorial-spotlight-mask');
      if (maskEl) maskEl.classList.add('hidden');
    }
  }

  window.addEventListener('resize', () => {
    if (engine.mode === 'tutorial' && currentTutorialHighlightEls.length > 0) {
      updateTutorialSpotlightCutouts();
    }
  });

  function getBestTutorialMoveTarget(unit, goalX, goalY) {
    if (!unit) return null;
    const reachable = engine.getReachableCells(unit.id);
    if (!reachable || reachable.size === 0) return null;
    let best = null;
    let bestDist = Infinity;
    reachable.forEach((_, key) => {
      const [cx, cy] = String(key).split(',').map(Number);
      const d = Math.abs(cx - goalX) + Math.abs(cy - goalY);
      if (d < bestDist) {
        bestDist = d;
        best = { x: cx, y: cy };
      }
    });
    return best;
  }

  function computeTutorialState() {
    const p1Units = engine.units.filter(u => u.owner === 1 && !u.isItem);
    const p2Units = engine.units.filter(u => u.owner === 2 && !u.isItem);
    const p2 = engine.players[2];
    const diceModalOpen = el('dice-modal') && !el('dice-modal').classList.contains('hidden');
    const summonChoicesOpen = el('summon-choices') && !el('summon-choices').classList.contains('hidden');
    const diceContinueOpen = el('btn-dice-continue') && !el('btn-dice-continue').classList.contains('hidden');

    let step = 1;
    let title = 'Đổ 3 Xúc Xắc';
    let body = 'Bấm nút <strong>[🎲 ĐỔ 3 XÚC XẮC]</strong> đang phát sáng để gieo 3 viên xúc xắc cùng cấp ⭐!';
    let highlightEls = [];
    let spotlightOpts = {};
    let targetCell = null;

    if (UIState.aiBusy || engine.currentPlayer !== 1) {
      step = UIState.tutorialEnemySummoned ? 6 : 4;
      title = 'Lượt Đối Thủ (Huấn Luyện)';
      body = UIState.tutorialEnemySummoned
        ? 'Đối thủ đang kết thúc nhanh lượt huấn luyện để trả lượt lại cho bạn...'
        : 'Hãy quan sát: Đối thủ đang đổ xúc xắc và triệu hồi quái thú đầu tiên từ bàn cờ trống!';
    } else if (diceModalOpen && !summonChoicesOpen && !diceContinueOpen) {
      step = engine.turnNumber === 1 ? 1 : (p2Units.length > 0 ? 5 : 7);
      title = 'Đang Lăn 3 Viên Xúc Xắc 3D...';
      body = 'Hãy quan sát 3 mặt xúc xắc đang xoay để thu hoạch Ấn Ký hoặc Triệu Hồi!';
    } else if (diceModalOpen && !summonChoicesOpen && diceContinueOpen) {
      step = p2Units.length > 0 ? 5 : 7;
      title = 'Thu Hoạch Ấn Ký · Vào Pha Hành Động';
      body = 'Bạn vừa thu hoạch thêm Ấn Ký! Bấm nút <strong>[Vào Pha Hành Động ⚔️]</strong> đang phát sáng để tiếp tục!';
      highlightEls = [el('btn-dice-continue')];
      spotlightOpts = { extraCutouts: [el('dice-modal').querySelector('.dice-modal-box')] };
    } else if (diceModalOpen && summonChoicesOpen) {
      step = 2;
      title = 'Chọn Quái Thú Triệu Hồi';
      body = 'Bạn vừa ra <strong>2 mặt ⭐ cùng cấp</strong>! Bấm chọn <strong>1 quái thú</strong> bên dưới để mở đường hầm!';
      highlightEls = [el('summon-choices')];
      spotlightOpts = { extraCutouts: [el('dice-modal').querySelector('.dice-modal-box')] };
    } else if (engine.phase === 'ROLL' && p1Units.length === 0) {
      step = 1;
      title = 'Đổ 3 Xúc Xắc (Bàn Cờ Trống)';
      body = 'Trận đấu vừa bắt đầu, chưa ai có quân nào! Bấm <strong>[🎲 ĐỔ 3 XÚC XẮC]</strong> để gieo 3 viên ⭐ đầu tiên!';
      highlightEls = [el('btn-roll-dice')];
    } else if (engine.phase === 'SUMMON' && p1Units.length === 0) {
      step = 3;
      title = 'Đặt Đường Hầm & Triệu Hồi Quân Đầu Tiên';
      if (!UIState.previewAnchor || !engine.canPlaceDungeon(
        engine.currentPlayer,
        UIState.previewAnchor.x,
        UIState.previewAnchor.y,
        UIState.netIndex,
        UIState.netRotation,
        UIState.netFlipped
      ).valid) {
        UIState.previewAnchor = findDefaultValidSpot(engine.currentPlayer);
      }
      targetCell = null;
      body = 'Hình đường hầm 6 ô đầu tiên đã đặt sẵn và <strong>phát sáng ngay trước Chúa Tể</strong>! Hãy bấm nút <strong>[✅ Đặt]</strong> để triệu hồi quân ra sân!';
      if (el('btn-net-confirm')) el('btn-net-confirm').disabled = false;
      highlightEls = [el('btn-net-confirm')];
      spotlightOpts = {
        allowBoard: false,
        extraCutouts: [el('dungeon-board')]
      };
    } else if (engine.phase === 'ACTION' && !UIState.tutorialEnemySummoned) {
      step = 4;
      title = 'Kết Thúc Lượt 1 (⏭️)';
      body = 'Bạn đã triệu hồi quân đầu tiên thành công! Bấm <strong>[⏭️ Hết Lượt]</strong> để đối thủ triệu hồi quân và nối thông đường hầm!';
      highlightEls = [el('btn-end-turn')];
    } else if (engine.phase === 'ROLL' && UIState.tutorialEnemySummoned && p2Units.length > 0) {
      step = 5;
      title = 'Lượt 2 · Đổ Xúc Xắc Thu Ấn Ký';
      body = 'Đối thủ đã gọi quân và đường hầm đã nối thông! Bấm <strong>[🎲 ĐỔ 3 XÚC XẮC]</strong> để bước vào Pha Hành Động!';
      highlightEls = [el('btn-roll-dice')];
    } else if (engine.phase === 'ACTION' && p2Units.length > 0) {
      const u1 = p1Units[0];
      const enemy = p2Units[0];
      const isAdj = u1 && (Math.abs(u1.x - enemy.x) + Math.abs(u1.y - enemy.y) === 1);
      if (u1 && !isAdj) {
        step = 5;
        title = 'Di Chuyển Áp Sát Quái Địch (👟)';
        if (engine.players[1].crests.MOVE < 10) engine.players[1].crests.MOVE = 10;
        if (UIState.selectedUnitId !== u1.id) {
          body = 'Chạm vào <strong>quái thú của bạn đang phát sáng</strong> trên bàn cờ để chọn di chuyển!';
          targetCell = { x: u1.x, y: u1.y };
        } else {
          const mvSpot = getBestTutorialMoveTarget(u1, enemy.x, enemy.y);
          if (mvSpot) {
            body = 'Chạm vào <strong>ô phát sáng</strong> ngay sát quái thú địch để áp sát!';
            targetCell = mvSpot;
          } else {
            body = 'Bấm <strong>[⏭️ Hết Lượt]</strong> để nạp thêm Ấn Bước Chân!';
            highlightEls = [el('btn-end-turn')];
          }
        }
      } else if (u1 && !u1.attackedThisTurn) {
        step = 6;
        title = 'Đánh Thường Tiêu Diệt Quái Địch (⚔️)';
        if (UIState.selectedUnitId !== u1.id) {
          body = 'Chạm vào <strong>quái thú của bạn đang phát sáng</strong>!';
          targetCell = { x: u1.x, y: u1.y };
        } else if (UIState.actionSubMode !== 'ATTACK') {
          body = 'Bấm nút <strong>[⚔️ Đánh Thường]</strong> đang phát sáng để mở tầm đánh!';
          highlightEls = [el('btn-act-normal-atk')];
        } else {
          body = 'Chạm thẳng vào <strong>quái thú địch đang phát sáng ĐỎ</strong> để tiêu diệt nó!';
          targetCell = { x: enemy.x, y: enemy.y };
        }
      } else {
        step = 6;
        title = 'Kết Thúc Lượt (⏭️)';
        body = 'Mỗi quái thú đánh thường 1 lần/lượt. Bấm <strong>[⏭️ Hết Lượt]</strong> để sang lượt kết liễu Chúa Tể địch!';
        highlightEls = [el('btn-end-turn')];
      }
    } else if (engine.phase === 'ROLL' && UIState.tutorialEnemySummoned && p2Units.length === 0) {
      step = 7;
      title = 'Lượt Cuối · Đổ Xúc Xắc Kết Liễu (🏆)';
      body = 'Bấm <strong>[🎲 ĐỔ 3 XÚC XẮC]</strong> để bước vào Pha Hành Động và hạ gục Chúa Tể địch!';
      highlightEls = [el('btn-roll-dice')];
    } else if (engine.phase === 'ACTION' && UIState.tutorialEnemySummoned && p2Units.length === 0) {
      const u1 = p1Units[0];
      if (!u1 || u1.attackedThisTurn) {
        step = 6;
        title = 'Kết Thúc Lượt (⏭️)';
        body = 'Quái địch đã bị hạ! Vì quái bạn đã đánh trong lượt này, bấm <strong>[⏭️ Hết Lượt]</strong> để sang lượt kết liễu Chúa Tể địch!';
        highlightEls = [el('btn-end-turn')];
      } else {
        step = 7;
        const isAdjLord = Math.abs(u1.x - p2.lordX) + Math.abs(u1.y - p2.lordY) === 1;
        if (UIState.selectedUnitId !== u1.id) {
          title = 'Chọn Quái Thú Tiến Công Chúa Tể (👑)';
          body = 'Chạm vào <strong>quái thú của bạn đang phát sáng</strong> trên bàn cờ!';
          targetCell = { x: u1.x, y: u1.y };
        } else if (!isAdjLord) {
          if (engine.players[1].crests.MOVE < 10) engine.players[1].crests.MOVE = 10;
          const mvSpot = getBestTutorialMoveTarget(u1, p2.lordX, p2.lordY);
          title = 'Tiến Sát Chúa Tể Địch (👑)';
          if (mvSpot) {
            body = 'Chạm vào <strong>ô phát sáng</strong> sát Chúa Tể địch (❤️1) ở đỉnh bàn cờ!';
            targetCell = mvSpot;
          } else {
            body = 'Bấm <strong>[⏭️ Hết Lượt]</strong> để tiếp tục tiến công!';
            highlightEls = [el('btn-end-turn')];
          }
        } else if (UIState.actionSubMode !== 'ATTACK') {
          title = 'Tung Đòn Quyết Định! (🏆)';
          body = 'Bấm nút <strong>[⚔️ Đánh Thường]</strong> đang phát sáng để chuẩn bị chém Chúa Tể địch!';
          highlightEls = [el('btn-act-normal-atk')];
        } else {
          title = 'Hạ Chúa Tể & Chiến Thắng! (🏆)';
          body = 'Chạm thẳng vào <strong>Chúa Tể địch (👑) đang phát sáng</strong> ở đỉnh bàn cờ để GIÀNH CHIẾN THẮNG!';
          targetCell = { x: p2.lordX, y: p2.lordY };
        }
      }
    }

    return { step, title, body, highlightEls, spotlightOpts, targetCell };
  }

  function renderTutorialCoach() {
    const bar = el('tutorial-coach-bar');
    if (!bar) return;
    clearTutorialHighlights();
    UIState.tutorialTargetCell = null;
    if (engine.mode !== 'tutorial' || engine.phase === 'GAMEOVER') {
      bar.classList.add('hidden');
      return;
    }

    const coinModalOpen = el('coin-flip-modal') && !el('coin-flip-modal').classList.contains('hidden');
    if (coinModalOpen) {
      bar.classList.add('hidden');
      return;
    }

    bar.classList.remove('hidden');
    const st = computeTutorialState();
    UIState.tutorialTargetCell = st.targetCell;

    el('tut-step-pill').textContent = `🎓 Bước ${st.step}/7`;
    el('tut-step-title').textContent = st.title;
    el('tut-progress-fill').style.width = `${Math.round((st.step / 7) * 100)}%`;
    el('tut-coach-body').innerHTML = st.body;
    applyTutorialSpotlightAndLock(st.highlightEls, st.spotlightOpts);
  }

  function renderAll() {
    clearTutorialHighlights();
    if (engine.mode === 'tutorial' && engine.phase !== 'GAMEOVER') {
      UIState.tutorialTargetCell = computeTutorialState().targetCell;
    } else {
      UIState.tutorialTargetCell = null;
    }
    renderHUDs();
    renderPhaseBanner();
    renderDimensionToolbar();
    renderMobileInspectStrip();
    renderUnitActionToolbar();
    renderInspector();
    renderBattleLog();
    renderBoard();
    renderTutorialCoach();
  }

  function formatHearts(n) {
    const safe = Math.max(0, Number(n) || 0);
    return `${'❤️'.repeat(safe)}${'🖤'.repeat(Math.max(0, 3 - safe))} (${safe}/3)`;
  }

  function renderCrestChips(crestsObj) {
    const order = ['MOVE', 'ATK', 'DEF', 'MAGIC', 'TRAP'];
    const cap = window.DDM_DATA.MAX_CREST_CAP || 10;
    return order.map(k => {
      const val = crestsObj[k] || 0;
      const isMax = val >= cap;
      return `
        <div class="crest-chip" title="Ấn ${window.DDM_DATA.CRESTS[k].name} (Tối đa ${cap})">
          ${window.DDM_DATA.getCrestSVG(k, 1, 1)}
          <span class="crest-val" ${isMax ? 'style="color:#fde047"' : ''}>${val}</span>
          <span class="crest-lbl">${window.DDM_DATA.CRESTS[k].short}</span>
        </div>
      `;
    }).join('');
  }

  function renderHUDs() {
    const p1 = engine.players[1];
    const p2 = engine.players[2];
    if (!p1 || !p2) return;

    let bottomPlayer = p1;
    let topPlayer = p2;
    if (engine.mode === 'pvp') {
      bottomPlayer = engine.players[engine.currentPlayer];
      topPlayer = engine.players[engine.currentPlayer === 1 ? 2 : 1];
    } else if (engine.mode === 'online') {
      bottomPlayer = engine.players[online.myPlayerId];
      topPlayer = engine.players[online.myPlayerId === 1 ? 2 : 1];
    }

    const topChar = window.DDM_DATA.CHARACTERS[topPlayer.charId];
    const botChar = window.DDM_DATA.CHARACTERS[bottomPlayer.charId];

    // Live Turn Ownership Visuals (BUG #2 FIX)
    const isBottomActive = engine.currentPlayer === bottomPlayer.id && engine.phase !== 'GAMEOVER';
    const isTopActive = engine.currentPlayer === topPlayer.id && engine.phase !== 'GAMEOVER';

    el('top-p2-turn-badge').classList.toggle('hidden', !isTopActive);
    el('desk-p2-turn-badge').classList.toggle('hidden', !isTopActive);
    el('desk-p2-card').classList.toggle('active-turn-glow', isTopActive);
    el('active-player-card').classList.toggle('active-turn-glow', isBottomActive);

    const botTurnBadge = el('hud-p1-turn-badge');
    if (isBottomActive) {
      botTurnBadge.className = 'turn-live-badge my-turn-pill';
      botTurnBadge.textContent = engine.mode === 'pvp' ? `🟢 LƯỢT P${bottomPlayer.id}` : '🟢 LƯỢT BẠN';
    } else {
      botTurnBadge.className = 'turn-live-badge waiting-turn-pill';
      botTurnBadge.textContent = '⏳ CHỜ LƯỢT';
    }

    el('top-p2-avatar').innerHTML = topChar.svg;
    el('top-p2-name').textContent = topPlayer.name;
    el('top-p2-hearts').textContent = formatHearts(topPlayer.hearts);
    el('top-p2-crests').innerHTML = ['MOVE', 'ATK', 'DEF', 'MAGIC', 'TRAP'].map(k =>
      `<span class="mini-crest-item">${window.DDM_DATA.getCrestSVG(k, 1, 1)}${topPlayer.crests[k]}</span>`
    ).join('');

    const diffLabels = { easy: 'TẬP SỰ', normal: 'CAO THỦ', hard: 'VUA' };
    el('desk-p2-avatar').innerHTML = topChar.svg;
    el('desk-p2-badge').textContent = (engine.mode === 'ai' || engine.mode === 'campaign')
      ? `${engine.mode === 'campaign' ? `ẢI ${UIState.campaignStage} · ` : ''}${diffLabels[engine.aiDifficulty] || 'VUA'}`
      : (engine.mode === 'online' ? 'ONLINE' : `P${topPlayer.id}`);
    el('desk-p2-name').textContent = topPlayer.name;
    el('desk-p2-hearts').textContent = formatHearts(topPlayer.hearts);
    el('desk-p2-crests').innerHTML = renderCrestChips(topPlayer.crests);

    el('hud-p1-avatar').innerHTML = botChar.svg;
    el('hud-p1-name').textContent = engine.mode === 'pvp' ? `P${bottomPlayer.id}: ${bottomPlayer.name}` : bottomPlayer.name;
    el('hud-p1-hearts').textContent = formatHearts(bottomPlayer.hearts);
    el('hud-p1-crests').innerHTML = renderCrestChips(bottomPlayer.crests);

    const msWrap = el('master-skill-wrap');
    const msBtn = el('btn-lord-master-skill');
    const msInfo = engine.getMasterSkillInfo(bottomPlayer.id);
    if (!msInfo.enabledInRules) {
      if (msWrap) msWrap.classList.add('hidden');
      msBtn.classList.add('hidden');
    } else if (msInfo.skill) {
      if (msWrap) msWrap.classList.remove('hidden');
      msBtn.classList.remove('hidden');
      if (msInfo.used) {
        msBtn.disabled = true;
        msBtn.classList.remove('master-skill-ready-pulse');
        msBtn.textContent = `👑 ${msInfo.skill.name} (Đã dùng)`;
      } else if (msInfo.canCast && isLocalHumanTurn()) {
        msBtn.disabled = false;
        msBtn.classList.add('master-skill-ready-pulse');
        msBtn.textContent = `👑 KÍCH HOẠT: ${msInfo.skill.name}!`;
      } else {
        msBtn.disabled = true;
        msBtn.classList.remove('master-skill-ready-pulse');
        msBtn.textContent = `👑 ${msInfo.skill.name} (${bottomPlayer.hearts > 2 ? '≤2 ❤️' : 'Chờ Hành Động'})`;
      }
    }

    const onlinePill = el('hud-online-pill');
    if (engine.mode === 'online') {
      onlinePill.classList.remove('hidden');
      onlinePill.textContent = `🌐 ${online.roomCode} (P${online.myPlayerId})`;
    } else {
      onlinePill.classList.add('hidden');
    }

    // Selected 3 Dice Hand (With Pre-Summon Skill Peek Icons & Zero Overflow!)
    const unusedCount = engine.getAvailablePool(bottomPlayer.id).length;
    el('pool-remain-label').textContent = `(Còn ${unusedCount})`;
    const slotsEl = el('selected-dice-slots');
    slotsEl.innerHTML = bottomPlayer.selectedDiceUids.map(uid => {
      const d = bottomPlayer.pool.find(item => item.uid === uid);
      if (!d) return '';
      const m = window.DDM_DATA.MONSTER_DB[d.monsterId];
      return `
        <div class="hand-die-card" title="Chạm đổi xúc xắc · Chạm biểu tượng ✨/⚡ để xem Skill">
          ${buildSkillPeekBadge(m)}
          <span class="lv-tag">${starsOf(m.level)}</span>
          <div class="mini-art">${m.svg}</div>
          <span class="mini-name">${m.name}</span>
        </div>
      `;
    }).join('');
    bindSkillPeekButtons(slotsEl);
    slotsEl.querySelectorAll('.hand-die-card').forEach(c => {
      c.addEventListener('click', () => {
        if (isLocalHumanTurn() && engine.phase === 'ROLL') openPoolModal();
      });
    });

    const canAct = isLocalHumanTurn();
    const canRollNow = canAct && engine.phase === 'ROLL';
    el('btn-roll-dice').disabled = !canRollNow;
    el('btn-roll-dice').classList.toggle('roll-ready-pulse', canRollNow);
    el('btn-pick-dice').disabled = !canRollNow;
    el('btn-mobile-pick-dice').disabled = !canRollNow;
    el('btn-end-turn').disabled = !(canAct && engine.phase === 'ACTION');
  }

  function renderPhaseBanner() {
    const p = engine.players[engine.currentPlayer];
    if (!p) return;

    const myTurn = isLocalHumanTurn();
    const banner = el('phase-banner');
    banner.classList.toggle('my-turn-banner', myTurn);
    banner.classList.toggle('enemy-turn-banner', !myTurn);

    el('turn-indicator').textContent = `L${engine.turnNumber} · ${myTurn ? '🟢' : '🔴'} ${p.name}`;

    let msg = '';
    if (UIState.waitingRemote) {
      msg = '⏳ Chờ đối thủ chọn Khiên / Bẫy...';
    } else if (UIState.aiBusy) {
      msg = `🤖 Lượt ${p.name} đang suy nghĩ...`;
    } else if (engine.mode === 'online' && engine.currentPlayer !== online.myPlayerId) {
      msg = `🔴 Đang là lượt của ${p.name} — Chờ đối thủ đi!`;
    } else if (engine.phase === 'ROLL') {
      msg = 'Pha 1: Chọn 3 xúc xắc và bấm [🎲 ĐỔ 3 XÚC XẮC]!';
    } else if (engine.phase === 'SUMMON') {
      msg = isFirstSummonForPlayer(engine.currentPlayer)
        ? 'Pha 2: Lần đầu đặt quân — hãy chạm ô sáng cạnh Chúa Tể 👑 (hoặc bấm 🤖 AI)!'
        : 'Pha 2: Bấm [🤖 AI] hoặc chạm bàn cờ đặt 6 ô đường hầm!';
    } else if (engine.phase === 'ACTION') {
      if (UIState.actionSubMode === 'ATTACK') {
        msg = '⚔️ CHẾ ĐỘ ĐÁNH THƯỜNG: Chạm vào ô ĐỎ để tấn công mục tiêu!';
      } else if (UIState.actionSubMode === 'MAGIC' && UIState.selectedUnitId) {
        const mInfo = engine.getMagicInfo(UIState.selectedUnitId);
        msg = mInfo.canCast ? '✨ CHẾ ĐỘ SKILL: Chạm ô sáng rực để tung kỹ năng!' : `📐 Tầm Skill (${mInfo.missingReasons.join(', ') || 'Chưa có mục tiêu'})`;
      } else if (UIState.selectedUnitId) {
        msg = 'Chạm ô XANH để đi · Bấm [⚔️ Đánh Thường] hoặc [✨ Skill] bên dưới!';
      } else {
        msg = 'Pha 3: Chạm quái thú của bạn để Di chuyển / Đánh Thường / Tung Skill.';
      }
    }
    el('phase-instruction').textContent = msg;
  }

  function buildNetMiniPreviewHTML(netIndex, rotation, flipped) {
    const cells = engine.getTransformedNetCells(netIndex, rotation, flipped);
    const set = new Set(cells.map(([cx, cy]) => `${cx},${cy}`));
    const squares = [];
    for (let gy = -2; gy <= 2; gy++) {
      for (let gx = -2; gx <= 2; gx++) {
        const isAnchor = gx === 0 && gy === 0;
        const isFilled = set.has(`${gx},${gy}`);
        squares.push(`<span class="net-mini-cell ${isAnchor ? 'anchor' : (isFilled ? 'filled' : '')}"></span>`);
      }
    }
    return `<div class="net-mini-grid">${squares.join('')}</div>`;
  }

  function renderDimensionToolbar() {
    const bar = el('dimension-toolbar');
    const eyeFab = el('btn-dim-reopen-eye');
    if (engine.phase !== 'SUMMON' || !UIState.placingDieUid || !isLocalHumanTurn()) {
      bar.classList.add('hidden');
      if (eyeFab) eyeFab.classList.add('hidden');
      return;
    }

    bar.classList.remove('hidden');
    bar.classList.toggle('dim-collapsed', !!UIState.dimToolbarCollapsed);
    if (eyeFab) {
      const showEye = !!UIState.dimToolbarCollapsed && window.innerWidth < 960;
      eyeFab.classList.toggle('hidden', !showEye);
    }
    const collapseBtn = el('btn-dim-collapse');
    if (collapseBtn) collapseBtn.textContent = UIState.dimToolbarCollapsed ? '🧩 Hiện' : '👁️ Ẩn';
    const p = engine.players[engine.currentPlayer];
    const dieObj = p.pool.find(d => d.uid === UIState.placingDieUid);
    const m = dieObj ? window.DDM_DATA.MONSTER_DB[dieObj.monsterId] : null;
    const net = window.DDM_DATA.CUBE_NETS[UIState.netIndex];

    el('dim-monster-name').textContent = m ? `🧩 ${starsOf(m.level)} ${m.name} (${net.name})` : 'Triệu hồi';
    const dimSkillBtn = el('btn-dim-skill-peek');
    if (m && (m.magic || m.trap)) {
      dimSkillBtn.classList.remove('hidden');
      dimSkillBtn.onclick = () => { window.SFX.click(); openSkillPreviewModal(m.id); };
    } else {
      dimSkillBtn.classList.add('hidden');
    }

    const firstSummonHint = isFirstSummonForPlayer(engine.currentPlayer)
      ? '💡 Lần đầu đặt quân: Bắt đầu nối ngay cạnh ô Chúa Tể 👑 (ô nhấp nháy vàng) hoặc bấm 🤖 AI!'
      : 'Vuốt chọn mẫu hình · Bấm 🤖 AI để tìm vị trí tối ưu';
    el('dim-ai-hint-msg').textContent = UIState.aiNetHintText || firstSummonHint;

    const topAINetIdx = UIState.aiNetSuggestions.length > 0 ? UIState.aiNetSuggestions[0].netIdx : -1;
    const picker = el('net-shape-picker');
    picker.innerHTML = window.DDM_DATA.CUBE_NETS.map((nObj, idx) => `
      <button type="button" class="net-preview-btn ${idx === UIState.netIndex ? 'active' : ''} ${idx === topAINetIdx ? 'ai-recommended' : ''}" data-net="${idx}" title="${nObj.name}">
        ${idx === topAINetIdx ? '<span class="net-ai-tag">AI</span>' : ''}
        ${buildNetMiniPreviewHTML(idx, UIState.netRotation, UIState.netFlipped)}
        <span class="net-preview-lbl">${idx + 1}. ${nObj.name}</span>
      </button>
    `).join('');

    picker.querySelectorAll('.net-preview-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.netIndex = Number(btn.dataset.net);
        renderDimensionToolbar();
        renderBoard();
      });
    });

    let canConfirm = false;
    if (UIState.previewAnchor) {
      canConfirm = engine.canPlaceDungeon(engine.currentPlayer, UIState.previewAnchor.x, UIState.previewAnchor.y, UIState.netIndex, UIState.netRotation, UIState.netFlipped).valid;
    }
    el('btn-net-confirm').disabled = !canConfirm;
  }

  function renderMobileInspectStrip() {
    const strip = el('mobile-unit-strip');
    if (window.innerWidth >= 960 || !UIState.inspectedEntity || (engine.phase === 'ACTION' && UIState.selectedUnitId && isLocalHumanTurn())) {
      strip.classList.add('hidden');
      return;
    }
    if (UIState.inspectedEntity.type === 'LORD') {
      const p = engine.players[UIState.inspectedEntity.playerId];
      if (!p) { strip.classList.add('hidden'); return; }
      strip.classList.remove('hidden');
      strip.innerHTML = `<span>👑 <strong>${p.name}</strong> · ${formatHearts(p.hearts)}</span><button type="button" class="btn btn-xs btn-outline" id="btn-strip-detail">🔍 Xem</button>`;
      el('btn-strip-detail').onclick = () => openMobileInspectModal(UIState.inspectedEntity);
      return;
    }
    const u = engine.getUnitById(UIState.inspectedEntity.data.id) || UIState.inspectedEntity.data;
    if (!u) { strip.classList.add('hidden'); return; }
    const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
    strip.classList.remove('hidden');
    strip.innerHTML = `<span>${u.owner === 1 ? '🔵' : '🔴'} <strong>${starsOf(m.level)} ${m.name}</strong> · ❤️${u.hp}/${u.maxHp} ⚔️${engine.getUnitAtk(u)} 🛡️${u.def}</span><button type="button" class="btn btn-xs btn-outline" id="btn-strip-detail">🔍 Chi Tiết</button>`;
    el('btn-strip-detail').onclick = () => openMobileInspectModal({ type: 'UNIT', data: u });
  }

  /**
   * Unit Action Toolbar: Explicit Choice between Normal Attack (⚔️ Đánh Thường) & Skill (✨ Kỹ Năng)!
   */
  function renderUnitActionToolbar() {
    const bar = el('unit-action-bar');
    const mobDock = el('mobile-action-dock');
    const playerCard = el('active-player-card');
    const isMob = window.innerWidth < 960;

    const clearActionBars = () => {
      bar.classList.add('hidden');
      if (mobDock) mobDock.classList.add('hidden');
      if (playerCard) playerCard.classList.remove('mobile-unit-swap');
    };

    if (engine.phase !== 'ACTION' || !UIState.selectedUnitId || !isLocalHumanTurn()) {
      clearActionBars();
      return;
    }
    if (isMob && UIState.mobileActionMenuClosed) {
      clearActionBars();
      return;
    }

    const u = engine.getUnitById(UIState.selectedUnitId);
    if (!u || u.owner !== engine.currentPlayer) {
      clearActionBars();
      return;
    }

    const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
    const atkInfo = engine.getNormalAttackInfo(u.id);
    const mInfo = engine.getMagicInfo(u.id);
    const ownerCrests = engine.players[u.owner].crests;
    const effectiveCosts = engine.getEffectiveSkillCosts(m.magic ? m.magic.costs : null);

    const buttons = [];

    // 1. Explicit Normal Attack Button!
    if (!u.isItem && engine.getUnitAtk(u) > 0) {
      const isAtkActive = UIState.actionSubMode === 'ATTACK';
      buttons.push(`
        <button type="button" class="btn btn-sm btn-attack ${isAtkActive ? 'active-mode' : ''}" id="btn-act-normal-atk" ${atkInfo.canAttack ? '' : 'disabled'} title="${atkInfo.canAttack ? 'Chọn mục tiêu kề cạnh để Đánh Thường' : atkInfo.missingReasons.join(' · ')}">
          ⚔️ ${isAtkActive ? 'Hủy Đánh' : 'Đánh Thường (1⚔️)'}
        </button>
      `);
    }

    // 2. Explicit Skill Button + Range Preview Toggle!
    if (m.magic) {
      const costIconsHTML = window.DDM_DATA.formatSkillCostsHTML(effectiveCosts, ownerCrests);
      const isSkillView = UIState.actionSubMode === 'MAGIC';
      const cdLabel = (engine.ruleTier !== 'easy' && u.cooldownLeft > 0) ? ` [⏳${u.cooldownLeft}]` : '';

      buttons.push(`
        <button type="button" class="btn btn-sm ${mInfo.canCast ? 'btn-gold' : 'btn-cyber'}" id="btn-act-magic" ${mInfo.canCast ? '' : 'disabled'}>
          <span>✨ ${m.magic.name}${cdLabel}</span>
          <span class="cost-crest-group">${costIconsHTML}</span>
        </button>
      `);
      buttons.push(`
        <button type="button" class="btn btn-sm ${isSkillView ? 'btn-cyber' : 'btn-outline'}" id="btn-act-range" title="Xem vùng tầm chiêu">
          📐 ${isSkillView ? 'Ẩn Tầm' : 'Tầm'}
        </button>
      `);
    }

    buttons.push(`<button type="button" class="btn btn-sm btn-outline" id="btn-act-cancel">✖</button>`);

    let subHint = 'Chạm ô xanh để di chuyển · Chọn [⚔️ Đánh Thường] hoặc [✨ Skill]';
    if (UIState.actionSubMode === 'ATTACK') {
      subHint = '🎯 Đang chọn ĐÁNH THƯỜNG — Chạm ô ĐỎ để tấn công!';
    } else if (UIState.actionSubMode === 'MAGIC') {
      subHint = mInfo.canCast ? '🎯 Đang chọn SKILL — Chạm ô sáng rực để tung chiêu!' : `📐 Tầm Skill (${mInfo.missingReasons.join(', ') || 'Chưa có mục tiêu'})`;
    } else if (u.stunned) {
      subHint = '⛓️ Bị Trói Chân (không thể di chuyển)';
    }

    const targetContainer = (isMob && mobDock) ? mobDock : bar;
    targetContainer.innerHTML = `
      <div class="toolbar-info">
        <span>${starsOf(m.level)} ${m.name} (⚔️${engine.getUnitAtk(u)} · 🛡️${u.def})</span>
        ${isMob ? '' : `<small>${subHint}</small>`}
      </div>
      <div class="toolbar-buttons">${buttons.join('')}</div>
    `;

    if (isMob && mobDock) {
      bar.classList.add('hidden');
      mobDock.classList.remove('hidden');
      if (playerCard) playerCard.classList.add('mobile-unit-swap');
    } else {
      bar.classList.remove('hidden');
      if (mobDock) mobDock.classList.add('hidden');
      if (playerCard) playerCard.classList.remove('mobile-unit-swap');
    }

    const atkBtn = targetContainer.querySelector('#btn-act-normal-atk');
    if (atkBtn) {
      atkBtn.onclick = () => {
        if (!atkInfo.canAttack) return;
        window.SFX.click();
        UIState.actionSubMode = UIState.actionSubMode === 'ATTACK' ? 'MOVE' : 'ATTACK';
        if (isMob && UIState.actionSubMode === 'ATTACK') {
          UIState.mobileActionMenuClosed = true;
        }
        renderAll();
      };
    }

    const rangeBtn = targetContainer.querySelector('#btn-act-range');
    if (rangeBtn) {
      rangeBtn.onclick = () => {
        window.SFX.click();
        UIState.actionSubMode = UIState.actionSubMode === 'MAGIC' ? 'MOVE' : 'MAGIC';
        if (isMob && UIState.actionSubMode === 'MAGIC') {
          UIState.mobileActionMenuClosed = true;
        }
        renderAll();
      };
    }

    const magicBtn = targetContainer.querySelector('#btn-act-magic');
    if (magicBtn) {
      magicBtn.onclick = async () => {
        if (!mInfo.canCast) return;
        window.SFX.click();
        if (mInfo.selfCast) {
          UIState.mobileActionMenuClosed = true;
          await executeMagicAction(u.id, u.x, u.y);
        } else {
          UIState.actionSubMode = UIState.actionSubMode === 'MAGIC' ? 'MOVE' : 'MAGIC';
          if (isMob && UIState.actionSubMode === 'MAGIC') {
            UIState.mobileActionMenuClosed = true;
          }
          renderAll();
        }
      };
    }

    const cancelBtn = targetContainer.querySelector('#btn-act-cancel');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        window.SFX.click();
        UIState.selectedUnitId = null;
        UIState.actionSubMode = 'MOVE';
        renderAll();
      };
    }
  }

  function buildInspectorMarkup(entity) {
    if (!entity) return `<div class="inspector-empty">Chạm quái thú hoặc Chúa Tể trên bàn cờ để xem thông tin chi tiết &amp; kỹ năng.</div>`;

    if (entity.type === 'LORD') {
      const p = engine.players[entity.playerId];
      const c = window.DDM_DATA.CHARACTERS[p.charId];
      const ms = c.masterSkill;
      return `
        <div class="inspect-wrap">
          <div class="inspect-top">
            <div class="inspect-art">${c.svg}</div>
            <div><strong>${p.name}</strong><div style="font-size:0.72rem; color:#94a3b8">${c.title}</div><div>${formatHearts(p.hearts)}</div></div>
          </div>
          ${ms ? `<div class="skill-box trap-box"><strong>👑 ${ms.name}:</strong> ${ms.desc}</div>` : ''}
        </div>
      `;
    }

    const u = engine.getUnitById(entity.data.id) || entity.data;
    const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
    const ownerCrests = engine.players[u.owner] ? engine.players[u.owner].crests : null;
    const facesHtml = m.faces.map(f => `<div class="face-mini">${window.DDM_DATA.getCrestSVG(f.type, f.mult, m.level)}</div>`).join('');
    const effectiveCosts = m.magic ? engine.getEffectiveSkillCosts(m.magic.costs) : null;
    const costIconsHTML = m.magic ? window.DDM_DATA.formatSkillCostsHTML(effectiveCosts, ownerCrests) : '';
    const trapIconsHTML = m.trap ? window.DDM_DATA.formatSkillCostsHTML({ TRAP: m.trap.cost }, ownerCrests) : '';

    return `
      <div class="inspect-wrap">
        <div class="inspect-top">
          <div class="inspect-art">${m.svg}</div>
          <div>
            <strong>${m.name}</strong>
            <div style="font-size:0.72rem; color:#fbbf24">${starsOf(m.level)} · ${m.tribe} ${u.flying ? '· 🪽Bay' : ''}</div>
            <div style="font-size:0.68rem; color:#94a3b8">${u.owner === 1 ? '🔵 P1' : '🔴 P2'} (${engine.players[u.owner].name})</div>
          </div>
        </div>
        <div class="inspect-stats">
          <span class="stat-pill">❤️ ${u.hp}/${u.maxHp}</span>
          <span class="stat-pill">⚔️ ${engine.getUnitAtk(u)}</span>
          <span class="stat-pill">🛡️ ${u.def}</span>
        </div>
        ${m.passiveDesc ? `<div style="font-size:0.72rem; color:#bae6fd">🔹 ${m.passiveDesc}</div>` : ''}
        ${m.magic ? `<div class="skill-box"><div style="margin-bottom:3px"><strong>✨ ${m.magic.name}:</strong> <span class="cost-crest-group">${costIconsHTML}</span></div>${m.magic.desc}</div>` : ''}
        ${m.trap ? `<div class="skill-box trap-box"><div style="margin-bottom:3px"><strong>⚡ ${m.trap.name}:</strong> <span class="cost-crest-group">${trapIconsHTML}</span></div>${m.trap.desc}</div>` : ''}
        <div class="faces-preview">${facesHtml}</div>
      </div>
    `;
  }

  function renderInspector() {
    el('unit-inspector').innerHTML = buildInspectorMarkup(UIState.inspectedEntity);
  }

  function renderBattleLog() {
    el('battle-log').innerHTML = engine.logs.slice(0, 20).map(item =>
      `<div class="log-entry ${item.type}">[L${item.turn}] ${item.text}</div>`
    ).join('');
  }

  function renderBoard() {
    const board = el('dungeon-board');
    board.style.gridTemplateColumns = `repeat(${engine.cols}, var(--cell-size))`;
    board.style.gridTemplateRows = `repeat(${engine.rows}, var(--cell-size))`;

    const firstSummonHints = new Set();
    if (engine.phase === 'SUMMON' && UIState.placingDieUid && !UIState.previewAnchor && isLocalHumanTurn() && isFirstSummonForPlayer(engine.currentPlayer)) {
      const cp = engine.players[engine.currentPlayer];
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => {
        const nx = cp.lordX + dx;
        const ny = cp.lordY + dy;
        if (nx >= 0 && nx < engine.cols && ny >= 0 && ny < engine.rows) {
          firstSummonHints.add(`${nx},${ny}`);
        }
      });
    }

    const previewMap = new Map();
    if (engine.phase === 'SUMMON' && UIState.placingDieUid && UIState.previewAnchor && isLocalHumanTurn()) {
      const { x: ax, y: ay } = UIState.previewAnchor;
      const chk = engine.canPlaceDungeon(engine.currentPlayer, ax, ay, UIState.netIndex, UIState.netRotation, UIState.netFlipped);
      chk.coords.forEach(([cx, cy]) => {
        previewMap.set(`${cx},${cy}`, { valid: chk.valid, isCenter: cx === ax && cy === ay });
      });
    }

    let moveHighlights = new Map();
    let atkHighlights = new Set();
    let skillRangeZone = new Set();
    let isTeleportZone = false;
    let skillValidTargets = new Set();

    if (engine.phase === 'ACTION' && UIState.selectedUnitId && isLocalHumanTurn()) {
      const selUnit = engine.getUnitById(UIState.selectedUnitId);
      if (selUnit && selUnit.owner === engine.currentPlayer) {
        if (UIState.actionSubMode === 'MAGIC') {
          const mInfo = engine.getMagicInfo(selUnit.id);
          if (mInfo.hasSkill) {
            isTeleportZone = (mInfo.skill.fxStyle === 'TELEPORT');
            mInfo.rangeCells.forEach(([rx, ry]) => skillRangeZone.add(`${rx},${ry}`));
            if (mInfo.canCast) mInfo.targets.forEach(t => skillValidTargets.add(`${t.x},${t.y}`));
          }
        } else if (UIState.actionSubMode === 'ATTACK') {
          // Red normal attack targets ONLY shown when ATTACK mode is explicitly chosen!
          engine.getAttackTargets(selUnit.id).forEach(t => atkHighlights.add(`${t.x},${t.y}`));
        } else {
          // Default MOVE mode: only blue movement tiles!
          moveHighlights = engine.getReachableCells(selUnit.id);
        }
      }
    }

    const cellsHtml = [];
    for (let y = 0; y < engine.rows; y++) {
      for (let x = 0; x < engine.cols; x++) {
        const key = `${x},${y}`;
        const gCell = engine.grid[y][x];
        const classes = ['cell'];

        if (gCell.tileOwner === 1) classes.push('tile-p1');
        if (gCell.tileOwner === 2) classes.push('tile-p2');
        let cellStyle = '';
        if (UIState.unfoldedCellsAnim.has(key)) {
          classes.push('tile-unfold-anim');
          const dMs = UIState.unfoldedCellsAnim.get(key) || 0;
          cellStyle = ` style="animation-delay:${dMs}ms"`;
        }
        const dyingInfo = UIState.dyingUnitsAnim.get(key);
        if (dyingInfo) classes.push('status-burn-burst');

        if (previewMap.has(key)) {
          const pv = previewMap.get(key);
          classes.push(pv.valid ? 'preview-valid' : 'preview-invalid');
          if (pv.isCenter) classes.push('preview-center');
          if (engine.mode === 'tutorial' && pv.valid) classes.push('tut-place-glow');
        } else if (firstSummonHints.has(key)) {
          classes.push('first-summon-hint');
        }

        if (skillRangeZone.has(key)) {
          classes.push('hl-skill-range');
          if (isTeleportZone) classes.push('teleport-zone');
        }
        if (skillValidTargets.has(key)) classes.push(isTeleportZone ? 'hl-teleport' : 'hl-magic');
        if (moveHighlights.has(key)) classes.push('hl-move');
        if (atkHighlights.has(key)) classes.push('hl-attack');
        if (engine.mode === 'tutorial' && UIState.tutorialTargetCell && typeof UIState.tutorialTargetCell === 'object'
          && UIState.tutorialTargetCell.x === x && UIState.tutorialTargetCell.y === y) {
          classes.push('tut-target-cell');
        }

        const unit = engine.getUnitAt(x, y);
        const relic = engine.getRelicAt(x, y);
        const isCurrentTurnSkillReady = !!(unit && engine.phase === 'ACTION' && isLocalHumanTurn() && unit.owner === engine.currentPlayer && engine.getMagicInfo(unit.id).canCast);

        if (isCurrentTurnSkillReady) classes.push('unit-skill-ready');
        if (unit && unit.id === UIState.selectedUnitId) classes.push('selected-unit');

        let inner = '';
        if (gCell.isLord !== 0) {
          const lp = engine.players[gCell.isLord];
          const lc = window.DDM_DATA.CHARACTERS[lp.charId];
          inner = `<div class="board-entity ${gCell.isLord === 1 ? 'p1-unit' : 'p2-unit'}"><div class="unit-owner-ring"></div><span class="lord-tile-crown">👑</span>${lc.svg}<span class="lord-hearts-badge ${lp.hearts <= 1 ? 'low' : ''}">❤️${lp.hearts}</span></div>`;
        } else if (unit) {
          const m = window.DDM_DATA.MONSTER_DB[unit.monsterId];
          const hpPct = Math.max(0, Math.round((unit.hp / unit.maxHp) * 100));
          const statusIcons = `${unit.burnDmg > 0 ? '🔥' : ''}${unit.stunned ? '⛓️' : ''}`;
          inner = `
            <div class="board-entity ${unit.owner === 1 ? 'p1-unit' : 'p2-unit'} ${isCurrentTurnSkillReady ? 'skill-ready-entity' : ''} ${m.level >= 4 ? 'boss-unit-aura' : ''}">
              <div class="unit-owner-ring"></div>
              <span class="unit-lv-badge">${starsOf(m.level)}</span>
              <span class="unit-faction-pip">${unit.owner === 1 ? 'P1' : 'P2'}</span>
              ${m.svg}
              ${statusIcons ? `<span class="unit-status-badges">${statusIcons}</span>` : ''}
              ${unit.flying ? '<span class="unit-fly-badge">🪽</span>' : ''}
              <div class="unit-hp-bar"><div class="unit-hp-fill ${hpPct <= 40 ? 'low' : ''}" style="width:${hpPct}%"></div></div>
            </div>
          `;
        } else if (dyingInfo && dyingInfo.unit) {
          const dm = window.DDM_DATA.MONSTER_DB[dyingInfo.unit.monsterId];
          inner = `
            <div class="board-entity ${dyingInfo.unit.owner === 1 ? 'p1-unit' : 'p2-unit'} dying-status-anim ${dyingInfo.isPoison ? 'poison-ko' : ''}">
              <div class="unit-owner-ring"></div>
              ${dm ? dm.svg : ''}
            </div>
          `;
        } else if (relic) {
          inner = `<div class="relic-entity" title="${relic.name}: ${relic.desc}">💎</div>`;
        }

        cellsHtml.push(`<div class="${classes.join(' ')}" data-x="${x}" data-y="${y}"${cellStyle}>${inner}</div>`);
      }
    }

    board.innerHTML = cellsHtml.join('');

    board.querySelectorAll('.cell').forEach(cellEl => {
      const cx = Number(cellEl.dataset.x);
      const cy = Number(cellEl.dataset.y);

      cellEl.addEventListener('mouseenter', () => {
        if (window.innerWidth >= 960 && engine.phase === 'SUMMON' && UIState.placingDieUid && isLocalHumanTurn()) {
          if (!UIState.previewAnchor || UIState.previewAnchor.x !== cx || UIState.previewAnchor.y !== cy) {
            UIState.previewAnchor = { x: cx, y: cy };
            renderDimensionToolbar();
            renderBoard();
          }
        }
      });

      cellEl.addEventListener('click', () => handleCellTap(cx, cy));
    });
  }

  document.addEventListener('DOMContentLoaded', initSetupScreen);
})();
