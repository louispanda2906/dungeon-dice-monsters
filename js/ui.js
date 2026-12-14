/**
 * Dungeon Dice Monsters v2.0 - Master UI Controller
 * Features:
 * - Story Universe Tabs (Yu-Gi-Oh! & Naruto Shippuden)
 * - 2-Monster Battle & Skill Action Cut-in Overlay
 * - Full Castable Skill Range Zone Visualization + Multi-Crest Requirement Display
 * - Dynamic Duel BGM + Elemental Skill SFX
 * - Free Real-Time Online P2P Multiplayer (Room Code & Invite Link)
 */

(function () {
  const engine = new window.DDMEngine();
  const ai = new window.DDM_AI(engine);
  const online = window.DDMOnline;

  const SAVE_STORAGE_KEY = 'ddm_v31_player_save';

  function createDefaultProfile() {
    const ownedDice = {};
    window.DDM_DATA.STARTER_BASIC_DECK.forEach(mid => {
      ownedDice[mid] = (ownedDice[mid] || 0) + 1;
    });
    return {
      version: 31,
      gold: 200,
      clearedStage: 0,
      unlockedUniverses: ['yugioh'],
      unlockedChars: ['yugi'],
      ownedDice,
      savedDeck: [...window.DDM_DATA.STARTER_BASIC_DECK],
      adminUnlocked: false
    };
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return createDefaultProfile();
      const parsed = JSON.parse(raw);
      const base = createDefaultProfile();
      return {
        ...base,
        ...parsed,
        unlockedUniverses: Array.isArray(parsed.unlockedUniverses) && parsed.unlockedUniverses.length
          ? parsed.unlockedUniverses
          : ['yugioh'],
        unlockedChars: Array.isArray(parsed.unlockedChars) && parsed.unlockedChars.length
          ? parsed.unlockedChars
          : ['yugi'],
        ownedDice: parsed.ownedDice && typeof parsed.ownedDice === 'object'
          ? parsed.ownedDice
          : base.ownedDice,
        savedDeck: Array.isArray(parsed.savedDeck) && parsed.savedDeck.length === 12
          ? parsed.savedDeck
          : base.savedDeck
      };
    } catch (_) {
      return createDefaultProfile();
    }
  }

  let Profile = loadProfile();

  function saveProfile(flashLabel = '') {
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(Profile));
    } catch (_) {}
    const pill = document.getElementById('save-status-pill');
    if (pill) {
      pill.textContent = flashLabel || '💾 Đã lưu Save!';
      setTimeout(() => {
        if (document.getElementById('save-status-pill')) {
          document.getElementById('save-status-pill').textContent = '💾 Tự động lưu';
        }
      }, 2200);
    }
    syncProfileHeaderUI();
  }

  function syncProfileHeaderUI() {
    const goldEl = document.getElementById('profile-gold-val');
    if (goldEl) goldEl.textContent = Profile.gold.toLocaleString();
    const gachaGold = document.getElementById('gacha-gold-val');
    if (gachaGold) gachaGold.textContent = Profile.gold.toLocaleString();
  }

  const UIState = {
    p1Universe: 'yugioh',
    p2Universe: 'yugioh',
    deckFilterUni: 'all',

    p1Char: 'yugi',
    p2Char: 'joey',
    mode: 'campaign',     // 'campaign' | 'ai' | 'pvp' | 'online'
    campaignStage: Math.min(window.DDM_DATA.CAMPAIGN_STAGES.length, (Profile.clearedStage || 0) + 1),
    aiDifficulty: 'hard',
    boardType: 'compact',
    bestOf: 1,            // 1 (BO1) | 3 (BO3)
    series: {
      bestOf: 1,
      gameIndex: 1,
      p1Wins: 0,
      p2Wins: 0,
      history: []         // [{ game: 1, winnerId: 1, winnerName, turns }]
    },
    onlineTab: 'host',    // 'host' | 'join'
    customDeck: [...Profile.savedDeck],
    tempDeck: [],
    tempPoolSelection: [],

    zoomedIn: false,
    aiBusy: false,
    waitingRemote: false,
    turnSecondsLeft: 60,
    turnTimerHandle: null,

    // Summon / Dimension placement state
    placingDieUid: null,
    netIndex: 0,
    netRotation: 0,
    netFlipped: false,
    previewAnchor: null,
    unfoldedCellsAnim: new Set(),
    pendingSkipOrigin: null, // 'DICE_MODAL' | 'DIM_TOOLBAR'

    // Unit selection & Skill Range / Target mode ('DEFAULT' | 'MAGIC')
    selectedUnitId: null,
    inspectedEntity: null,
    actionSubMode: 'DEFAULT',

    // Cut-in skip resolver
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

  // Helper: who is allowed to control the board on THIS device right now?
  function isLocalHumanTurn() {
    if (UIState.aiBusy || UIState.waitingRemote || engine.phase === 'GAMEOVER') return false;
    if (engine.mode === 'ai' || engine.mode === 'campaign') return engine.currentPlayer === 1;
    if (engine.mode === 'online') return engine.currentPlayer === online.myPlayerId;
    return true; // local 2P PvP
  }

  function updateRuleTierHint() {
    const hints = {
      easy: '🌱 Tập Sự: Luật tối giản dễ làm quen! Kỹ năng quái thú chỉ tốn 1 loại Ấn cơ bản, không hồi chiêu, không hiệu ứng phức tạp.',
      normal: '⚔️ Cao Thủ: Mở khóa tổ hợp đa Ấn Ký, Hồi chiêu, hiệu ứng Bỏng/Trói Chân và 3 Thánh Tích Pha Lê 💎 giữa sân!',
      hard: '👑 Vua Trò Chơi: Toàn bộ luật đầy đủ nhất (tụ khí đứng yên, Vòng Khắc Tộc +10⚔️, Thánh Tích 💎 & Thức Tỉnh Chúa Tể 👑)!'
    };
    const hintEl = el('rule-tier-hint');
    if (hintEl) hintEl.textContent = hints[UIState.aiDifficulty] || hints.hard;
  }

  function syncModePanels() {
    el('campaign-tower-group').classList.toggle('hidden', UIState.mode !== 'campaign');
    el('ai-diff-group').classList.toggle('hidden', UIState.mode !== 'ai');
    el('opponent-picker-wrap').classList.toggle('hidden', UIState.mode === 'online' || UIState.mode === 'campaign');
    if (UIState.mode === 'online') {
      el('btn-start-game').textContent = '🌐 MỞ PHÒNG ĐẤU ONLINE!';
    } else if (UIState.mode === 'campaign') {
      const st = window.DDM_DATA.CAMPAIGN_STAGES.find(s => s.stage === UIState.campaignStage);
      el('btn-start-game').textContent = st ? `🏰 KHIÊU CHIẾN ẢI ${st.stage}: ${window.DDM_DATA.CHARACTERS[st.opponentId].name.toUpperCase()}!` : '🏰 KHIÊU CHIẾN CỐT TRUYỆN!';
    } else {
      el('btn-start-game').textContent = '⚔️ KHAI MỞ ĐẤU TRƯỜNG!';
    }
  }

  // ==================== INITIALIZATION ====================
  function initSetupScreen() {
    syncProfileHeaderUI();
    renderUniverseTabs();
    renderCharacterSelectors();
    renderCampaignStages();
    populateRulesCrestList();
    setupOnlineHandlers();
    setupGachaAndAdminHandlers();
    updateRuleTierHint();
    syncModePanels();
    el('p1-deck-label').textContent = `Túi Xúc Xắc: ${UIState.customDeck.length}/12 viên (Đã lưu)`;

    // Mode buttons
    document.querySelectorAll('#mode-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.mode = btn.dataset.mode;
        document.querySelectorAll('#mode-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
        syncModePanels();
      });
    });

    // AI Difficulty & Rule Tier buttons (3 balanced tiers: Tập Sự, Cao Thủ, Vua Trò Chơi)
    document.querySelectorAll('#diff-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.aiDifficulty = btn.dataset.diff;
        document.querySelectorAll('#diff-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
        updateRuleTierHint();
      });
    });

    // Series BO1 / BO3 selector on Home Setup
    document.querySelectorAll('#series-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.bestOf = Number(btn.dataset.bo) === 3 ? 3 : 1;
        document.querySelectorAll('#series-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
        // Sync Online BO selector too
        document.querySelectorAll('#online-bo-select .seg-btn').forEach(b => {
          b.classList.toggle('active', Number(b.dataset.bo) === UIState.bestOf);
        });
      });
    });

    // Board size buttons
    document.querySelectorAll('#board-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.boardType = btn.dataset.board;
        document.querySelectorAll('#board-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    // Deck Builder modal
    el('btn-open-deck').addEventListener('click', () => {
      window.SFX.click();
      openDeckBuilder();
    });
    el('btn-close-deck').addEventListener('click', () => el('deck-modal').classList.add('hidden'));
    el('btn-reset-deck').addEventListener('click', () => {
      window.SFX.click();
      const charDef = window.DDM_DATA.CHARACTERS[UIState.p1Char].defaultDeck;
      // Only include owned dice unless Admin/full collection owns them
      const availableDefault = [];
      const tempCounts = {};
      charDef.forEach(mid => {
        const owned = Profile.ownedDice[mid] || 0;
        const used = tempCounts[mid] || 0;
        if (used < owned) {
          availableDefault.push(mid);
          tempCounts[mid] = used + 1;
        }
      });
      UIState.tempDeck = availableDefault.length === 12
        ? availableDefault
        : [...window.DDM_DATA.STARTER_BASIC_DECK];
      renderDeckBuilder();
    });
    el('btn-save-deck').addEventListener('click', () => {
      if (UIState.tempDeck.length !== 12) return;
      window.SFX.click();
      UIState.customDeck = [...UIState.tempDeck];
      Profile.savedDeck = [...UIState.customDeck];
      saveProfile('💾 Đã lưu Túi 12 Viên!');
      el('p1-deck-label').textContent = `Túi Xúc Xắc: 12/12 viên (Đã lưu)`;
      el('deck-modal').classList.add('hidden');
    });

    // Rules & Inspect modals
    const openRules = () => {
      window.SFX.click();
      el('rules-modal').classList.remove('hidden');
    };
    el('btn-open-rules-home').addEventListener('click', openRules);
    el('btn-open-rules').addEventListener('click', openRules);
    el('btn-desk-rules').addEventListener('click', openRules);
    el('btn-close-rules').addEventListener('click', () => el('rules-modal').classList.add('hidden'));
    el('btn-close-inspect').addEventListener('click', () => el('inspect-modal').classList.add('hidden'));

    // Cut-in tap to skip
    el('battle-cutin').addEventListener('click', () => {
      if (UIState.cutinSkipFn) {
        const fn = UIState.cutinSkipFn;
        UIState.cutinSkipFn = null;
        fn();
      }
    });

    // Start Game / Open Online Lobby
    el('btn-start-game').addEventListener('click', () => {
      window.SFX.init();
      if (UIState.mode === 'online') {
        window.SFX.click();
        el('online-modal').classList.remove('hidden');
      } else {
        window.SFX.dimensionUnfold();
        startLocalMatch();
      }
    });

    // BGM & SFX Toggles (Mobile + Desktop)
    const syncAudioButtons = () => {
      el('btn-bgm-toggle').textContent = window.SFX.bgmMuted ? '🔕' : '🎵';
      el('btn-desk-bgm').textContent = window.SFX.bgmMuted ? '🔕 Nhạc: TẮT' : '🎵 Nhạc: BẬT';
      el('btn-sound-toggle').textContent = window.SFX.muted ? '🔇' : '🔊';
      el('btn-desk-sfx').textContent = window.SFX.muted ? '🔇 SFX: TẮT' : '🔊 SFX: BẬT';
    };

    const handleBGMToggle = () => {
      window.SFX.toggleBGM();
      syncAudioButtons();
    };
    const handleSFXToggle = () => {
      window.SFX.toggleMute();
      syncAudioButtons();
    };

    el('btn-bgm-toggle').addEventListener('click', handleBGMToggle);
    el('btn-desk-bgm').addEventListener('click', handleBGMToggle);
    el('btn-sound-toggle').addEventListener('click', handleSFXToggle);
    el('btn-desk-sfx').addEventListener('click', handleSFXToggle);

    el('btn-zoom-toggle').addEventListener('click', () => {
      window.SFX.click();
      UIState.zoomedIn = !UIState.zoomedIn;
      el('btn-zoom-toggle').textContent = UIState.zoomedIn ? '🔎' : '🗺️';
      updateBoardCellSize();
    });

    const exitHomeHandler = () => {
      window.SFX.click();
      returnToHome();
    };
    el('btn-exit-home').addEventListener('click', exitHomeHandler);
    el('btn-desk-home').addEventListener('click', exitHomeHandler);

    // Gameover / Next Match in BO3 Series buttons
    el('btn-rematch').addEventListener('click', () => {
      const targetWins = Math.ceil(UIState.series.bestOf / 2);
      const seriesFinished = UIState.series.p1Wins >= targetWins || UIState.series.p2Wins >= targetWins;

      el('gameover-modal').classList.add('hidden');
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
    el('btn-auto-pick-3').addEventListener('click', () => {
      window.SFX.click();
      engine.autoSelectThreeDice(engine.currentPlayer);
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

    // Roll & End Turn
    el('btn-roll-dice').addEventListener('click', () => {
      if (!isLocalHumanTurn() || engine.phase !== 'ROLL') return;
      executeHumanRoll();
    });

    el('btn-end-turn').addEventListener('click', () => {
      if (!isLocalHumanTurn() || engine.phase !== 'ACTION') return;
      window.SFX.click();
      finishHumanTurn();
    });

    // Master Skill Button (Lord Awakening Ability)
    el('btn-lord-master-skill').addEventListener('click', async () => {
      if (!isLocalHumanTurn() || engine.phase !== 'ACTION') return;
      const info = engine.getMasterSkillInfo(engine.currentPlayer);
      if (!info.canCast) return;
      await executeMasterSkillAction(engine.currentPlayer);
    });

    // Skip Summon Warning Confirmation Modal
    el('btn-cancel-skip').addEventListener('click', () => {
      window.SFX.click();
      el('confirm-skip-modal').classList.add('hidden');
      if (UIState.pendingSkipOrigin === 'DICE_MODAL') {
        el('dice-modal').classList.remove('hidden');
      }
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

    // Dimension Toolbar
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
    el('btn-net-skip').addEventListener('click', () => {
      requestSkipSummonConfirmation('DIM_TOOLBAR');
    });

    // Keyboard shortcuts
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
        } else if (e.key === 'Tab') {
          e.preventDefault();
          UIState.netIndex = (UIState.netIndex + 1) % window.DDM_DATA.CUBE_NETS.length;
          window.SFX.click();
          renderDimensionToolbar();
          renderBoard();
        }
      } else if (e.key === 'Escape') {
        UIState.selectedUnitId = null;
        UIState.actionSubMode = 'DEFAULT';
        renderAll();
      }
    });

    window.addEventListener('resize', () => {
      if (el('game-screen').classList.contains('active')) {
        updateBoardCellSize();
      }
    });

    // Auto-detect ?room=XXXXXX invite URL -> Open Join Tab automatically!
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      UIState.mode = 'online';
      document.querySelectorAll('#mode-select .seg-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.mode === 'online');
      });
      syncModePanels();
      switchOnlineTab('join');
      el('input-join-code').value = roomParam.toUpperCase();
      el('online-modal').classList.remove('hidden');
    }
  }

  function resetSeriesState(bestOf = 1) {
    UIState.series = {
      bestOf: bestOf === 3 ? 3 : 1,
      gameIndex: 1,
      p1Wins: 0,
      p2Wins: 0,
      history: []
    };
  }

  function requestSkipSummonConfirmation(origin) {
    window.SFX.click();
    UIState.pendingSkipOrigin = origin;
    el('confirm-skip-modal').classList.remove('hidden');
  }

  // ==================== CAMPAIGN TOWER, GACHA SHOP, ADMIN CODE & UNIVERSE LOCKS ====================
  function isUniverseUnlocked(uniId) {
    return Profile.adminUnlocked || Profile.unlockedUniverses.includes(uniId);
  }

  function isCharUnlocked(charId) {
    return Profile.adminUnlocked || Profile.unlockedChars.includes(charId);
  }

  function renderCampaignStages() {
    const listEl = el('campaign-stage-list');
    if (!listEl) return;
    const maxUnlockedStage = Profile.adminUnlocked
      ? window.DDM_DATA.CAMPAIGN_STAGES.length
      : Math.min(window.DDM_DATA.CAMPAIGN_STAGES.length, (Profile.clearedStage || 0) + 1);

    if (UIState.campaignStage > maxUnlockedStage) {
      UIState.campaignStage = maxUnlockedStage;
    }

    const diffBadge = { easy: '🌱 Tập Sự', normal: '⚔️ Cao Thủ', hard: '👑 Vua Trò Chơi' };

    listEl.innerHTML = window.DDM_DATA.CAMPAIGN_STAGES.map(st => {
      const opp = window.DDM_DATA.CHARACTERS[st.opponentId];
      const locked = st.stage > maxUnlockedStage;
      const cleared = st.stage <= (Profile.clearedStage || 0);
      const selected = st.stage === UIState.campaignStage;
      return `
        <div class="stage-item ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}" data-stage="${st.stage}">
          <div class="stage-left">
            <div class="stage-avatar">${opp.svg}</div>
            <div class="stage-meta">
              <strong>${locked ? '🔒 ' : (cleared ? '✅ ' : '🔥 ')}${st.name}</strong>
              <small>${diffBadge[st.diff]} · ${st.desc}</small>
            </div>
          </div>
          <span class="stage-reward">🪙 +${st.rewardGold}</span>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.stage-item:not(.locked)').forEach(item => {
      item.addEventListener('click', () => {
        window.SFX.click();
        UIState.campaignStage = Number(item.dataset.stage);
        renderCampaignStages();
        syncModePanels();
      });
    });
  }

  function setupGachaAndAdminHandlers() {
    // Gacha Shop
    el('btn-open-gacha').addEventListener('click', () => {
      window.SFX.click();
      el('gacha-pull-result').classList.add('hidden');
      renderGachaShop();
      el('gacha-modal').classList.remove('hidden');
    });
    el('btn-close-gacha').addEventListener('click', () => el('gacha-modal').classList.add('hidden'));

    // Admin Code Modal
    el('btn-open-admin').addEventListener('click', () => {
      window.SFX.click();
      el('input-admin-code').value = '';
      el('admin-code-msg').textContent = 'Nhập mã Admin Code để mở khóa toàn bộ 5 Vũ Trụ, 11 Chúa Tể & Kho Xúc Xắc!';
      el('admin-modal').classList.remove('hidden');
    });
    el('btn-close-admin').addEventListener('click', () => el('admin-modal').classList.add('hidden'));

    el('btn-submit-admin').addEventListener('click', () => {
      const code = el('input-admin-code').value.trim().toUpperCase();
      if (!code) return;
      if (window.DDM_DATA.ADMIN_CODES.includes(code)) {
        window.SFX.victory();
        Profile.adminUnlocked = true;
        Profile.gold += 99999;
        Profile.clearedStage = window.DDM_DATA.CAMPAIGN_STAGES.length;
        Profile.unlockedUniverses = Object.keys(window.DDM_DATA.UNIVERSES);
        Profile.unlockedChars = Object.keys(window.DDM_DATA.CHARACTERS);
        Object.keys(window.DDM_DATA.MONSTER_DB).forEach(mid => {
          Profile.ownedDice[mid] = 3;
        });
        saveProfile('👑 Đã mở khóa Toàn Bộ Admin!');
        el('admin-code-msg').innerHTML = '🎉 <strong style="color:#fde047">KÍCH HOẠT THÀNH CÔNG!</strong> Đã mở khóa toàn bộ 5 Vũ Trụ (Yu-Gi-Oh, Naruto, Dragon Ball, One Piece, Bleach), 11 Chúa Tể, x3 mọi Xúc Xắc và +99,999 Vàng!';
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
        el('admin-code-msg').textContent = '❌ Mã code không chính xác! Vui lòng kiểm tra lại.';
      }
    });

    el('btn-reset-save').addEventListener('click', () => {
      if (!confirm('Bạn có chắc chắn muốn xóa toàn bộ Save Game và chơi lại từ đầu (chỉ giữ Yu-Gi-Oh! cơ bản)?')) return;
      Profile = createDefaultProfile();
      UIState.p1Universe = 'yugioh';
      UIState.p1Char = 'yugi';
      UIState.customDeck = [...Profile.savedDeck];
      UIState.campaignStage = 1;
      saveProfile('🔄 Đã đặt lại Save!');
      renderUniverseTabs();
      renderCharacterSelectors();
      renderCampaignStages();
      syncModePanels();
      el('admin-modal').classList.add('hidden');
    });
  }

  function renderGachaShop() {
    syncProfileHeaderUI();
    const totalTypes = Object.keys(window.DDM_DATA.MONSTER_DB).length;
    const ownedTypes = Object.keys(Profile.ownedDice).filter(k => (Profile.ownedDice[k] || 0) > 0 && window.DDM_DATA.MONSTER_DB[k]).length;
    el('gacha-collection-stat').textContent = `Bộ sưu tập đã mở: ${ownedTypes}/${totalTypes} loại xúc xắc`;

    el('gacha-packs-grid').innerHTML = window.DDM_DATA.GACHA_PACKS.map(pack => {
      const canBuy = Profile.gold >= pack.cost;
      return `
        <div class="gacha-pack-card">
          <div>
            <h4>${pack.name}</h4>
            <p style="margin-top:4px">${pack.desc}</p>
          </div>
          <button type="button" class="btn ${canBuy ? 'btn-gold' : 'btn-outline'} btn-pull-pack" data-pid="${pack.id}" ${canBuy ? '' : 'disabled'}>
            🎰 Quay Ngay (🪙 ${pack.cost} Vàng)
          </button>
        </div>
      `;
    }).join('');

    el('gacha-packs-grid').querySelectorAll('.btn-pull-pack').forEach(btn => {
      btn.addEventListener('click', () => {
        executeGachaPull(btn.dataset.pid);
      });
    });
  }

  function rollOneGachaMonster(poolMonsters, minLevel = 1) {
    // Weighted rarity: Lv.1 (40%), Lv.2 (32%), Lv.3 (20%), Lv.4 (8%)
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
    const pool = pack.allUniversesPool
      ? allMons
      : allMons.filter(m => isUniverseUnlocked(m.universe));

    const wonList = [];
    let refundGold = 0;

    for (let i = 0; i < pack.count; i++) {
      const minLv = (pack.guaranteedMinLv && i === pack.count - 1) ? pack.guaranteedMinLv : 1;
      const mon = rollOneGachaMonster(pool.length ? pool : allMons, minLv);
      const curOwned = Profile.ownedDice[mon.id] || 0;
      let isMaxDup = false;
      if (curOwned >= 3) {
        isMaxDup = true;
        refundGold += 35; // Duplicate conversion!
      } else {
        Profile.ownedDice[mon.id] = curOwned + 1;
      }
      wonList.push({ mon, countAfter: Profile.ownedDice[mon.id], isMaxDup });
    }

    if (refundGold > 0) {
      Profile.gold += refundGold;
    }

    saveProfile('🎰 Đã lưu xúc xắc mới!');
    renderGachaShop();

    const resBox = el('gacha-pull-result');
    resBox.classList.remove('hidden');
    resBox.innerHTML = `
      <div style="font-weight:900; color:#fde047">✨ KẾT QUẢ MỞ GÓI XÚC XẮC ✨</div>
      <div class="gacha-cards-row">
        ${wonList.map(w => `
          <div class="gacha-won-card">
            <div class="gw-art">${w.mon.svg}</div>
            <strong style="font-size:0.78rem">${w.mon.name}</strong>
            <small style="color:#fbbf24">⭐ Lv.${w.mon.level} · ${window.DDM_DATA.UNIVERSES[w.mon.universe].name}</small>
            <span class="badge-tag" style="background:rgba(56,189,248,0.2); color:#bae6fd">
              ${w.isMaxDup ? 'Đã đủ 3/3 (+35🪙)' : `Sở hữu: ${w.countAfter}/3`}
            </span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ==================== STORY UNIVERSE TABS & CHARACTER SELECTORS ====================
  function renderUniverseTabs() {
    const unis = Object.values(window.DDM_DATA.UNIVERSES);

    el('p1-universe-tabs').innerHTML = unis.map(u => {
      const unlocked = isUniverseUnlocked(u.id);
      return `
        <button type="button" class="uni-tab ${UIState.p1Universe === u.id ? 'active' : ''} ${unlocked ? '' : 'locked-uni'}" data-uni="${u.id}">
          ${unlocked ? '' : '🔒 '}${u.name}
        </button>
      `;
    }).join('');

    el('p2-universe-tabs').innerHTML = unis.map(u => {
      const unlocked = isUniverseUnlocked(u.id);
      return `
        <button type="button" class="uni-tab ${UIState.p2Universe === u.id ? 'active' : ''} ${unlocked ? '' : 'locked-uni'}" data-uni="${u.id}">
          ${unlocked ? '' : '🔒 '}${u.name}
        </button>
      `;
    }).join('');

    el('p1-universe-tabs').querySelectorAll('.uni-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.uni;
        if (!isUniverseUnlocked(uid)) {
          window.SFX.trapTrigger();
          alert('🔒 Vũ trụ này đang khóa! Hãy vượt qua Ải 5 Cốt Truyện Yugi (đánh bại Yami Marik) để mở khóa Đa Vũ Trụ, hoặc nhập Mã Code Admin!');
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
          alert('🔒 Hoàn thành Cốt Truyện Yugi (Ải 5) để mở khóa đối thủ thuộc Vũ Trụ này!');
          return;
        }
        window.SFX.click();
        UIState.p2Universe = uid;
        const firstChar = Object.values(window.DDM_DATA.CHARACTERS).find(c => c.universe === uid);
        if (firstChar) {
          UIState.p2Char = firstChar.id;
        }
        renderUniverseTabs();
        renderCharacterSelectors();
      });
    });
  }

  function applyCharacterDeckIfOwned(charObj) {
    if (Profile.adminUnlocked) {
      UIState.customDeck = [...charObj.defaultDeck];
      Profile.savedDeck = [...UIState.customDeck];
      saveProfile();
      el('p1-deck-label').textContent = `Túi Xúc Xắc: 12/12 viên (${charObj.name})`;
    }
  }

  function renderCharacterSelectors() {
    const p1Chars = Object.values(window.DDM_DATA.CHARACTERS).filter(c => c.universe === UIState.p1Universe);
    const p2Chars = Object.values(window.DDM_DATA.CHARACTERS).filter(c => c.universe === UIState.p2Universe);

    el('p1-char-list').style.gridTemplateColumns = `repeat(${Math.min(3, Math.max(2, p1Chars.length))}, 1fr)`;
    el('p2-char-list').style.gridTemplateColumns = `repeat(${Math.min(3, Math.max(2, p2Chars.length))}, 1fr)`;

    el('p1-char-list').innerHTML = p1Chars.map(c => {
      const unlocked = isCharUnlocked(c.id);
      return `
        <div class="char-option ${UIState.p1Char === c.id ? 'selected' : ''} ${unlocked ? '' : 'locked-char'}" data-char="${c.id}">
          <div class="char-svg-wrap">${c.svg}</div>
          <strong>${unlocked ? '' : '🔒 '}${c.name}</strong>
          <small>${unlocked ? c.title : 'Vượt Cốt Truyện để mở'}</small>
        </div>
      `;
    }).join('');

    el('p2-char-list').innerHTML = p2Chars.map(c => `
      <div class="char-option ${UIState.p2Char === c.id ? 'selected' : ''}" data-char="${c.id}">
        <div class="char-svg-wrap">${c.svg}</div>
        <strong>${c.name}</strong>
      </div>
    `).join('');

    el('p1-char-list').querySelectorAll('.char-option').forEach(node => {
      node.addEventListener('click', () => {
        const cid = node.dataset.char;
        if (!isCharUnlocked(cid)) {
          window.SFX.trapTrigger();
          alert('🔒 Nhân vật này chưa mở khóa! Hãy chiến thắng nhân vật này trong Chế Độ Cốt Truyện Leo Tháp (hoặc nhập Mã Code Admin) để mở khóa!');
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

  // ==================== DECK BUILDER (RESPECTS OWNED GACHA DICE COLLECTION!) ====================
  function openDeckBuilder() {
    UIState.tempDeck = [...UIState.customDeck];
    UIState.deckFilterUni = 'all';
    renderDeckBuilder();
    el('deck-modal').classList.remove('hidden');
  }

  function renderDeckBuilder() {
    el('deck-count-badge').textContent = `${UIState.tempDeck.length}/12`;
    el('btn-save-deck').disabled = UIState.tempDeck.length !== 12;

    const stripHtml = [];
    for (let i = 0; i < 12; i++) {
      const mId = UIState.tempDeck[i];
      if (mId && window.DDM_DATA.MONSTER_DB[mId]) {
        const m = window.DDM_DATA.MONSTER_DB[mId];
        stripHtml.push(`
          <div class="deck-chip" data-idx="${i}" title="Chạm để gỡ ${m.name}">
            ${m.svg}
            <span>Lv.${m.level}</span>
          </div>
        `);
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

    // Universe Filter Tabs inside Deck Builder
    const filterOpts = [
      { id: 'all', name: '🌟 Đã Sở Hữu' },
      ...Object.values(window.DDM_DATA.UNIVERSES).map(u => ({ id: u.id, name: u.name }))
    ];
    el('deck-filter-tabs').innerHTML = filterOpts.map(f => `
      <button type="button" class="uni-tab ${UIState.deckFilterUni === f.id ? 'active' : ''}" data-f="${f.id}">${f.name}</button>
    `).join('');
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
    });

    el('catalog-grid').innerHTML = monsters.map(m => {
      const ownedMax = Profile.adminUnlocked ? 3 : (Profile.ownedDice[m.id] || 0);
      const countInDeck = UIState.tempDeck.filter(id => id === m.id).length;
      const maxed = ownedMax === 0 || countInDeck >= Math.min(3, ownedMax) || UIState.tempDeck.length >= 12;
      const costStr = m.magic ? ` · ${window.DDM_DATA.formatSkillCostsText(m.magic.costs)}` : '';
      return `
        <div class="pool-item ${maxed ? 'used' : ''}" data-mid="${m.id}">
          <div class="pool-item-top">
            <div class="pool-item-art">${m.svg}</div>
            <div class="pool-item-meta">
              <strong>${ownedMax === 0 ? '🔒 ' : ''}${m.name}</strong>
              <small>⭐ Lv.${m.level} (${countInDeck}/${ownedMax})${costStr}</small>
            </div>
          </div>
          <div class="pool-item-stats">❤️${m.hp} ⚔️${m.atk} 🛡️${m.def}${m.flying ? ' 🪽' : ''} ${ownedMax === 0 ? '· Quay Gacha để mở' : ''}</div>
        </div>
      `;
    }).join('');

    el('catalog-grid').querySelectorAll('.pool-item').forEach(card => {
      card.addEventListener('click', () => {
        const mid = card.dataset.mid;
        const ownedMax = Profile.adminUnlocked ? 3 : (Profile.ownedDice[mid] || 0);
        const count = UIState.tempDeck.filter(id => id === mid).length;
        if (ownedMax <= 0 || count >= Math.min(3, ownedMax) || UIState.tempDeck.length >= 12) return;
        window.SFX.click();
        UIState.tempDeck.push(mid);
        renderDeckBuilder();
      });
    });
  }

  // ==================== ONLINE P2P MULTIPLAYER HANDLERS (SEPARATE TABS, USERNAMES & BO1/BO3) ====================
  function switchOnlineTab(tab) {
    UIState.onlineTab = tab === 'join' ? 'join' : 'host';
    document.querySelectorAll('#online-mode-tabs .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.otab === UIState.onlineTab);
    });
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
        rows.push(`
          <div class="participant-row empty-slot">
            <span>⏳ Vị trí Người chơi #${slot}: Đang chờ người vào phòng...</span>
          </div>
        `);
      }
    }
    rows.push(`<div style="font-size:0.72rem; color:#fde047; text-align:right">Thể thức: <strong>${bestOf === 3 ? '🏆 Đấu BO3 (Chạm 2 thắng)' : '⚡ Đấu 1 Trận (BO1)'}</strong></div>`);
    return rows.join('');
  }

  function setupOnlineHandlers() {
    // Load saved username from localStorage if available
    try {
      const savedName = localStorage.getItem('ddm_online_username') || '';
      if (savedName) {
        el('input-host-username').value = savedName;
        el('input-join-username').value = savedName;
      }
    } catch (_) {}

    document.querySelectorAll('#online-mode-tabs .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        switchOnlineTab(btn.dataset.otab);
      });
    });

    document.querySelectorAll('#online-bo-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        const bo = Number(btn.dataset.bo) === 3 ? 3 : 1;
        UIState.bestOf = bo;
        online.setBestOf(bo);
        document.querySelectorAll('#online-bo-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('#series-select .seg-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.bo) === bo));
      });
    });

    el('btn-close-online').addEventListener('click', () => {
      el('online-modal').classList.add('hidden');
    });

    online.onStatusChange = (msg) => {
      el('online-status-msg').textContent = msg;
    };

    online.onRoomUpdate = (participants, bestOf) => {
      const html = renderParticipantsMarkup(participants, bestOf);
      el('host-participants-list').innerHTML = html;
      el('guest-participants-list').innerHTML = html;
      el('host-player-count').textContent = `${participants.length}/2`;

      const startBtn = el('btn-host-start-match');
      if (participants.length >= 2) {
        startBtn.disabled = false;
        startBtn.textContent = `⚔️ BẮT ĐẦU TRẬN ĐẤU (${bestOf === 3 ? 'BO3' : 'BO1'})!`;
      } else {
        startBtn.disabled = true;
        startBtn.textContent = '⏳ Đang chờ người chơi thứ 2 vào phòng...';
      }
    };

    online.onDisconnect = () => {
      if (el('game-screen').classList.contains('active') && engine.mode === 'online') {
        stopOnlineTurnTimer();
        engine.addLog('⚠️ Đối thủ đã rời phòng hoặc mất kết nối mạng!', 'alert');
        renderBattleLog();
        alert('Đối thủ đã rời phòng hoặc mất kết nối mạng!');
        returnToHome();
      }
    };

    el('btn-host-room').addEventListener('click', async () => {
      window.SFX.init();
      window.SFX.click();
      const uname = el('input-host-username').value.trim() || window.DDM_DATA.CHARACTERS[UIState.p1Char].name;
      try { localStorage.setItem('ddm_online_username', uname); } catch (_) {}

      el('btn-host-room').disabled = true;
      try {
        const code = await online.hostRoom({
          username: uname,
          charId: UIState.p1Char,
          deck: UIState.customDeck,
          bestOf: UIState.bestOf
        });
        el('host-room-panel').classList.remove('hidden');
        el('online-room-code').textContent = code;
        el('btn-host-room').textContent = '🔄 Tạo Mã Phòng Khác';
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
      const copyText = isHttp
        ? `${window.location.origin}${window.location.pathname}?room=${online.roomCode}`
        : online.roomCode;
      try {
        await navigator.clipboard.writeText(copyText);
        el('btn-copy-invite').textContent = `✅ Đã chép (${online.roomCode})!`;
        setTimeout(() => { el('btn-copy-invite').textContent = '📋 Sao Chép Mã / Link'; }, 2200);
      } catch (_) {
        prompt('Sao chép Mã Phòng / Link gửi cho bạn bè:', copyText);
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
        const joined = await online.joinRoom({
          roomCode: code,
          username: uname,
          charId: UIState.p1Char,
          deck: UIState.customDeck
        });
        el('guest-lobby-panel').classList.remove('hidden');
        el('online-status-msg').textContent = `✅ Đã vào phòng [${joined.roomCode}] thành công! Chờ Chủ Phòng bắt đầu...`;
      } catch (err) {
        el('online-status-msg').textContent = '❌ ' + err.message;
      } finally {
        el('btn-join-room').disabled = false;
      }
    });

    online.onMessage = async (msg) => {
      await handleOnlineMessage(msg);
    };
  }

  function startOnlineMatchAsHost(isFreshSeries = false) {
    const hostP = online.participants[0];
    const guestP = online.participants[1];
    if (!hostP || !guestP) return;

    if (isFreshSeries) {
      resetSeriesState(online.bestOf);
    }

    UIState.p2Char = guestP.charId || 'duke';
    const relicSeed = Math.floor(Math.random() * 100);
    const config = {
      mode: 'online',
      boardType: UIState.boardType,
      p1Char: UIState.p1Char,
      p2Char: guestP.charId || 'duke',
      p1Name: hostP.name,
      p2Name: guestP.name,
      p1Deck: UIState.customDeck,
      p2Deck: guestP.deck || null,
      relicSeed
    };
    online.send({
      type: 'START_MATCH',
      config,
      series: { ...UIState.series }
    });
    launchArenaWithConfig(config);
  }

  async function handleOnlineMessage(msg) {
    if (!msg || !msg.type) return;

    switch (msg.type) {
      case 'REQUEST_NEXT_GAME':
        if (online.role === 'host') {
          el('gameover-modal').classList.add('hidden');
          if (msg.resetSeries) {
            resetSeriesState(online.bestOf);
          } else {
            UIState.series.gameIndex += 1;
          }
          startOnlineMatchAsHost(false);
        }
        break;

      case 'START_MATCH':
        el('gameover-modal').classList.add('hidden');
        if (msg.series) {
          UIState.series = msg.series;
        }
        launchArenaWithConfig(msg.config);
        break;

      case 'PICK_DICE':
        engine.players[engine.currentPlayer].selectedDiceUids = msg.selectedDiceUids;
        renderAll();
        break;

      case 'ROLL_DICE': {
        engine.players[engine.currentPlayer].selectedDiceUids = msg.selectedDiceUids;
        const rollData = engine.rollSelectedDice(msg.faceIndices);
        await play3DDiceRollModal(rollData, true);
        renderAll();
        break;
      }

      case 'SUMMON_PLACE': {
        const res = engine.placeDungeonAndSummon(
          engine.currentPlayer,
          msg.dieUid,
          msg.x,
          msg.y,
          msg.netIndex,
          msg.rotation,
          msg.flipped
        );
        if (res.ok) {
          window.SFX.dimensionUnfold();
          if (res.relicPickup) spawnFloatingText(res.relicPickup.x, res.relicPickup.y, `💎 ${res.relicPickup.bonusText}`, '#fde047');
          UIState.unfoldedCellsAnim = new Set(res.coords.map(([cx, cy]) => `${cx},${cy}`));
          renderAll();
          setTimeout(() => UIState.unfoldedCellsAnim.clear(), 500);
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
          if (mvRes.relicPickup) {
            spawnFloatingText(mvRes.relicPickup.x, mvRes.relicPickup.y, `💎 ${mvRes.relicPickup.bonusText}`, '#fde047');
          }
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
          reaction = await promptHumanDefenseReaction(attacker, defender);
        }
        online.send({
          type: 'ATTACK_UNIT_RES',
          attackerId: msg.attackerId,
          defenderId: msg.defenderId,
          reaction
        });
        const cRes = engine.resolveUnitCombat(msg.attackerId, msg.defenderId, reaction);
        if (cRes.ok) {
          await presentUnitCombatCutin(cRes);
          renderAll();
        }
        break;
      }

      case 'ATTACK_UNIT_RES': {
        UIState.waitingRemote = false;
        const cRes = engine.resolveUnitCombat(msg.attackerId, msg.defenderId, msg.reaction);
        if (cRes.ok) {
          await presentUnitCombatCutin(cRes);
          renderAll();
        }
        break;
      }

      case 'END_TURN':
        engine.endTurn();
        resetOnlineTurnTimer();
        renderAll();
        break;
    }
  }

  // ==================== ONLINE TURN COUNTDOWN TIMER (60s) ====================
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
    pill.textContent = `⏱️ 60s`;

    UIState.turnTimerHandle = setInterval(() => {
      if (engine.phase === 'GAMEOVER') {
        stopOnlineTurnTimer();
        return;
      }
      if (UIState.waitingRemote) return; // Pause timer while waiting defense reaction
      UIState.turnSecondsLeft = Math.max(0, UIState.turnSecondsLeft - 1);
      pill.textContent = `⏱️ ${UIState.turnSecondsLeft}s`;
      pill.classList.toggle('urgent', UIState.turnSecondsLeft <= 12);

      if (UIState.turnSecondsLeft === 0 && isLocalHumanTurn()) {
        // Auto-advance turn on timeout so match never stalls!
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
        boardType: UIState.boardType,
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
      p1Deck: UIState.customDeck
    });
  }

  function launchArenaWithConfig(config) {
    el('online-modal').classList.add('hidden');
    engine.initGame(config);

    UIState.aiBusy = false;
    UIState.waitingRemote = false;
    UIState.placingDieUid = null;
    UIState.previewAnchor = null;
    UIState.selectedUnitId = null;
    UIState.inspectedEntity = null;
    UIState.actionSubMode = 'DEFAULT';
    UIState.unfoldedCellsAnim.clear();

    el('setup-screen').classList.remove('active');
    el('game-screen').classList.add('active');

    window.SFX.startBGM(false);
    resetOnlineTurnTimer();

    requestAnimationFrame(() => {
      updateBoardCellSize();
      renderAll();
    });
  }

  function returnToHome() {
    UIState.aiBusy = false;
    UIState.waitingRemote = false;
    stopOnlineTurnTimer();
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
    renderCampaignStages();
    syncModePanels();
  }

  function updateBoardCellSize() {
    const viewport = el('board-viewport');
    if (!viewport) return;

    const isMobile = window.innerWidth < 960;

    if (UIState.zoomedIn) {
      // Zoomed Pan Mode: crisp large tiles that can be smoothly dragged in all 4 directions!
      document.documentElement.style.setProperty('--cell-size', isMobile ? '36px' : '42px');
      return;
    }

    // Fit Full Map Mode: allow cells down to 14px so even 13x19 Classic Board fits 100% on small phone screens!
    const padAllowance = isMobile ? 12 : 22;
    const vw = viewport.clientWidth - padAllowance;
    const vh = viewport.clientHeight - padAllowance;
    const gapPx = isMobile ? 1.5 : 2;
    const boardPad = isMobile ? 8 : 14;
    const gapTotalX = (engine.cols - 1) * gapPx + boardPad;
    const gapTotalY = (engine.rows - 1) * gapPx + boardPad;

    const maxCellW = Math.floor((vw - gapTotalX) / engine.cols);
    const maxCellH = Math.floor((vh - gapTotalY) / engine.rows);
    const minCell = isMobile ? 14 : 20;
    const optimal = Math.max(minCell, Math.min(44, Math.min(maxCellW, maxCellH)));

    document.documentElement.style.setProperty('--cell-size', `${optimal}px`);
  }

  // ==================== 2-MONSTER ACTION CUT-IN CINEMATICS (WITH GRADUAL HP DRAIN!) ====================
  function showCutinOverlay({
    theme = 'DARK_MAGIC',
    bannerText,
    leftHtml,
    leftAnim,
    fxHtml,
    rightHtml,
    rightAnim,
    resultText,
    duration = 1750,
    onMounted = null
  }) {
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

      let drainInterval = null;
      if (onMounted) {
        drainInterval = onMounted();
      }

      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (drainInterval) clearInterval(drainInterval);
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
    if (!fillEl || !numEl) return null;

    if (hpFrom === hpTo) return null;

    const targetPct = Math.max(0, Math.round((hpTo / maxHp) * 100));
    setTimeout(() => {
      fillEl.style.width = `${targetPct}%`;
      if (targetPct <= 38) fillEl.classList.add('danger');
      if (trailEl) trailEl.style.width = `${targetPct}%`;
    }, 280);

    // Smooth numerical countdown from hpFrom -> hpTo over ~700ms
    let cur = hpFrom;
    const stepDir = hpTo < hpFrom ? -1 : 1;
    const totalDiff = Math.abs(hpFrom - hpTo);
    const stepMs = Math.max(22, Math.floor(680 / Math.max(1, totalDiff)));

    let started = false;
    const startDelay = setTimeout(() => { started = true; }, 260);

    const timer = setInterval(() => {
      if (!started) return;
      cur += stepDir;
      if ((stepDir < 0 && cur <= hpTo) || (stepDir > 0 && cur >= hpTo)) {
        cur = hpTo;
        clearInterval(timer);
      }
      numEl.textContent = `❤️ ${cur}/${maxHp} HP`;
    }, stepMs);

    return {
      stop: () => {
        clearTimeout(startDelay);
        clearInterval(timer);
      }
    };
  }

  function buildFighterCard(unitSnap, customSub = '', barIdPrefix = '') {
    if (!unitSnap) {
      return `<div class="cf-art" style="opacity:0.25">✨</div><div class="cf-name">Không Gian</div>`;
    }
    const m = window.DDM_DATA.MONSTER_DB[unitSnap.monsterId];
    const atk = unitSnap.currentAtk ?? unitSnap.baseAtk;
    const maxHp = unitSnap.maxHp || m.hp;
    const hpStart = unitSnap.hpBefore ?? unitSnap.hp;
    const startPct = Math.max(0, Math.round((hpStart / maxHp) * 100));

    const hpBarMarkup = barIdPrefix
      ? `
        <div class="cf-hp-wrap">
          <div class="cf-hp-track">
            <div class="cf-hp-damage-trail" id="${barIdPrefix}-hp-trail" style="width:${startPct}%"></div>
            <div class="cf-hp-fill ${startPct <= 38 ? 'danger' : ''}" id="${barIdPrefix}-hp-fill" style="width:${startPct}%"></div>
          </div>
          <div class="cf-hp-numbers" id="${barIdPrefix}-hp-num">❤️ ${hpStart}/${maxHp} HP</div>
        </div>
      `
      : '';

    return `
      <div class="cf-art">${m.svg}</div>
      <div class="cf-name">Lv.${m.level} ${m.name}</div>
      ${hpBarMarkup}
      <div class="cf-stat">${customSub || `⚔️${atk} · 🛡️${unitSnap.def}`}</div>
    `;
  }

  async function presentUnitCombatCutin(res) {
    if (res.reactionUsed === 'DEF') {
      window.SFX.shieldBlock();
    } else if (res.reactionUsed === 'TRAP') {
      window.SFX.trapTrigger();
    } else {
      window.SFX.swordSlash();
    }

    let fxHtml = `<div class="fx-projectile" style="color:#f87171">⚔️💥</div>`;
    let rightAnim = 'anim-hit';
    const tribeStr = res.tribeBonus > 0 ? ` (Khắc Tộc +${res.tribeBonus}⚔️)` : '';
    let summary = `Sát thương gây ra${tribeStr}: -${res.defenderDmg} HP!`;
    let theme = 'FIRE';

    if (res.reactionUsed === 'TRAP' && res.defenderDmg === 0) {
      fxHtml = `<div class="fx-projectile" style="color:#fb923c">💨⚡</div>`;
      rightAnim = 'anim-dodge';
      summary = `⚡ TUYỆT KỸ BẪY! Hóa ảnh né sạch toàn bộ sát thương!`;
      theme = 'TELEPORT';
    } else if (res.reactionUsed === 'DEF') {
      theme = 'WIND_SPIRAL';
      rightAnim = 'anim-shield';
      if (res.attackerReflectDmg > 0) {
        fxHtml = `<div class="fx-projectile" style="color:#4ade80">🛡️↩️⚡</div>`;
        summary = `🛡️ KHIÊN VỮNG CHẮC! Chặn sạch & PHẢN ĐÒN -${res.attackerReflectDmg} HP!`;
      } else {
        fxHtml = `<div class="fx-projectile" style="color:#4ade80">⚔️🛡️</div>`;
        summary = `🛡️ Đỡ bằng Khiên! Sát thương giảm còn -${res.defenderDmg} HP!`;
      }
    }

    const atkSnap = res.attackerSnapshot;
    const defSnap = res.defenderSnapshot;
    const atkSub = res.tribeBonus > 0 ? `⚔️${atkSnap.currentAtk} (+${res.tribeBonus} Khắc) · 🛡️${atkSnap.def}` : '';

    await showCutinOverlay({
      theme,
      bannerText: '⚔️ QUÁI THÚ GIAO CHIẾN!',
      leftHtml: buildFighterCard(atkSnap, atkSub, 'cutin-atk'),
      leftAnim: 'anim-lunge',
      fxHtml,
      rightHtml: buildFighterCard(defSnap, '', 'cutin-def'),
      rightAnim,
      resultText: summary,
      duration: 1850,
      onMounted: () => {
        animateCutinHpDrain('cutin-def', defSnap.hpBefore ?? defSnap.hp, defSnap.hpAfter ?? Math.max(0, defSnap.hp - res.defenderDmg), defSnap.maxHp);
        if (res.attackerReflectDmg > 0) {
          animateCutinHpDrain('cutin-atk', atkSnap.hpBefore ?? atkSnap.hp, atkSnap.hpAfter ?? Math.max(0, atkSnap.hp - res.attackerReflectDmg), atkSnap.maxHp);
        }
        return null;
      }
    });

    shakeBoard();
    if (res.reactionUsed === 'TRAP' && res.defenderDmg === 0) {
      spawnFloatingText(res.defenderPos.x, res.defenderPos.y, '⚡ NÉ SẠCH!', '#fb923c');
    } else if (res.defenderDmg > 0) {
      spawnFloatingText(res.defenderPos.x, res.defenderPos.y, `-${res.defenderDmg} HP`, '#f87171');
    } else {
      spawnFloatingText(res.defenderPos.x, res.defenderPos.y, '🛡️ CHẶN ĐỨNG!', '#4ade80');
    }

    if (res.attackerReflectDmg > 0) {
      spawnFloatingText(res.attackerPos.x, res.attackerPos.y, `↩️ PHẢN -${res.attackerReflectDmg}`, '#fde047');
    }

    if (res.splashHits && res.splashHits.length > 0) {
      window.SFX.explosion();
      res.splashHits.forEach(h => spawnFloatingText(h.x, h.y, `💥 -${h.dmg}`, '#fb923c'));
    }
  }

  async function presentLordHitCutin(res) {
    window.SFX.heartDamage();
    const lordP = engine.players[res.targetPlayerId];
    const lordChar = window.DDM_DATA.CHARACTERS[lordP.charId];

    // Switch BGM to Climax when any Lord reaches 1 Heart!
    if (engine.players[1].hearts === 1 || engine.players[2].hearts === 1) {
      window.SFX.setClimaxMode(true);
    }

    const rightHtml = `
      <div class="cf-art">${lordChar.svg}</div>
      <div class="cf-name">Chúa Tể ${lordP.name}</div>
      <div class="cf-stat">${formatHearts(res.remainingHearts)}</div>
    `;

    await showCutinOverlay({
      theme: 'FIRE',
      bannerText: '💥 TẤN CÔNG TRỰC DIỆN CHÚA TỂ!',
      leftHtml: buildFighterCard(res.attackerSnapshot),
      leftAnim: 'anim-lunge',
      fxHtml: `<div class="fx-projectile" style="color:#ef4444">⚔️💔</div>`,
      rightHtml,
      rightAnim: 'anim-hit',
      resultText: `💔 ${lordP.name} mất 1 Trái Tim Sinh Mệnh! (Còn ${res.remainingHearts}/3)`,
      duration: 1550
    });

    shakeBoard();
    spawnFloatingText(lordP.lordX, lordP.lordY, '💔 -1 TIM!', '#f43f5e');
  }

  async function presentSkillEffectsAndCutin(res) {
    if (res.type === 'SELF_EXPLODE') {
      window.SFX.explosion();
    } else {
      window.SFX.playSkillSFX(res.fxStyle);
    }

    const fxIcons = {
      LIGHTNING: `<div class="fx-projectile" style="color:#38bdf8">⚡🌩️⚡</div>`,
      FIRE: `<div class="fx-projectile" style="color:#f97316">🔥☄️🔥</div>`,
      WIND_SPIRAL: `<div class="fx-projectile" style="color:#34d399">🌀💠💨</div>`,
      LIGHT_BEAM: `<div class="fx-beam-bar"></div>`,
      TELEPORT: `<div class="fx-projectile" style="color:#2dd4bf">🌀✨🌌</div>`,
      BUFF: `<div class="fx-projectile" style="color:#fde047">⬆️✨🔥</div>`,
      WATER: `<div class="fx-projectile" style="color:#38bdf8">🌊💧🌊</div>`,
      DARK_MAGIC: `<div class="fx-projectile" style="color:#c084fc">🔮✨💥</div>`
    };

    let leftAnim = 'anim-cast';
    let rightAnim = 'anim-hit';
    let rightHtml = '';
    let summary = '';

    if (res.type === 'TELEPORT' || res.type === 'TELEPORT_SHOCK') {
      leftAnim = 'anim-warp';
      rightHtml = res.targetSnapshot
        ? buildFighterCard(res.targetSnapshot)
        : buildFighterCard(res.casterSnapshot, `📍 Đáp tới (${res.casterPos.x + 1}, ${res.casterPos.y + 1})`);
      rightAnim = res.targetSnapshot ? 'anim-hit' : '';
      summary = `🌀 Dịch chuyển tức thời${res.hits.length ? ` & phóng xung kích trúng ${res.hits.length} mục tiêu!` : ' vượt mọi chướng ngại!'}`;
    } else if (res.type === 'SWAP_POS' || res.type === 'ALLY_WARP') {
      leftAnim = 'anim-warp';
      rightHtml = buildFighterCard(res.targetSnapshot);
      rightAnim = 'anim-warp';
      summary = res.type === 'SWAP_POS'
        ? '🌀 THIÊN THỦ LỰC! Hoán đổi vị trí tức thời giữa 2 quái thú!'
        : '🌀 CỔNG KHÔNG GIAN WARP! Triệu tập đồng minh vượt bản đồ!';
    } else if (res.type === 'BUFF_ATK' || res.type === 'EXTRA_ATK' || res.type === 'ORGOTH_ROLL') {
      rightHtml = buildFighterCard(res.casterSnapshot, `⚡ Cường hóa +${res.buff} ATK!`);
      rightAnim = 'anim-shield';
      summary = res.type === 'EXTRA_ATK'
        ? `⚔️ Tăng +${res.buff} ATK & kích hoạt Song Kiếm Chém Liên Hoàn!`
        : `🔥 Bùng nổ chiến khí: Tăng +${res.buff} ATK!`;
    } else {
      rightHtml = buildFighterCard(res.targetSnapshot, '', 'cutin-skill-def');
      summary = `💥 Gây -${res.primaryDmg || 25} HP${res.statusNote ? ` · Hiệu ứng: ${res.statusNote}` : ''}${res.hits.length > 1 ? ` (Nổ lan ${res.hits.length} mục tiêu!)` : ''}!`;
    }

    await showCutinOverlay({
      theme: res.fxStyle || 'DARK_MAGIC',
      bannerText: `✨ TUYỆT KỸ: ${res.skillName.toUpperCase()}!`,
      leftHtml: buildFighterCard(res.casterSnapshot, '', 'cutin-skill-atk'),
      leftAnim,
      fxHtml: fxIcons[res.fxStyle] || fxIcons.DARK_MAGIC,
      rightHtml,
      rightAnim,
      resultText: summary,
      duration: 1750,
      onMounted: () => {
        if (res.targetSnapshot && typeof res.targetSnapshot.hpBefore === 'number' && typeof res.targetSnapshot.hpAfter === 'number') {
          animateCutinHpDrain('cutin-skill-def', res.targetSnapshot.hpBefore, res.targetSnapshot.hpAfter, res.targetSnapshot.maxHp);
        }
        return null;
      }
    });

    if (res.relicPickup) {
      spawnFloatingText(res.relicPickup.x, res.relicPickup.y, `💎 ${res.relicPickup.bonusText}`, '#fde047');
    }

    if (res.hits && res.hits.length > 0) {
      shakeBoard();
      res.hits.forEach(h => spawnFloatingText(h.x, h.y, `✨ -${h.dmg} HP`, '#d8b4fe'));
    } else if (res.buff) {
      spawnFloatingText(res.casterPos.x, res.casterPos.y, `✨ +${res.buff} ATK!`, '#fde047');
    } else if (res.casterPos) {
      spawnFloatingText(res.casterPos.x, res.casterPos.y, `🌀 WARP!`, '#2dd4bf');
    }
  }

  async function presentMasterSkillCutin(res) {
    window.SFX.playSkillSFX(res.fxStyle || 'LIGHT_BEAM');
    const c = window.DDM_DATA.CHARACTERS[res.charId];
    const leftHtml = `
      <div class="cf-art">${c.svg}</div>
      <div class="cf-name">${res.lordName}</div>
      <div class="cf-stat">👑 Chúa Tể Thức Tỉnh</div>
    `;
    const rightHtml = `
      <div class="cf-art">⚡👑⚡</div>
      <div class="cf-name">${res.skillName}</div>
      <div class="cf-stat">1 Lần Duy Nhất / Ván</div>
    `;
    await showCutinOverlay({
      theme: res.fxStyle || 'LIGHT_BEAM',
      bannerText: `👑 THỨC TỈNH CHÚA TỂ: ${res.skillName.toUpperCase()}!`,
      leftHtml,
      leftAnim: 'anim-cast',
      fxHtml: `<div class="fx-beam-bar"></div>`,
      rightHtml,
      rightAnim: 'anim-shield',
      resultText: res.summaryText,
      duration: 1750
    });
    shakeBoard();
    if (res.hits && res.hits.length > 0) {
      res.hits.forEach(h => spawnFloatingText(h.x, h.y, `👑 -${h.dmg} HP`, '#fde047'));
    }
  }

  async function executeMasterSkillAction(playerId) {
    const res = engine.castMasterSkill(playerId);
    if (!res.ok) return;
    if (engine.mode === 'online') {
      online.send({ type: 'MASTER_SKILL', playerId });
    }
    await presentMasterSkillCutin(res);
    renderAll();
  }

  // ==================== POOL MODAL (PICK 3 DICE) ====================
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

    el('pool-modal-title').textContent = `🎒 Chọn ${needCount} Xúc Xắc Ra Trận (${p.name})`;
    el('btn-confirm-pool').textContent = `Xác Nhận (${UIState.tempPoolSelection.length}/${needCount})`;
    el('btn-confirm-pool').disabled = UIState.tempPoolSelection.length !== needCount;

    el('pool-grid').innerHTML = p.pool.map(d => {
      const m = window.DDM_DATA.MONSTER_DB[d.monsterId];
      const isPicked = UIState.tempPoolSelection.includes(d.uid);
      const facesHtml = m.faces.map(f => `<div class="face-mini">${window.DDM_DATA.getCrestSVG(f.type, f.mult, m.level)}</div>`).join('');
      return `
        <div class="pool-item ${d.used ? 'used' : ''} ${isPicked ? 'picked' : ''}" data-uid="${d.uid}">
          <div class="pool-item-top">
            <div class="pool-item-art">${m.svg}</div>
            <div class="pool-item-meta">
              <strong>${m.name}</strong>
              <small>⭐ Cấp ${m.level} ${d.used ? '(Đã Gọi)' : ''}</small>
            </div>
          </div>
          <div class="pool-item-stats">❤️${m.hp} ⚔️${m.atk} 🛡️${m.def}${m.flying ? ' 🪽' : ''}</div>
          <div class="faces-preview">${facesHtml}</div>
        </div>
      `;
    }).join('');

    el('pool-grid').querySelectorAll('.pool-item:not(.used)').forEach(item => {
      item.addEventListener('click', () => {
        const uid = item.dataset.uid;
        window.SFX.click();
        if (UIState.tempPoolSelection.includes(uid)) {
          UIState.tempPoolSelection = UIState.tempPoolSelection.filter(id => id !== uid);
        } else {
          if (UIState.tempPoolSelection.length >= needCount) {
            UIState.tempPoolSelection.shift();
          }
          UIState.tempPoolSelection.push(uid);
        }
        renderPoolModal();
      });
    });
  }

  // ==================== 3D DICE ROLL MODAL ====================
  async function play3DDiceRollModal(rollData, autoCloseMode = false) {
    const p = engine.players[engine.currentPlayer];
    el('dice-modal-title').textContent = `🎲 ${p.name.toUpperCase()} GIEO XÚC XẮC!`;
    el('dice-roll-summary').textContent = 'Đang lăn xúc xắc trên đấu trường...';
    el('summon-choices').classList.add('hidden');
    el('summon-choices').innerHTML = '';
    el('btn-dice-continue').classList.add('hidden');

    const stage = el('dice-3d-stage');
    stage.innerHTML = rollData.results.map((r, idx) => {
      const m = window.DDM_DATA.MONSTER_DB[r.monsterId];
      const facesMarkup = [0, 1, 2, 3, 4, 5].map(fi => {
        const fObj = (fi === r.faceIndex) ? r.face : m.faces[fi];
        return `
          <div class="cube-face f-${fi} ${fObj.type === 'SUMMON' ? 'summon-face' : ''}">
            ${window.DDM_DATA.getCrestSVG(fObj.type, fObj.mult, r.level)}
          </div>
        `;
      }).join('');

      return `
        <div class="die-slot-wrap">
          <div class="cube-scene" id="cube-scene-${idx}" style="transform: rotateX(25deg) rotateY(-35deg);">
            ${facesMarkup}
          </div>
          <span class="die-owner-caption">Lv.${r.level} ${m.name}</span>
        </div>
      `;
    }).join('');

    el('dice-modal').classList.remove('hidden');
    window.SFX.diceRoll();

    await sleep(60);
    rollData.results.forEach((r, idx) => {
      const cube = el(`cube-scene-${idx}`);
      if (!cube) return;
      const [rx, ry] = FACE_ROTATIONS[r.faceIndex] || [0, 0];
      const extraSpinsX = (2 + idx) * 360;
      const extraSpinsY = (3 - (idx % 2)) * 360;
      cube.style.transform = `rotateX(${rx + extraSpinsX}deg) rotateY(${ry + extraSpinsY}deg)`;
    });

    await sleep(1100);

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
        el('summon-choices').innerHTML = `<div class="summon-banner-glow">⚡ DIMENSION THE DICE! ${p.name} triệu hồi quái thú!</div>`;
      }
      await sleep(950);
      el('dice-modal').classList.add('hidden');
      return;
    }

    if (hasSummon) {
      const uniqueChoices = [];
      const seen = new Set();
      rollData.summonableDice.forEach(c => {
        if (!seen.has(c.dieUid)) {
          seen.add(c.dieUid);
          uniqueChoices.push(c);
        }
      });

      el('summon-choices').classList.remove('hidden');
      el('summon-choices').innerHTML = `
        <div class="summon-banner-glow">⚡ DIMENSION THE DICE! Chọn Quái Thú Để Khai Mở Đường Hầm:</div>
        <div class="summon-choice-grid">
          ${uniqueChoices.map(c => {
            const m = window.DDM_DATA.MONSTER_DB[c.monsterId];
            return `
              <button type="button" class="summon-choice-btn" data-uid="${c.dieUid}">
                <div class="choice-art">${m.svg}</div>
                <div style="text-align:left">
                  <strong style="display:block; color:#fde047">${m.name}</strong>
                  <small style="color:#cbd5e1">Lv.${m.level} · ❤️${m.hp} ⚔️${m.atk} 🛡️${m.def}</small>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `;

      el('summon-choices').querySelectorAll('.summon-choice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SFX.dimensionUnfold();
          el('dice-modal').classList.add('hidden');
          beginHumanSummonPlacement(btn.dataset.uid);
        });
      });

      const contBtn = el('btn-dice-continue');
      contBtn.textContent = 'Bỏ Qua Triệu Hồi';
      contBtn.classList.remove('hidden');
      contBtn.onclick = () => {
        el('dice-modal').classList.add('hidden');
        requestSkipSummonConfirmation('DICE_MODAL');
      };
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
  }

  async function executeHumanRoll() {
    UIState.selectedUnitId = null;
    UIState.actionSubMode = 'DEFAULT';
    const rollData = engine.rollSelectedDice();
    if (engine.mode === 'online') {
      online.send({
        type: 'ROLL_DICE',
        selectedDiceUids: [...engine.players[engine.currentPlayer].selectedDiceUids],
        faceIndices: rollData.faceIndices
      });
    }
    await play3DDiceRollModal(rollData, false);
  }

  // ==================== HUMAN SUMMON PLACEMENT ====================
  function beginHumanSummonPlacement(dieUid) {
    UIState.placingDieUid = dieUid;
    UIState.netIndex = 0;
    UIState.netRotation = 0;
    UIState.netFlipped = false;
    UIState.previewAnchor = findDefaultValidSpot(engine.currentPlayer);
    renderAll();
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
          if (d < bestDist) {
            bestDist = d;
            best = { x, y };
          }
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
      online.send({
        type: 'SUMMON_PLACE',
        dieUid,
        x,
        y,
        netIndex: netIdx,
        rotation: rot,
        flipped: flip
      });
    }

    window.SFX.dimensionUnfold();
    if (res.relicPickup) {
      spawnFloatingText(res.relicPickup.x, res.relicPickup.y, `💎 ${res.relicPickup.bonusText}`, '#fde047');
    }
    UIState.unfoldedCellsAnim = new Set(res.coords.map(([cx, cy]) => `${cx},${cy}`));
    UIState.placingDieUid = null;
    UIState.previewAnchor = null;
    UIState.selectedUnitId = res.unit.id;
    UIState.inspectedEntity = { type: 'UNIT', data: res.unit };

    renderAll();
    setTimeout(() => UIState.unfoldedCellsAnim.clear(), 500);
  }

  // ==================== BOARD TAP / CLICK HANDLER ====================
  function openMobileInspectModal(entity) {
    if (!entity) return;
    el('inspect-modal-body').innerHTML = buildInspectorMarkup(entity);
    el('inspect-modal').classList.remove('hidden');
  }

  async function handleCellTap(x, y) {
    if (engine.phase === 'GAMEOVER') return;

    // Allow inspecting ANY unit (ally or opponent!) or Lord even when not our turn!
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

      const check = engine.canPlaceDungeon(
        engine.currentPlayer,
        x,
        y,
        UIState.netIndex,
        UIState.netRotation,
        UIState.netFlipped
      );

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

    // 2. ACTION PHASE: Move / Attack / Cast Skill
    if (engine.phase === 'ACTION' && UIState.selectedUnitId) {
      const selUnit = engine.getUnitById(UIState.selectedUnitId);
      if (selUnit && selUnit.owner === engine.currentPlayer) {
        // 2a. Skill Range & Target Mode
        if (UIState.actionSubMode === 'MAGIC') {
          const mInfo = engine.getMagicInfo(selUnit.id);
          const isTarget = mInfo.canCast && mInfo.targets.some(t => t.x === x && t.y === y);
          if (isTarget) {
            await executeMagicAction(selUnit.id, x, y);
            return;
          }
        } else {
          // 2b. Attack Target
          const atkTargets = engine.getAttackTargets(selUnit.id);
          const atkMatch = atkTargets.find(t => t.x === x && t.y === y);
          if (atkMatch) {
            await executeAttackAction(selUnit.id, atkMatch);
            return;
          }

          // 2c. Move Destination
          const reachable = engine.getReachableCells(selUnit.id);
          if (reachable.has(`${x},${y}`)) {
            const mv = engine.moveUnit(selUnit.id, x, y);
            if (mv.ok) {
              if (engine.mode === 'online') {
                online.send({ type: 'MOVE_UNIT', unitId: selUnit.id, x, y });
              }
              window.SFX.step();
              if (mv.relicPickup) {
                spawnFloatingText(mv.relicPickup.x, mv.relicPickup.y, `💎 ${mv.relicPickup.bonusText}`, '#fde047');
              }
              UIState.inspectedEntity = { type: 'UNIT', data: selUnit };
              renderAll();
            }
            return;
          }
        }
      }
    }

    // 3. Select / Inspect entity (Friendly OR Enemy Monster / Lord!)
    UIState.actionSubMode = 'DEFAULT';
    if (clickedUnit) {
      window.SFX.click();
      UIState.inspectedEntity = { type: 'UNIT', data: clickedUnit };
      if (clickedUnit.owner === engine.currentPlayer && engine.phase === 'ACTION') {
        UIState.selectedUnitId = clickedUnit.id;
      } else {
        UIState.selectedUnitId = null;
        // Tapping an Opponent Monster on Mobile opens quick strip + detail view!
        if (window.innerWidth < 960) {
          openMobileInspectModal(UIState.inspectedEntity);
        }
      }
      renderAll();
    } else if (cellObj.isLord !== 0) {
      window.SFX.click();
      UIState.selectedUnitId = null;
      UIState.inspectedEntity = { type: 'LORD', playerId: cellObj.isLord };
      if (window.innerWidth < 960) {
        openMobileInspectModal(UIState.inspectedEntity);
      }
      renderAll();
    } else {
      UIState.selectedUnitId = null;
      UIState.inspectedEntity = null;
      renderAll();
    }
  }

  // ==================== FLOATING VFX & COMBAT EXECUTION ====================
  function getCellScreenCenter(x, y) {
    const cellEl = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (!cellEl) return { cx: window.innerWidth / 2, cy: window.innerHeight / 2 };
    const rect = cellEl.getBoundingClientRect();
    return { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2 };
  }

  function spawnFloatingText(x, y, text, color = '#fde047') {
    const { cx, cy } = getCellScreenCenter(x, y);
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

  function promptHumanDefenseReaction(attacker, defender) {
    return new Promise(resolve => {
      const opts = engine.getDefenseOptions(attacker.id, defender.id);
      if (!opts.canDefend && !opts.canTrap) {
        resolve('NONE');
        return;
      }

      const atkM = window.DDM_DATA.MONSTER_DB[attacker.monsterId];
      const defM = window.DDM_DATA.MONSTER_DB[defender.monsterId];
      const defPlayer = engine.players[defender.owner];
      const tribeBadge = opts.tribeBonus > 0 ? ` (+${opts.tribeBonus} Khắc Tộc)` : '';

      el('reaction-title').textContent = `${defPlayer.name}: [${defM.name}] đang bị [${atkM.name}] tấn công!`;
      el('reaction-combat-preview').innerHTML = `
        <div class="combatant-col">
          <div class="c-art">${atkM.svg}</div>
          <strong>Lv.${atkM.level} ${atkM.name}</strong>
          <span style="color:#f87171">⚔️ ATK: ${opts.atkVal}${tribeBadge}</span>
        </div>
        <div class="vs-sword">⚡⚔️</div>
        <div class="combatant-col">
          <div class="c-art">${defM.svg}</div>
          <strong>Lv.${defM.level} ${defM.name}</strong>
          <span style="color:#4ade80">❤️ HP: ${defender.hp} · 🛡️ DEF: ${opts.defVal}</span>
        </div>
      `;

      const btns = [];
      if (opts.canDefend) {
        const subText = opts.reflectIfDef > 0
          ? `Chặn sạch & PHẢN ĐÒN ${opts.reflectIfDef} sát thương!`
          : `Chỉ nhận ${opts.dmgIfDef} sát thương (thay vì ${opts.dmgIfNone})`;
        btns.push(`
          <button type="button" class="btn btn-gold" data-react="DEF">
            🛡️ Bật Khiên Phòng Thủ (-1 Khiên) — ${subText}
          </button>
        `);
      }

      if (opts.canTrap && opts.trapInfo) {
        btns.push(`
          <button type="button" class="btn btn-cyber" data-react="TRAP">
            ⚡ Bẫy: ${opts.trapInfo.name} (-${opts.trapInfo.cost} Bẫy) — ${opts.trapInfo.desc}
          </button>
        `);
      }

      btns.push(`
        <button type="button" class="btn btn-danger" data-react="NONE">
          Chịu Đòn Trực Tiếp (-${opts.dmgIfNone} HP, Giữ lại Ấn Ký)
        </button>
      `);

      const btnWrap = el('reaction-buttons');
      btnWrap.innerHTML = btns.join('');
      el('reaction-modal').classList.remove('hidden');

      btnWrap.querySelectorAll('button').forEach(b => {
        b.addEventListener('click', () => {
          el('reaction-modal').classList.add('hidden');
          resolve(b.dataset.react);
        });
      });
    });
  }

  async function executeAttackAction(attackerId, targetInfo) {
    const attacker = engine.getUnitById(attackerId);
    if (!attacker) return;

    if (targetInfo.type === 'LORD') {
      const res = engine.attackLord(attackerId, targetInfo.playerId);
      if (!res.ok) return;
      if (engine.mode === 'online') {
        online.send({ type: 'ATTACK_LORD', unitId: attackerId, targetPlayerId: targetInfo.playerId });
      }
      await presentLordHitCutin(res);
      renderAll();
      if (res.gameOver) {
        await sleep(350);
        showGameOverModal();
      }
      return;
    }

    const defender = targetInfo.unit;

    // Online PvP: ask remote opponent for their live Shield/Trap reaction!
    if (engine.mode === 'online' && defender.owner !== online.myPlayerId) {
      UIState.waitingRemote = true;
      renderPhaseBanner();
      online.send({
        type: 'ATTACK_UNIT_REQ',
        attackerId: attacker.id,
        defenderId: defender.id
      });
      return;
    }

    let reaction = 'NONE';
    if ((engine.mode === 'ai' || engine.mode === 'campaign') && defender.owner === 2) {
      reaction = ai.decideDefenseReaction(attacker.id, defender.id);
    } else {
      reaction = await promptHumanDefenseReaction(attacker, defender);
    }

    const res = engine.resolveUnitCombat(attacker.id, defender.id, reaction);
    if (!res.ok) return;

    await presentUnitCombatCutin(res);

    if (!engine.getUnitById(UIState.selectedUnitId)) {
      UIState.selectedUnitId = null;
    }
    renderAll();
  }

  async function executeMagicAction(casterId, targetX, targetY) {
    const res = engine.castUnitMagic(casterId, targetX, targetY);
    if (!res.ok) return;

    if (engine.mode === 'online') {
      online.send({
        type: 'CAST_MAGIC',
        unitId: casterId,
        x: targetX,
        y: targetY,
        forcedBonus: res.forcedBonus ?? null
      });
    }

    UIState.actionSubMode = 'DEFAULT';
    if (res.type === 'SELF_EXPLODE') {
      UIState.selectedUnitId = null;
    }

    await presentSkillEffectsAndCutin(res);
    renderAll();
  }

  // ==================== TURN END & ADVANCED AI SEQUENCE ====================
  async function finishHumanTurn() {
    UIState.selectedUnitId = null;
    UIState.placingDieUid = null;
    UIState.actionSubMode = 'DEFAULT';
    engine.endTurn();
    if (engine.mode === 'online') {
      online.send({ type: 'END_TURN' });
      resetOnlineTurnTimer();
    }
    renderAll();

    if ((engine.mode === 'ai' || engine.mode === 'campaign') && engine.currentPlayer === 2 && engine.phase !== 'GAMEOVER') {
      await runAITurnSequence();
    }
  }

  async function runAITurnSequence() {
    UIState.aiBusy = true;
    renderAll();
    await sleep(420);

    // 1. AI picks optimal 3 dice & rolls
    ai.chooseDice();
    const rollData = engine.rollSelectedDice();
    await play3DDiceRollModal(rollData, true);
    renderAll();

    // 2. AI unfolds dungeon (offensive push OR defensive choke-point near AI Lord!)
    if (engine.phase === 'SUMMON' && rollData.summonableDice.length > 0) {
      const chosenDie = ai.pickBestSummonDie(rollData.summonableDice);
      const placement = chosenDie ? ai.findBestDungeonPlacement(chosenDie) : null;

      if (chosenDie && placement) {
        await sleep(320);
        const sumRes = engine.placeDungeonAndSummon(
          2,
          chosenDie.dieUid,
          placement.x,
          placement.y,
          placement.netIdx,
          placement.rot,
          placement.flip
        );
        if (sumRes.ok) {
          window.SFX.dimensionUnfold();
          UIState.unfoldedCellsAnim = new Set(sumRes.coords.map(([cx, cy]) => `${cx},${cy}`));
          renderAll();
          await sleep(600);
          UIState.unfoldedCellsAnim.clear();
        } else {
          engine.skipSummon();
        }
      } else {
        engine.skipSummon();
      }
    }

    renderAll();

    // 3. AI Awakening Master Skill check (when <= 2 Hearts!)
    if (engine.phase !== 'GAMEOVER' && ai.shouldCastMasterSkill()) {
      await sleep(350);
      await executeMasterSkillAction(2);
    }

    // 4. Evaluate Lord Threat to assign Home Defenders if needed!
    const threat = ai.evaluateLordThreat();
    const aiUnitsList = () => engine.units.filter(u => u.owner === 2);

    // Pick up to 2 closest AI combat monsters to recall/defend AI Lord when threatened!
    const defenderIds = new Set();
    if (threat.underThreat && engine.aiDifficulty !== 'easy') {
      const inv = threat.invaders[0].unit;
      const sortedForDefense = aiUnitsList()
        .filter(u => !u.isItem)
        .sort((a, b) => {
          const da = Math.abs(a.x - inv.x) + Math.abs(a.y - inv.y);
          const db = Math.abs(b.x - inv.x) + Math.abs(b.y - inv.y);
          return da - db;
        });

      const neededGuards = threat.critical ? 2 : 1;
      sortedForDefense.slice(0, neededGuards).forEach(u => defenderIds.add(u.id));
    }

    // 3a. Pre-move Skills (Stationary Ultimates like Blue-Eyes/Kurama, Teleports, Rinnegan Swaps, Snipes)
    for (const u of aiUnitsList()) {
      if (engine.phase === 'GAMEOVER') break;
      if (!engine.getUnitById(u.id)) continue;
      const mInfo = engine.getMagicInfo(u.id);
      if (mInfo.canCast && mInfo.skill.type !== 'EXTRA_ATK') {
        const target = ai.chooseSkillTarget(u);
        if (target) {
          await sleep(350);
          await executeMagicAction(u.id, target.x, target.y);
        }
      }
    }

    // 3b. Move & Attack (including Defensive Recall & Knight of Twin Swords double-attack!)
    for (const u of aiUnitsList()) {
      if (engine.phase === 'GAMEOVER') break;
      if (!engine.getUnitById(u.id)) continue;

      // Immediate Lord strike if already adjacent!
      let atkTargets = engine.getAttackTargets(u.id);
      const lordHitNow = atkTargets.find(t => t.type === 'LORD');
      if (lordHitNow) {
        await sleep(360);
        await executeAttackAction(u.id, lordHitNow);
        if (engine.phase === 'GAMEOVER') break;
      }

      // Move (either Defensive Recall to protect AI Lord OR Offensive Advance)
      if (engine.getUnitById(u.id) && !u.attackedThisTurn) {
        const isAssignedGuard = defenderIds.has(u.id);
        // Check if already standing next to target invader
        const alreadyAdjacentInvader = isAssignedGuard && threat.underThreat &&
          threat.invaders.some(inv => (Math.abs(inv.unit.x - u.x) + Math.abs(inv.unit.y - u.y)) === 1);

        if (!alreadyAdjacentInvader) {
          const bestDest = ai.chooseMoveDestination(u, isAssignedGuard);
          if (bestDest) {
            await sleep(320);
            const mv = engine.moveUnit(u.id, bestDest.x, bestDest.y);
            if (mv.ok) {
              if (bestDest.isDefensiveMove) {
                const um = window.DDM_DATA.MONSTER_DB[u.monsterId];
                engine.addLog(`🛡️ AI điều [${um.name}] rút về bảo vệ Chúa Tể!`, 'p2');
              }
              window.SFX.step();
              renderAll();
            }
          }
        }
      }

      // Post-move Skill check
      if (engine.getUnitById(u.id)) {
        const postSkillTarget = ai.chooseSkillTarget(u);
        if (postSkillTarget) {
          await sleep(340);
          await executeMagicAction(u.id, postSkillTarget.x, postSkillTarget.y);
        }
      }

      // Attack!
      if (engine.getUnitById(u.id)) {
        atkTargets = engine.getAttackTargets(u.id);
        if (atkTargets.length > 0) {
          atkTargets.sort((a, b) => {
            if (a.type === 'LORD') return -1;
            if (b.type === 'LORD') return 1;
            // Prioritize invaders near AI Lord!
            const p2 = engine.players[2];
            const daLord = Math.abs(a.unit.x - p2.lordX) + Math.abs(a.unit.y - p2.lordY);
            const dbLord = Math.abs(b.unit.x - p2.lordX) + Math.abs(b.unit.y - p2.lordY);
            if (daLord <= 3 && dbLord > 3) return -1;
            if (dbLord <= 3 && daLord > 3) return 1;
            return a.unit.hp - b.unit.hp;
          });
          await sleep(380);
          await executeAttackAction(u.id, atkTargets[0]);

          // Check Knight of Twin Swords EXTRA_ATK combo!
          if (engine.getUnitById(u.id) && engine.phase !== 'GAMEOVER') {
            const comboTarget = ai.chooseSkillTarget(u);
            if (comboTarget) {
              await sleep(320);
              await executeMagicAction(u.id, comboTarget.x, comboTarget.y);
              const secondAtks = engine.getAttackTargets(u.id);
              if (secondAtks.length > 0) {
                await sleep(350);
                await executeAttackAction(u.id, secondAtks[0]);
              }
            }
          }
        }
      }
    }

    if (engine.phase !== 'GAMEOVER') {
      await sleep(420);
      engine.endTurn();
    }

    UIState.aiBusy = false;
    renderAll();
  }

  function showGameOverModal() {
    stopOnlineTurnTimer();
    const winnerId = engine.winner;
    const winnerPlayer = engine.players[winnerId];
    const charObj = window.DDM_DATA.CHARACTERS[winnerPlayer.charId];

    // Record game result into Series (BO1 / BO3)
    const alreadyRecorded = UIState.series.history.some(h => h.game === UIState.series.gameIndex);
    if (!alreadyRecorded) {
      if (winnerId === 1) UIState.series.p1Wins += 1;
      else if (winnerId === 2) UIState.series.p2Wins += 1;
      UIState.series.history.push({
        game: UIState.series.gameIndex,
        winnerId,
        winnerName: winnerPlayer.name,
        turns: engine.turnNumber
      });
    }

    const targetWins = Math.ceil(UIState.series.bestOf / 2);
    const seriesFinished = UIState.series.p1Wins >= targetWins || UIState.series.p2Wins >= targetWins;
    const finalChampionId = UIState.series.p1Wins >= targetWins ? 1 : 2;
    const p1Name = engine.players[1].name;
    const p2Name = engine.players[2].name;

    let myPerspectiveId = 1;
    if (engine.mode === 'online') myPerspectiveId = online.myPlayerId;
    else if (engine.mode === 'pvp') myPerspectiveId = winnerId;

    const wonThisGame = winnerId === myPerspectiveId;
    const wonSeries = finalChampionId === myPerspectiveId;

    // Grant Gold & Campaign Progression Rewards!
    let rewardNotice = '';
    if (wonThisGame && engine.mode !== 'pvp') {
      if (engine.mode === 'campaign') {
        const st = window.DDM_DATA.CAMPAIGN_STAGES.find(s => s.stage === UIState.campaignStage);
        if (st) {
          const isFirstClear = st.stage > (Profile.clearedStage || 0);
          const goldGain = isFirstClear ? st.rewardGold : Math.floor(st.rewardGold * 0.4);
          Profile.gold += goldGain;
          const notices = [`+${goldGain} 🪙 Vàng`];

          if (isFirstClear) {
            Profile.clearedStage = st.stage;
          }
          if (st.unlockChar && !Profile.unlockedChars.includes(st.unlockChar)) {
            Profile.unlockedChars.push(st.unlockChar);
            notices.push(`Mở khóa Chúa Tể [${window.DDM_DATA.CHARACTERS[st.unlockChar].name}]`);
          }
          if (st.unlockMultiverse) {
            const allUnis = Object.keys(window.DDM_DATA.UNIVERSES);
            let newlyUnlockedMulti = false;
            allUnis.forEach(u => {
              if (!Profile.unlockedUniverses.includes(u)) {
                Profile.unlockedUniverses.push(u);
                newlyUnlockedMulti = true;
              }
            });
            if (newlyUnlockedMulti) {
              notices.push(`🌌 MỞ KHÓA TOÀN BỘ VŨ TRỤ MỚI (Naruto · Dragon Ball · One Piece · Bleach)!`);
            }
          }
          if (UIState.campaignStage < window.DDM_DATA.CAMPAIGN_STAGES.length) {
            UIState.campaignStage = Math.min(window.DDM_DATA.CAMPAIGN_STAGES.length, Profile.clearedStage + 1);
          }
          saveProfile('🏆 Đã lưu tiến độ Cốt Truyện!');
          rewardNotice = `🎁 Phần thưởng: ${notices.join(' · ')}`;
        }
      } else {
        const diffGold = engine.aiDifficulty === 'hard' ? 120 : (engine.aiDifficulty === 'normal' ? 80 : 50);
        Profile.gold += diffGold;
        saveProfile(`🪙 +${diffGold} Vàng!`);
        rewardNotice = `🎁 Thưởng chiến thắng: +${diffGold} 🪙 Vàng (Dùng quay Gacha ở màn hình chính!)`;
      }
    } else if (!wonThisGame && (engine.mode === 'ai' || engine.mode === 'campaign')) {
      Profile.gold += 20;
      saveProfile('🪙 +20 Vàng!');
      rewardNotice = `🎁 Thưởng khích lệ: +20 🪙 Vàng`;
    }

    if (seriesFinished ? wonSeries : wonThisGame) {
      window.SFX.victory();
      el('gameover-icon').textContent = seriesFinished && UIState.series.bestOf === 3 ? '👑' : '🏆';
    } else {
      window.SFX.defeat();
      el('gameover-icon').textContent = '💀';
    }

    const scoreBox = el('series-scoreboard');
    scoreBox.classList.remove('hidden');

    if (UIState.series.bestOf === 3) {
      if (seriesFinished) {
        const champPlayer = engine.players[finalChampionId];
        el('gameover-title').textContent = `🏆 CHUNG CUỘC BO3: ${champPlayer.name.toUpperCase()} VÔ ĐỊCH!`;
        el('gameover-subtitle').textContent = `Khép lại loạt trận BO3 với tỷ số chung cuộc ${UIState.series.p1Wins} - ${UIState.series.p2Wins}!`;
        el('btn-rematch').textContent = '🔄 Đấu Loạt BO3 Mới';
      } else {
        el('gameover-title').textContent = `KẾT QUẢ VÁN ${UIState.series.gameIndex}: ${winnerPlayer.name.toUpperCase()} THẮNG!`;
        el('gameover-subtitle').textContent = `Chuẩn bị bước vào Ván ${UIState.series.gameIndex + 1} của loạt trận BO3!`;
        el('btn-rematch').textContent = `⚔️ Tiếp Tục Ván ${UIState.series.gameIndex + 1} (BO3)`;
      }
    } else {
      el('gameover-title').textContent = (engine.mode === 'pvp')
        ? `🏆 CHUNG CUỘC: ${winnerPlayer.name.toUpperCase()} CHIẾN THẮNG!`
        : (wonThisGame ? '🏆 KẾT QUẢ CHUNG CUỘC: CHIẾN THẮNG!' : '💀 KẾT QUẢ CHUNG CUỘC: THẤT BẠI!');
      el('gameover-subtitle').textContent = `${winnerPlayer.name} đã công phá 3 Trái Tim đối phương sau ${engine.turnNumber} lượt!`;
      el('btn-rematch').textContent = '🔄 Tái Đấu Ván Mới';
    }

    const historyRows = UIState.series.history.map(
      h => `<div>• Ván ${h.game}: <strong>${h.winnerName}</strong> thắng (${h.turns} lượt)</div>`
    ).join('');

    scoreBox.innerHTML = `
      <div style="font-size:0.75rem; color:#94a3b8; font-weight:800">📊 BẢNG TỶ SỐ CHUNG CUỘC (${UIState.series.bestOf === 3 ? 'BO3 - Chạm 2' : 'Đấu Đơn BO1'})</div>
      <div class="series-score-big">${p1Name} [${UIState.series.p1Wins}] — [${UIState.series.p2Wins}] ${p2Name}</div>
      <div class="series-history-list">${historyRows}</div>
      ${rewardNotice ? `<div style="margin-top:4px; padding-top:5px; border-top:1px dashed rgba(251,191,36,0.35); color:#fde047; font-size:0.78rem; font-weight:800">${rewardNotice}</div>` : ''}
    `;

    if (engine.mode === 'campaign' && wonThisGame) {
      el('btn-rematch').textContent = `🏰 Tiến Lên Ải ${UIState.campaignStage} Tiếp Theo!`;
    }

    el('gameover-avatar').innerHTML = charObj.svg;
    el('gameover-quote').textContent = `“${charObj.quote}”`;
    el('gameover-modal').classList.remove('hidden');
  }

  // ==================== MASTER RENDERERS ====================
  function renderAll() {
    renderHUDs();
    renderPhaseBanner();
    renderDimensionToolbar();
    renderMobileInspectStrip();
    renderUnitActionToolbar();
    renderInspector();
    renderBattleLog();
    renderBoard();
  }

  function formatHearts(n) {
    return '❤️'.repeat(Math.max(0, n)) + '🖤'.repeat(Math.max(0, 3 - n));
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
          <span class="crest-val" ${isMax ? 'style="color:#fde047"' : ''}>${val}${isMax ? '<small style="font-size:0.55em;opacity:0.8">/10</small>' : ''}</span>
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

    // Top Opponent Bar & Desktop Opponent Card
    el('top-p2-avatar').innerHTML = topChar.svg;
    el('top-p2-name').textContent = topPlayer.name;
    el('top-p2-hearts').textContent = formatHearts(topPlayer.hearts);
    el('top-p2-crests').innerHTML = ['MOVE', 'ATK', 'DEF', 'MAGIC', 'TRAP'].map(k => `
      <span class="mini-crest-item">${window.DDM_DATA.getCrestSVG(k, 1, 1)}${topPlayer.crests[k]}</span>
    `).join('');

    const diffLabels = { easy: 'TẬP SỰ', normal: 'CAO THỦ', hard: 'VUA TRÒ CHƠI' };
    el('desk-p2-avatar').innerHTML = topChar.svg;
    el('desk-p2-badge').textContent = (engine.mode === 'ai' || engine.mode === 'campaign')
      ? `${engine.mode === 'campaign' ? `ẢI ${UIState.campaignStage} · ` : ''}${diffLabels[engine.aiDifficulty] || 'VUA TRÒ CHƠI'}`
      : (engine.mode === 'online' ? 'ĐỐI THỦ ONLINE' : `NGƯỜI CHƠI ${topPlayer.id}`);
    el('desk-p2-name').textContent = topPlayer.name;
    el('desk-p2-hearts').textContent = formatHearts(topPlayer.hearts);
    el('desk-p2-crests').innerHTML = renderCrestChips(topPlayer.crests);

    // Bottom / Right Player HUD
    el('hud-p1-avatar').innerHTML = botChar.svg;
    el('hud-p1-name').textContent = engine.mode === 'pvp' ? `P${bottomPlayer.id}: ${bottomPlayer.name}` : bottomPlayer.name;
    el('hud-p1-hearts').textContent = formatHearts(bottomPlayer.hearts);
    el('hud-p1-crests').innerHTML = renderCrestChips(bottomPlayer.crests);

    // Character Master Skill Button (Hidden in easy/normal beginner rules, DISABLED when conditions not met!)
    const msBtn = el('btn-lord-master-skill');
    const msInfo = engine.getMasterSkillInfo(bottomPlayer.id);
    if (!msInfo.enabledInRules) {
      msBtn.classList.add('hidden');
    } else if (msInfo.skill) {
      msBtn.classList.remove('hidden');
      if (msInfo.used) {
        msBtn.disabled = true;
        msBtn.textContent = `👑 ${msInfo.skill.name} (Đã dùng)`;
        msBtn.title = msInfo.skill.desc;
      } else if (msInfo.canCast && isLocalHumanTurn()) {
        msBtn.disabled = false;
        msBtn.textContent = `👑 KÍCH HOẠT: ${msInfo.skill.name}!`;
        msBtn.title = msInfo.skill.desc;
      } else {
        msBtn.disabled = true;
        msBtn.textContent = `👑 ${msInfo.skill.name} (${bottomPlayer.hearts > 2 ? 'Mở khi ≤2 ❤️' : 'Chờ Pha Hành Động'})`;
        msBtn.title = `${msInfo.skill.desc} — Điều kiện: ${msInfo.reason}`;
      }
    }

    const onlinePill = el('hud-online-pill');
    if (engine.mode === 'online') {
      onlinePill.classList.remove('hidden');
      onlinePill.textContent = `🌐 Phòng: ${online.roomCode} (Bạn là P${online.myPlayerId})`;
    } else {
      onlinePill.classList.add('hidden');
    }

    // Selected 3 Dice Hand
    const unusedCount = engine.getAvailablePool(bottomPlayer.id).length;
    el('pool-remain-label').textContent = `(Còn ${unusedCount} viên)`;
    el('selected-dice-slots').innerHTML = bottomPlayer.selectedDiceUids.map(uid => {
      const d = bottomPlayer.pool.find(item => item.uid === uid);
      if (!d) return '';
      const m = window.DDM_DATA.MONSTER_DB[d.monsterId];
      return `
        <div class="hand-die-card" title="Chạm để đổi xúc xắc">
          <span class="lv-tag">Lv.${m.level}</span>
          <div class="mini-art">${m.svg}</div>
          <span class="mini-name">${m.name}</span>
        </div>
      `;
    }).join('');
    el('selected-dice-slots').querySelectorAll('.hand-die-card').forEach(c => {
      c.addEventListener('click', () => {
        if (isLocalHumanTurn() && engine.phase === 'ROLL') openPoolModal();
      });
    });

    const canAct = isLocalHumanTurn();
    el('btn-roll-dice').disabled = !(canAct && engine.phase === 'ROLL');
    el('btn-pick-dice').disabled = !(canAct && engine.phase === 'ROLL');
    el('btn-mobile-pick-dice').disabled = !(canAct && engine.phase === 'ROLL');
    el('btn-end-turn').disabled = !(canAct && engine.phase === 'ACTION');
  }

  function renderPhaseBanner() {
    const p = engine.players[engine.currentPlayer];
    if (!p) return;

    el('turn-indicator').textContent = `Lượt ${engine.turnNumber} · ${p.name}`;

    const seriesPill = el('series-score-pill');
    if (UIState.series.bestOf === 3) {
      seriesPill.classList.remove('hidden');
      seriesPill.textContent = `🏆 BO3 · Ván ${UIState.series.gameIndex} (${UIState.series.p1Wins} - ${UIState.series.p2Wins})`;
    } else {
      seriesPill.classList.add('hidden');
    }

    let msg = '';
    if (UIState.waitingRemote) {
      msg = '⏳ Đang chờ đối thủ chọn phản ứng Khiên / Bẫy...';
    } else if (UIState.aiBusy) {
      msg = `🤖 ${p.name} đang triển khai chiến thuật...`;
    } else if (engine.mode === 'online' && engine.currentPlayer !== online.myPlayerId) {
      msg = `🌐 Đang là lượt của ${p.name} — Hãy chuẩn bị Khiên/Bẫy phòng thủ!`;
    } else if (engine.phase === 'ROLL') {
      msg = 'Pha 1: Chọn 3 viên xúc xắc cùng cấp độ và bấm [🎲 ĐỔ 3 XÚC XẮC]!';
    } else if (engine.phase === 'SUMMON') {
      msg = 'Pha 2: Chạm bàn cờ để lát 6 ô đường hầm nối tiếp lãnh địa của bạn!';
    } else if (engine.phase === 'ACTION') {
      if (UIState.actionSubMode === 'MAGIC' && UIState.selectedUnitId) {
        const mInfo = engine.getMagicInfo(UIState.selectedUnitId);
        if (mInfo.canCast) {
          msg = '🎯 Vùng nét đứt là TẦM CHIÊU — Chạm vào ô sáng rực để TUNG TUYỆT KỸ!';
        } else {
          msg = `🔍 Đang xem TẦM CHIÊU (${mInfo.missingReasons.length ? mInfo.missingReasons.join(' · ') : 'Chưa có mục tiêu trong tầm'})`;
        }
      } else if (UIState.selectedUnitId) {
        msg = 'Chạm ô XANH để đi, ô ĐỎ để chém, hoặc bấm nút Kỹ Năng để xem tầm chiêu!';
      } else {
        msg = 'Pha 3: Chạm quái thú của bạn để Di chuyển / Chiến đấu / Tung Skill, hoặc Kết thúc lượt.';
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
    if (engine.phase !== 'SUMMON' || !UIState.placingDieUid || !isLocalHumanTurn()) {
      bar.classList.add('hidden');
      return;
    }

    bar.classList.remove('hidden');
    const p = engine.players[engine.currentPlayer];
    const dieObj = p.pool.find(d => d.uid === UIState.placingDieUid);
    const m = dieObj ? window.DDM_DATA.MONSTER_DB[dieObj.monsterId] : null;
    const net = window.DDM_DATA.CUBE_NETS[UIState.netIndex];

    el('dim-monster-name').textContent = m ? `🧩 Triệu hồi Lv.${m.level} ${m.name} — Mẫu: ${net.name}` : 'Triệu hồi';

    // Render all 8 Cube Net Shape Visual Previews (reflecting current Rotate & Flip!)
    const picker = el('net-shape-picker');
    picker.innerHTML = window.DDM_DATA.CUBE_NETS.map((nObj, idx) => `
      <button type="button" class="net-preview-btn ${idx === UIState.netIndex ? 'active' : ''}" data-net="${idx}" title="${nObj.name}">
        ${buildNetMiniPreviewHTML(idx, UIState.netRotation, UIState.netFlipped)}
        <span class="net-preview-lbl">${idx + 1}. ${nObj.name.split(' ').slice(0, 2).join(' ')}</span>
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
      const chk = engine.canPlaceDungeon(
        engine.currentPlayer,
        UIState.previewAnchor.x,
        UIState.previewAnchor.y,
        UIState.netIndex,
        UIState.netRotation,
        UIState.netFlipped
      );
      canConfirm = chk.valid;
    }
    el('btn-net-confirm').disabled = !canConfirm;
  }

  function renderMobileInspectStrip() {
    const strip = el('mobile-unit-strip');
    if (window.innerWidth >= 960 || !UIState.inspectedEntity) {
      strip.classList.add('hidden');
      return;
    }

    if (UIState.inspectedEntity.type === 'LORD') {
      const p = engine.players[UIState.inspectedEntity.playerId];
      if (!p) {
        strip.classList.add('hidden');
        return;
      }
      strip.classList.remove('hidden');
      strip.innerHTML = `
        <span>👑 <strong>${p.name}</strong> · ${formatHearts(p.hearts)}</span>
        <button type="button" class="btn btn-xs btn-outline" id="btn-strip-detail">🔍 Xem Chúa Tể</button>
      `;
      el('btn-strip-detail').onclick = () => openMobileInspectModal(UIState.inspectedEntity);
      return;
    }

    const u = engine.getUnitById(UIState.inspectedEntity.data.id) || UIState.inspectedEntity.data;
    if (!u) {
      strip.classList.add('hidden');
      return;
    }
    const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
    const sideBadge = u.owner === 1 ? '🔵' : '🔴';
    strip.classList.remove('hidden');
    strip.innerHTML = `
      <span>${sideBadge} <strong>Lv.${m.level} ${m.name}</strong> · ❤️${u.hp}/${u.maxHp} · ⚔️${engine.getUnitAtk(u)} · 🛡️${u.def}</span>
      <button type="button" class="btn btn-xs btn-outline" id="btn-strip-detail">🔍 Chi Tiết</button>
    `;
    el('btn-strip-detail').onclick = () => openMobileInspectModal({ type: 'UNIT', data: u });
  }

  function renderUnitActionToolbar() {
    const bar = el('unit-action-bar');

    if (engine.phase !== 'ACTION' || !UIState.selectedUnitId || !isLocalHumanTurn()) {
      bar.classList.add('hidden');
      return;
    }

    const u = engine.getUnitById(UIState.selectedUnitId);
    if (!u || u.owner !== engine.currentPlayer) {
      bar.classList.add('hidden');
      return;
    }

    const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
    const mInfo = engine.getMagicInfo(u.id);
    const ownerCrests = engine.players[u.owner].crests;
    const effectiveCosts = engine.getEffectiveSkillCosts(m.magic ? m.magic.costs : null);

    const buttons = [];
    if (m.magic) {
      const costIconsHTML = window.DDM_DATA.formatSkillCostsHTML(effectiveCosts, ownerCrests);
      const isSkillView = UIState.actionSubMode === 'MAGIC';
      const cdLabel = (engine.ruleTier !== 'easy' && u.cooldownLeft > 0) ? ` [⏳${u.cooldownLeft}]` : '';

      // Button 1: Dedicated Range Preview Toggle (always available so player can inspect castable range!)
      buttons.push(`
        <button type="button" class="btn btn-sm ${isSkillView ? 'btn-gold' : 'btn-outline'}" id="btn-act-range" title="Hiển thị vùng phạm vi tung chiêu trên bàn cờ">
          📐 ${isSkillView ? 'Ẩn Tầm' : 'Xem Tầm'}
        </button>
      `);

      // Button 2: Actual Skill Activation Button — DISABLED when conditions/crests/targets are NOT met!
      buttons.push(`
        <button type="button" class="btn btn-sm ${mInfo.canCast ? 'btn-gold' : 'btn-cyber'} btn-skill-cast" id="btn-act-magic" ${mInfo.canCast ? '' : 'disabled'}>
          <span>⚡ ${m.magic.name}${cdLabel}</span>
          <span class="cost-crest-group">${costIconsHTML}</span>
        </button>
      `);
    }

    buttons.push(`
      <button type="button" class="btn btn-sm btn-outline" id="btn-act-cancel">
        Bỏ Chọn
      </button>
    `);

    let subHint = u.stunned
      ? '⛓️ Đang bị Trói Chân (không thể di chuyển lượt này)'
      : (u.attackedThisTurn ? 'Đã tấn công lượt này' : 'Chạm ô xanh để đi · Chạm ô đỏ để chém');

    if (m.magic && !mInfo.canCast) {
      const reasonTxt = mInfo.missingReasons.length ? mInfo.missingReasons.join(', ') : 'Chưa có mục tiêu hợp lệ trong tầm chiêu';
      subHint += ` · 🔒 Skill khóa (${reasonTxt})`;
    } else if (UIState.actionSubMode === 'MAGIC' && m.magic && mInfo.canCast) {
      subHint = mInfo.selfCast
        ? 'Bấm nút Kỹ Năng sáng vàng để kích hoạt ngay!'
        : '🎯 Chạm vào ô mục tiêu sáng rực trong vùng nét đứt để tung chiêu!';
    }

    bar.innerHTML = `
      <div class="toolbar-info">
        <span>⚔️ Lv.${m.level} ${m.name} (ATK ${engine.getUnitAtk(u)} / DEF ${u.def})</span>
        <small>${subHint}</small>
      </div>
      <div class="toolbar-buttons">${buttons.join('')}</div>
    `;
    bar.classList.remove('hidden');

    const rangeBtn = el('btn-act-range');
    if (rangeBtn) {
      rangeBtn.onclick = () => {
        window.SFX.click();
        UIState.actionSubMode = UIState.actionSubMode === 'MAGIC' ? 'DEFAULT' : 'MAGIC';
        renderAll();
      };
    }

    const magicBtn = el('btn-act-magic');
    if (magicBtn) {
      magicBtn.onclick = async () => {
        if (!mInfo.canCast) return;
        window.SFX.click();
        if (mInfo.selfCast) {
          await executeMagicAction(u.id, u.x, u.y);
        } else {
          UIState.actionSubMode = 'MAGIC';
          renderAll();
        }
      };
    }

    el('btn-act-cancel').onclick = () => {
      window.SFX.click();
      UIState.selectedUnitId = null;
      UIState.actionSubMode = 'DEFAULT';
      renderAll();
    };
  }

  function buildInspectorMarkup(entity) {
    if (!entity) {
      return `<div class="inspector-empty">Chạm vào quái thú hoặc Chúa Tể trên bàn cờ để xem thông tin chi tiết, điều kiện Ấn Ký &amp; phạm vi kỹ năng.</div>`;
    }

    if (entity.type === 'LORD') {
      const p = engine.players[entity.playerId];
      const c = window.DDM_DATA.CHARACTERS[p.charId];
      const ms = c.masterSkill;
      return `
        <div class="inspect-wrap">
          <div class="inspect-top">
            <div class="inspect-art">${c.svg}</div>
            <div>
              <strong>${p.name}</strong>
              <div style="font-size:0.75rem; color:#94a3b8">${c.title}</div>
              <div style="margin-top:4px">${formatHearts(p.hearts)}</div>
            </div>
          </div>
          <div class="skill-box">Chúa Tể Ngục Tối: Mất 1 Trái Tim ❤️ mỗi khi bị quái thú đối phương đứng cạnh chém trực diện!</div>
          ${ms ? `<div class="skill-box trap-box"><strong>👑 Thức Tỉnh — ${ms.name} ${p.masterUsed ? '(Đã dùng)' : ''}:</strong> ${ms.desc}</div>` : ''}
        </div>
      `;
    }

    const u = engine.getUnitById(entity.data.id) || entity.data;
    const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
    const ownerCrests = engine.players[u.owner] ? engine.players[u.owner].crests : null;
    const facesHtml = m.faces.map(f => `<div class="face-mini">${window.DDM_DATA.getCrestSVG(f.type, f.mult, m.level)}</div>`).join('');

    const statusTags = [];
    if (u.burnDmg > 0) statusTags.push(`🔥 Bỏng (-${u.burnDmg} HP)`);
    if (u.stunned) statusTags.push(`⛓️ Trói Chân`);
    if (u.cooldownLeft > 0) statusTags.push(`⏳ Hồi chiêu: ${u.cooldownLeft} lượt`);

    const effectiveCosts = m.magic ? engine.getEffectiveSkillCosts(m.magic.costs) : null;
    const costIconsHTML = m.magic ? window.DDM_DATA.formatSkillCostsHTML(effectiveCosts, ownerCrests) : '';
    const trapIconsHTML = m.trap ? window.DDM_DATA.formatSkillCostsHTML({ TRAP: m.trap.cost }, ownerCrests) : '';
    const probInfo = window.DDM_DATA.DICE_LV_PROBABILITY[m.level];

    return `
      <div class="inspect-wrap">
        <div class="inspect-top">
          <div class="inspect-art">${m.svg}</div>
          <div>
            <strong>${m.name}</strong>
            <div style="font-size:0.74rem; color:#fbbf24">⭐ Cấp ${m.level} · ${m.tribe} ${u.flying ? '· 🪽Bay' : ''}</div>
            <div style="font-size:0.72rem; color:#94a3b8">Phe: ${u.owner === 1 ? '🔵 P1' : '🔴 P2'} (${engine.players[u.owner].name})</div>
          </div>
        </div>
        <div class="inspect-stats">
          <span class="stat-pill">❤️ HP: ${u.hp}/${u.maxHp}</span>
          <span class="stat-pill">⚔️ ATK: ${engine.getUnitAtk(u)}</span>
          <span class="stat-pill">🛡️ DEF: ${u.def}</span>
        </div>
        ${statusTags.length ? `<div style="font-size:0.74rem; color:#fda4af; font-weight:700">${statusTags.join(' · ')}</div>` : ''}
        ${m.passiveDesc ? `<div style="font-size:0.75rem; color:#bae6fd">🔹 ${m.passiveDesc}</div>` : ''}
        ${m.magic ? `<div class="skill-box"><div style="margin-bottom:4px"><strong>✨ ${m.magic.name}:</strong> <span class="cost-crest-group">${costIconsHTML}</span></div>${m.magic.desc}</div>` : ''}
        ${m.trap ? `<div class="skill-box trap-box"><div style="margin-bottom:4px"><strong>⚡ ${m.trap.name}:</strong> <span class="cost-crest-group">${trapIconsHTML}</span></div>${m.trap.desc}</div>` : ''}
        <div style="font-size:0.68rem; color:#94a3b8">${probInfo ? `🎲 ${probInfo.label}` : ''}</div>
        <div class="faces-preview">${facesHtml}</div>
      </div>
    `;
  }

  function renderInspector() {
    el('unit-inspector').innerHTML = buildInspectorMarkup(UIState.inspectedEntity);
  }

  function renderBattleLog() {
    el('battle-log').innerHTML = engine.logs.slice(0, 22).map(item => `
      <div class="log-entry ${item.type}">[L${item.turn}] ${item.text}</div>
    `).join('');
  }

  function renderBoard() {
    const board = el('dungeon-board');
    board.style.gridTemplateColumns = `repeat(${engine.cols}, var(--cell-size))`;
    board.style.gridTemplateRows = `repeat(${engine.rows}, var(--cell-size))`;

    const previewMap = new Map();
    if (engine.phase === 'SUMMON' && UIState.placingDieUid && UIState.previewAnchor && isLocalHumanTurn()) {
      const { x: ax, y: ay } = UIState.previewAnchor;
      const chk = engine.canPlaceDungeon(
        engine.currentPlayer,
        ax,
        ay,
        UIState.netIndex,
        UIState.netRotation,
        UIState.netFlipped
      );
      chk.coords.forEach(([cx, cy]) => {
        previewMap.set(`${cx},${cy}`, {
          valid: chk.valid,
          isCenter: cx === ax && cy === ay
        });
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
            if (mInfo.canCast) {
              mInfo.targets.forEach(t => skillValidTargets.add(`${t.x},${t.y}`));
            }
          }
        } else {
          moveHighlights = engine.getReachableCells(selUnit.id);
          engine.getAttackTargets(selUnit.id).forEach(t => atkHighlights.add(`${t.x},${t.y}`));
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
        if (UIState.unfoldedCellsAnim.has(key)) classes.push('tile-unfold-anim');

        if (previewMap.has(key)) {
          const pv = previewMap.get(key);
          classes.push(pv.valid ? 'preview-valid' : 'preview-invalid');
          if (pv.isCenter) classes.push('preview-center');
        }

        if (skillRangeZone.has(key)) {
          classes.push('hl-skill-range');
          if (isTeleportZone) classes.push('teleport-zone');
        }
        if (skillValidTargets.has(key)) {
          classes.push(isTeleportZone ? 'hl-teleport' : 'hl-magic');
        }

        if (moveHighlights.has(key)) classes.push('hl-move');
        if (atkHighlights.has(key)) classes.push('hl-attack');

        const unit = engine.getUnitAt(x, y);
        const relic = engine.getRelicAt(x, y);
        const isCurrentTurnSkillReady = !!(
          unit &&
          engine.phase === 'ACTION' &&
          isLocalHumanTurn() &&
          unit.owner === engine.currentPlayer &&
          engine.getMagicInfo(unit.id).canCast
        );

        if (isCurrentTurnSkillReady) {
          classes.push('unit-skill-ready');
        }
        if (unit && unit.id === UIState.selectedUnitId) {
          classes.push('selected-unit');
        }

        let inner = '';
        if (gCell.isLord !== 0) {
          const lp = engine.players[gCell.isLord];
          const lc = window.DDM_DATA.CHARACTERS[lp.charId];
          inner = `
            <div class="board-entity ${gCell.isLord === 1 ? 'p1-unit' : 'p2-unit'}">
              <div class="unit-owner-ring"></div>
              <span class="lord-tile-crown">👑</span>
              ${lc.svg}
            </div>
          `;
        } else if (unit) {
          const m = window.DDM_DATA.MONSTER_DB[unit.monsterId];
          const hpPct = Math.max(0, Math.round((unit.hp / unit.maxHp) * 100));
          const statusIcons = `${unit.burnDmg > 0 ? '🔥' : ''}${unit.stunned ? '⛓️' : ''}`;
          inner = `
            <div class="board-entity ${unit.owner === 1 ? 'p1-unit' : 'p2-unit'} ${isCurrentTurnSkillReady ? 'skill-ready-entity' : ''}">
              <div class="unit-owner-ring"></div>
              <span class="unit-lv-badge">Lv.${m.level}</span>
              <span class="unit-faction-pip">${unit.owner === 1 ? 'P1' : 'P2'}</span>
              ${m.svg}
              ${statusIcons ? `<span class="unit-status-badges">${statusIcons}</span>` : ''}
              ${unit.flying ? '<span class="unit-fly-badge">🪽</span>' : ''}
              <div class="unit-hp-bar">
                <div class="unit-hp-fill ${hpPct <= 40 ? 'low' : ''}" style="width:${hpPct}%"></div>
              </div>
            </div>
          `;
        } else if (relic) {
          inner = `<div class="relic-entity" title="${relic.name}: ${relic.desc}">💎</div>`;
        }

        cellsHtml.push(`
          <div class="${classes.join(' ')}" data-x="${x}" data-y="${y}">
            ${inner}
          </div>
        `);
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

      cellEl.addEventListener('click', () => {
        handleCellTap(cx, cy);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', initSetupScreen);
})();
