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

  const UIState = {
    p1Universe: 'yugioh',
    p2Universe: 'yugioh',
    deckFilterUni: 'all',

    p1Char: 'yugi',
    p2Char: 'duke',
    mode: 'ai',          // 'ai' | 'pvp' | 'online'
    aiDifficulty: 'hard',
    boardType: 'compact',
    customDeck: [...window.DDM_DATA.CHARACTERS.yugi.defaultDeck],
    tempDeck: [],
    tempPoolSelection: [],

    zoomedIn: false,
    aiBusy: false,
    waitingRemote: false,

    // Summon / Dimension placement state
    placingDieUid: null,
    netIndex: 0,
    netRotation: 0,
    netFlipped: false,
    previewAnchor: null,
    unfoldedCellsAnim: new Set(),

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
    if (engine.mode === 'ai') return engine.currentPlayer === 1;
    if (engine.mode === 'online') return engine.currentPlayer === online.myPlayerId;
    return true; // local 2P PvP
  }

  // ==================== INITIALIZATION ====================
  function initSetupScreen() {
    renderUniverseTabs();
    renderCharacterSelectors();
    populateRulesCrestList();
    setupOnlineHandlers();

    // Mode buttons
    document.querySelectorAll('#mode-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.mode = btn.dataset.mode;
        document.querySelectorAll('#mode-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
        el('ai-diff-group').classList.toggle('hidden', UIState.mode !== 'ai');
        el('opponent-picker-wrap').classList.toggle('hidden', UIState.mode === 'online');
        el('btn-start-game').textContent = UIState.mode === 'online'
          ? '🌐 MỞ PHÒNG ĐẤU ONLINE!'
          : '⚔️ KHAI MỞ ĐẤU TRƯỜNG!';
      });
    });

    // AI Difficulty buttons
    document.querySelectorAll('#diff-select .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.aiDifficulty = btn.dataset.diff;
        document.querySelectorAll('#diff-select .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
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
      UIState.tempDeck = [...window.DDM_DATA.CHARACTERS[UIState.p1Char].defaultDeck];
      renderDeckBuilder();
    });
    el('btn-save-deck').addEventListener('click', () => {
      if (UIState.tempDeck.length !== 12) return;
      window.SFX.click();
      UIState.customDeck = [...UIState.tempDeck];
      el('p1-deck-label').textContent = `Túi Xúc Xắc: 12/12 viên (Đã tùy chỉnh)`;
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
      updateBoardCellSize();
    });

    const exitHomeHandler = () => {
      window.SFX.click();
      returnToHome();
    };
    el('btn-exit-home').addEventListener('click', exitHomeHandler);
    el('btn-desk-home').addEventListener('click', exitHomeHandler);

    // Gameover buttons
    el('btn-rematch').addEventListener('click', () => {
      el('gameover-modal').classList.add('hidden');
      if (engine.mode === 'online') {
        if (online.role === 'host') {
          startOnlineMatchAsHost(UIState.p2Char, engine.players[2].pool.map(d => d.monsterId));
        } else {
          online.send({ type: 'REQUEST_REMATCH' });
        }
      } else {
        window.SFX.dimensionUnfold();
        startLocalMatch();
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

    // Dimension Toolbar
    el('btn-net-shape').addEventListener('click', () => {
      window.SFX.click();
      UIState.netIndex = (UIState.netIndex + 1) % window.DDM_DATA.CUBE_NETS.length;
      renderDimensionToolbar();
      renderBoard();
    });
    el('btn-net-rotate').addEventListener('click', () => {
      window.SFX.click();
      UIState.netRotation = (UIState.netRotation + 1) % 4;
      renderBoard();
    });
    el('btn-net-flip').addEventListener('click', () => {
      window.SFX.click();
      UIState.netFlipped = !UIState.netFlipped;
      renderBoard();
    });
    el('btn-net-confirm').addEventListener('click', () => confirmDungeonPlacement());
    el('btn-net-skip').addEventListener('click', () => {
      window.SFX.click();
      UIState.placingDieUid = null;
      UIState.previewAnchor = null;
      engine.skipSummon();
      if (engine.mode === 'online') online.send({ type: 'SUMMON_SKIP' });
      renderAll();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (!el('game-screen').classList.contains('active') || !isLocalHumanTurn()) return;
      if (engine.phase === 'SUMMON' && UIState.placingDieUid) {
        if (e.key === 'r' || e.key === 'R') {
          UIState.netRotation = (UIState.netRotation + 1) % 4;
          window.SFX.click();
          renderBoard();
        } else if (e.key === 'f' || e.key === 'F') {
          UIState.netFlipped = !UIState.netFlipped;
          window.SFX.click();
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

    // Auto-detect ?room=XXXXXX invite URL!
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      UIState.mode = 'online';
      document.querySelectorAll('#mode-select .seg-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.mode === 'online');
      });
      el('ai-diff-group').classList.add('hidden');
      el('opponent-picker-wrap').classList.add('hidden');
      el('btn-start-game').textContent = '🌐 MỞ PHÒNG ĐẤU ONLINE!';
      el('input-join-code').value = roomParam.toUpperCase();
      el('online-modal').classList.remove('hidden');
    }
  }

  // ==================== STORY UNIVERSE TABS & CHARACTER SELECTORS ====================
  function renderUniverseTabs() {
    const unis = Object.values(window.DDM_DATA.UNIVERSES);

    el('p1-universe-tabs').innerHTML = unis.map(u => `
      <button type="button" class="uni-tab ${UIState.p1Universe === u.id ? 'active' : ''}" data-uni="${u.id}">
        ${u.name}
      </button>
    `).join('');

    el('p2-universe-tabs').innerHTML = unis.map(u => `
      <button type="button" class="uni-tab ${UIState.p2Universe === u.id ? 'active' : ''}" data-uni="${u.id}">
        ${u.name}
      </button>
    `).join('');

    el('p1-universe-tabs').querySelectorAll('.uni-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.p1Universe = btn.dataset.uni;
        const firstChar = Object.values(window.DDM_DATA.CHARACTERS).find(c => c.universe === UIState.p1Universe);
        if (firstChar) {
          UIState.p1Char = firstChar.id;
          UIState.customDeck = [...firstChar.defaultDeck];
          el('p1-deck-label').textContent = `Túi Xúc Xắc: 12/12 viên (${firstChar.name})`;
        }
        renderUniverseTabs();
        renderCharacterSelectors();
      });
    });

    el('p2-universe-tabs').querySelectorAll('.uni-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        UIState.p2Universe = btn.dataset.uni;
        const firstChar = Object.values(window.DDM_DATA.CHARACTERS).find(c => c.universe === UIState.p2Universe);
        if (firstChar) {
          UIState.p2Char = firstChar.id;
        }
        renderUniverseTabs();
        renderCharacterSelectors();
      });
    });
  }

  function renderCharacterSelectors() {
    const p1Chars = Object.values(window.DDM_DATA.CHARACTERS).filter(c => c.universe === UIState.p1Universe);
    const p2Chars = Object.values(window.DDM_DATA.CHARACTERS).filter(c => c.universe === UIState.p2Universe);

    el('p1-char-list').style.gridTemplateColumns = `repeat(${Math.max(2, p1Chars.length)}, 1fr)`;
    el('p2-char-list').style.gridTemplateColumns = `repeat(${Math.max(2, p2Chars.length)}, 1fr)`;

    el('p1-char-list').innerHTML = p1Chars.map(c => `
      <div class="char-option ${UIState.p1Char === c.id ? 'selected' : ''}" data-char="${c.id}">
        <div class="char-svg-wrap">${c.svg}</div>
        <strong>${c.name}</strong>
        <small>${c.title}</small>
      </div>
    `).join('');

    el('p2-char-list').innerHTML = p2Chars.map(c => `
      <div class="char-option ${UIState.p2Char === c.id ? 'selected' : ''}" data-char="${c.id}">
        <div class="char-svg-wrap">${c.svg}</div>
        <strong>${c.name}</strong>
      </div>
    `).join('');

    el('p1-char-list').querySelectorAll('.char-option').forEach(node => {
      node.addEventListener('click', () => {
        window.SFX.click();
        UIState.p1Char = node.dataset.char;
        UIState.customDeck = [...window.DDM_DATA.CHARACTERS[UIState.p1Char].defaultDeck];
        el('p1-deck-label').textContent = `Túi Xúc Xắc: 12/12 viên (${window.DDM_DATA.CHARACTERS[UIState.p1Char].name})`;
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

  // ==================== DECK BUILDER (WITH UNIVERSE FILTER) ====================
  function openDeckBuilder() {
    UIState.tempDeck = [...UIState.customDeck];
    UIState.deckFilterUni = UIState.p1Universe;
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
      { id: 'all', name: '🌟 Tất Cả Vũ Trụ' },
      { id: 'yugioh', name: '🎴 Yu-Gi-Oh!' },
      { id: 'naruto', name: '🍥 Naruto' }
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

    const monsters = Object.values(window.DDM_DATA.MONSTER_DB).filter(
      m => UIState.deckFilterUni === 'all' || m.universe === UIState.deckFilterUni
    );

    el('catalog-grid').innerHTML = monsters.map(m => {
      const countInDeck = UIState.tempDeck.filter(id => id === m.id).length;
      const maxed = countInDeck >= 3 || UIState.tempDeck.length >= 12;
      const costStr = m.magic ? ` · ${window.DDM_DATA.formatSkillCostsText(m.magic.costs)}` : '';
      return `
        <div class="pool-item ${maxed ? 'used' : ''}" data-mid="${m.id}">
          <div class="pool-item-top">
            <div class="pool-item-art">${m.svg}</div>
            <div class="pool-item-meta">
              <strong>${m.name}</strong>
              <small>⭐ Lv.${m.level} (${countInDeck}/3)${costStr}</small>
            </div>
          </div>
          <div class="pool-item-stats">❤️${m.hp} ⚔️${m.atk} 🛡️${m.def}${m.flying ? ' 🪽' : ''}</div>
        </div>
      `;
    }).join('');

    el('catalog-grid').querySelectorAll('.pool-item').forEach(card => {
      card.addEventListener('click', () => {
        const mid = card.dataset.mid;
        const count = UIState.tempDeck.filter(id => id === mid).length;
        if (count >= 3 || UIState.tempDeck.length >= 12) return;
        window.SFX.click();
        UIState.tempDeck.push(mid);
        renderDeckBuilder();
      });
    });
  }

  // ==================== ONLINE P2P MULTIPLAYER HANDLERS ====================
  function setupOnlineHandlers() {
    el('btn-close-online').addEventListener('click', () => {
      el('online-modal').classList.add('hidden');
    });

    online.onStatusChange = (msg) => {
      el('online-status-msg').textContent = msg;
    };

    online.onDisconnect = () => {
      if (el('game-screen').classList.contains('active') && engine.mode === 'online') {
        engine.addLog('⚠️ Đối thủ đã mất kết nối khỏi phòng Online!', 'alert');
        renderBattleLog();
        alert('Đối thủ đã rời phòng hoặc mất kết nối mạng!');
        returnToHome();
      }
    };

    el('btn-host-room').addEventListener('click', async () => {
      window.SFX.init();
      window.SFX.click();
      el('btn-host-room').disabled = true;
      el('online-status-msg').textContent = 'Đang khởi tạo phòng đấu trên máy chủ tín hiệu...';
      try {
        const code = await online.hostRoom();
        el('host-room-panel').classList.remove('hidden');
        el('online-room-code').textContent = code;
      } catch (err) {
        el('online-status-msg').textContent = err.message;
      } finally {
        el('btn-host-room').disabled = false;
      }
    });

    el('btn-copy-invite').addEventListener('click', async () => {
      if (!online.roomCode) return;
      const url = `${window.location.origin}${window.location.pathname}?room=${online.roomCode}`;
      try {
        await navigator.clipboard.writeText(url);
        el('btn-copy-invite').textContent = '✅ Đã Sao Chép Link Mời!';
        setTimeout(() => { el('btn-copy-invite').textContent = '📋 Sao Chép Link Mời Bạn Bè'; }, 2200);
      } catch (_) {
        prompt('Sao chép đường link này gửi cho bạn bè:', url);
      }
    });

    el('btn-join-room').addEventListener('click', async () => {
      window.SFX.init();
      window.SFX.click();
      const code = el('input-join-code').value;
      el('btn-join-room').disabled = true;
      try {
        await online.joinRoom(code);
        // Send Guest character & deck to Host!
        online.send({
          type: 'GUEST_READY',
          charId: UIState.p1Char,
          deck: UIState.customDeck
        });
      } catch (err) {
        el('online-status-msg').textContent = err.message;
      } finally {
        el('btn-join-room').disabled = false;
      }
    });

    online.onMessage = async (msg) => {
      await handleOnlineMessage(msg);
    };
  }

  function startOnlineMatchAsHost(guestCharId, guestDeck) {
    UIState.p2Char = guestCharId;
    const config = {
      mode: 'online',
      boardType: UIState.boardType,
      p1Char: UIState.p1Char,
      p2Char: guestCharId,
      p1Deck: UIState.customDeck,
      p2Deck: guestDeck
    };
    online.send({ type: 'START_MATCH', config });
    launchArenaWithConfig(config);
  }

  async function handleOnlineMessage(msg) {
    if (!msg || !msg.type) return;

    switch (msg.type) {
      case 'GUEST_READY':
        if (online.role === 'host') {
          startOnlineMatchAsHost(msg.charId, msg.deck);
        }
        break;

      case 'REQUEST_REMATCH':
        if (online.role === 'host') {
          el('gameover-modal').classList.add('hidden');
          startOnlineMatchAsHost(UIState.p2Char, engine.players[2].pool.map(d => d.monsterId));
        }
        break;

      case 'START_MATCH':
        el('gameover-modal').classList.add('hidden');
        launchArenaWithConfig(msg.config);
        break;

      case 'PICK_DICE':
        engine.players[engine.currentPlayer].selectedDiceUids = msg.selectedDiceUids;
        renderAll();
        break;

      case 'ROLL_DICE':
        engine.players[engine.currentPlayer].selectedDiceUids = msg.selectedDiceUids;
        const rollData = engine.rollSelectedDice(msg.faceIndices);
        await play3DDiceRollModal(rollData, true);
        renderAll();
        break;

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

      case 'MOVE_UNIT':
        if (engine.moveUnit(msg.unitId, msg.x, msg.y).ok) {
          window.SFX.step();
          renderAll();
        }
        break;

      case 'CAST_MAGIC': {
        const mRes = engine.castUnitMagic(msg.unitId, msg.x, msg.y, msg.forcedBonus);
        if (mRes.ok) {
          await presentSkillEffectsAndCutin(mRes);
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
        // Opponent is attacking OUR monster -> check if we can react with Shield or Trap!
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
        renderAll();
        break;
    }
  }

  // ==================== START & LAUNCH ARENA ====================
  function startLocalMatch() {
    launchArenaWithConfig({
      mode: UIState.mode,
      aiDifficulty: UIState.aiDifficulty,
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

    requestAnimationFrame(() => {
      updateBoardCellSize();
      renderAll();
    });
  }

  function returnToHome() {
    UIState.aiBusy = false;
    UIState.waitingRemote = false;
    window.SFX.stopBGM();
    if (engine.mode === 'online') {
      online.cleanup();
    }
    el('game-screen').classList.remove('active');
    el('setup-screen').classList.add('active');
  }

  function updateBoardCellSize() {
    const viewport = el('board-viewport');
    if (!viewport) return;

    if (UIState.zoomedIn) {
      document.documentElement.style.setProperty('--cell-size', '42px');
      return;
    }

    const vw = viewport.clientWidth - 22;
    const vh = viewport.clientHeight - 22;
    const gapTotalX = (engine.cols - 1) * 2 + 16;
    const gapTotalY = (engine.rows - 1) * 2 + 16;

    const maxCellW = Math.floor((vw - gapTotalX) / engine.cols);
    const maxCellH = Math.floor((vh - gapTotalY) / engine.rows);
    const optimal = Math.max(21, Math.min(44, Math.min(maxCellW, maxCellH)));

    document.documentElement.style.setProperty('--cell-size', `${optimal}px`);
  }

  // ==================== 2-MONSTER ACTION CUT-IN CINEMATICS ====================
  function showCutinOverlay({ theme = 'DARK_MAGIC', bannerText, leftHtml, leftAnim, fxHtml, rightHtml, rightAnim, resultText, duration = 1450 }) {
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

      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        UIState.cutinSkipFn = null;
        backdrop.classList.add('hidden');
        resolve();
      };

      UIState.cutinSkipFn = finish;
      setTimeout(finish, duration);
    });
  }

  function buildFighterCard(unitSnap, customSub = '') {
    if (!unitSnap) {
      return `<div class="cf-art" style="opacity:0.25">✨</div><div class="cf-name">Không Gian</div>`;
    }
    const m = window.DDM_DATA.MONSTER_DB[unitSnap.monsterId];
    const atk = unitSnap.currentAtk ?? unitSnap.baseAtk;
    return `
      <div class="cf-art">${m.svg}</div>
      <div class="cf-name">${m.name}</div>
      <div class="cf-stat">${customSub || `❤️${unitSnap.hp} · ⚔️${atk} · 🛡️${unitSnap.def}`}</div>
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
    let summary = `Sát thương gây ra: -${res.defenderDmg} HP!`;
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

    await showCutinOverlay({
      theme,
      bannerText: '⚔️ QUÁI THÚ GIAO CHIẾN!',
      leftHtml: buildFighterCard(res.attackerSnapshot),
      leftAnim: 'anim-lunge',
      fxHtml,
      rightHtml: buildFighterCard(res.defenderSnapshot),
      rightAnim,
      resultText: summary,
      duration: 1450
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
      rightHtml = buildFighterCard(res.targetSnapshot);
      summary = `💥 Gây -${res.primaryDmg || 25} HP${res.statusNote ? ` · Hiệu ứng: ${res.statusNote}` : ''}${res.hits.length > 1 ? ` (Nổ lan ${res.hits.length} mục tiêu!)` : ''}!`;
    }

    await showCutinOverlay({
      theme: res.fxStyle || 'DARK_MAGIC',
      bannerText: `✨ TUYỆT KỸ: ${res.skillName.toUpperCase()}!`,
      leftHtml: buildFighterCard(res.casterSnapshot),
      leftAnim,
      fxHtml: fxIcons[res.fxStyle] || fxIcons.DARK_MAGIC,
      rightHtml,
      rightAnim,
      resultText: summary,
      duration: 1500
    });

    if (res.hits && res.hits.length > 0) {
      shakeBoard();
      res.hits.forEach(h => spawnFloatingText(h.x, h.y, `✨ -${h.dmg} HP`, '#d8b4fe'));
    } else if (res.buff) {
      spawnFloatingText(res.casterPos.x, res.casterPos.y, `✨ +${res.buff} ATK!`, '#fde047');
    } else if (res.casterPos) {
      spawnFloatingText(res.casterPos.x, res.casterPos.y, `🌀 WARP!`, '#2dd4bf');
    }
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
        window.SFX.click();
        el('dice-modal').classList.add('hidden');
        engine.skipSummon();
        if (engine.mode === 'online') online.send({ type: 'SUMMON_SKIP' });
        renderAll();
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
    UIState.unfoldedCellsAnim = new Set(res.coords.map(([cx, cy]) => `${cx},${cy}`));
    UIState.placingDieUid = null;
    UIState.previewAnchor = null;
    UIState.selectedUnitId = res.unit.id;
    UIState.inspectedEntity = { type: 'UNIT', data: res.unit };

    renderAll();
    setTimeout(() => UIState.unfoldedCellsAnim.clear(), 500);
  }

  // ==================== BOARD TAP / CLICK HANDLER ====================
  async function handleCellTap(x, y) {
    if (engine.phase === 'GAMEOVER') return;

    // Allow inspecting units even when not our turn!
    if (!isLocalHumanTurn()) {
      const u = engine.getUnitAt(x, y);
      const g = engine.grid[y][x];
      if (u) {
        UIState.inspectedEntity = { type: 'UNIT', data: u };
        renderInspector();
      } else if (g.isLord !== 0) {
        UIState.inspectedEntity = { type: 'LORD', playerId: g.isLord };
        renderInspector();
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
              UIState.inspectedEntity = { type: 'UNIT', data: selUnit };
              renderAll();
            }
            return;
          }
        }
      }
    }

    // 3. Select / Inspect entity
    UIState.actionSubMode = 'DEFAULT';
    if (clickedUnit) {
      window.SFX.click();
      UIState.inspectedEntity = { type: 'UNIT', data: clickedUnit };
      if (clickedUnit.owner === engine.currentPlayer && engine.phase === 'ACTION') {
        UIState.selectedUnitId = clickedUnit.id;
      } else {
        UIState.selectedUnitId = null;
      }
      renderAll();
    } else if (cellObj.isLord !== 0) {
      window.SFX.click();
      UIState.selectedUnitId = null;
      UIState.inspectedEntity = { type: 'LORD', playerId: cellObj.isLord };
      renderAll();
    } else {
      UIState.selectedUnitId = null;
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

      el('reaction-title').textContent = `${defPlayer.name}: [${defM.name}] đang bị [${atkM.name}] tấn công!`;
      el('reaction-combat-preview').innerHTML = `
        <div class="combatant-col">
          <div class="c-art">${atkM.svg}</div>
          <strong>${atkM.name}</strong>
          <span style="color:#f87171">⚔️ ATK: ${opts.atkVal}</span>
        </div>
        <div class="vs-sword">⚡⚔️</div>
        <div class="combatant-col">
          <div class="c-art">${defM.svg}</div>
          <strong>${defM.name}</strong>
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
    if (engine.mode === 'ai' && defender.owner === 2) {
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
    }
    renderAll();

    if (engine.mode === 'ai' && engine.currentPlayer === 2 && engine.phase !== 'GAMEOVER') {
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

    // 3. Evaluate Lord Threat to assign Home Defenders if needed!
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
    const winnerPlayer = engine.players[engine.winner];
    const charObj = window.DDM_DATA.CHARACTERS[winnerPlayer.charId];

    let humanWon = true;
    if (engine.mode === 'ai') humanWon = engine.winner === 1;
    else if (engine.mode === 'online') humanWon = engine.winner === online.myPlayerId;

    if (humanWon) {
      window.SFX.victory();
      el('gameover-icon').textContent = '🏆';
      el('gameover-title').textContent = engine.mode === 'pvp'
        ? `${winnerPlayer.name.toUpperCase()} CHIẾN THẮNG!`
        : 'CHIẾN THẮNG HUY HOÀNG!';
      el('gameover-subtitle').textContent = `Đã công phá hoàn toàn 3 Trái Tim Chúa Tể đối phương sau ${engine.turnNumber} lượt!`;
    } else {
      window.SFX.defeat();
      el('gameover-icon').textContent = '💀';
      el('gameover-title').textContent = 'THẤT BẠI ĐÁNG TIẾC!';
      el('gameover-subtitle').textContent = `${winnerPlayer.name} đã đánh gục 3 Trái Tim Chúa Tể của bạn!`;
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
    return order.map(k => `
      <div class="crest-chip" title="Ấn ${window.DDM_DATA.CRESTS[k].name}">
        ${window.DDM_DATA.getCrestSVG(k, 1, 1)}
        <span class="crest-val">${crestsObj[k]}</span>
        <span class="crest-lbl">${window.DDM_DATA.CRESTS[k].short}</span>
      </div>
    `).join('');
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

    el('desk-p2-avatar').innerHTML = topChar.svg;
    el('desk-p2-badge').textContent = engine.mode === 'ai'
      ? `AI (${UIState.aiDifficulty.toUpperCase()})`
      : (engine.mode === 'online' ? 'ĐỐI THỦ ONLINE' : `NGƯỜI CHƠI ${topPlayer.id}`);
    el('desk-p2-name').textContent = topPlayer.name;
    el('desk-p2-hearts').textContent = formatHearts(topPlayer.hearts);
    el('desk-p2-crests').innerHTML = renderCrestChips(topPlayer.crests);

    // Bottom / Right Player HUD
    el('hud-p1-avatar').innerHTML = botChar.svg;
    el('hud-p1-name').textContent = engine.mode === 'pvp' ? `P${bottomPlayer.id}: ${bottomPlayer.name}` : bottomPlayer.name;
    el('hud-p1-hearts').textContent = formatHearts(bottomPlayer.hearts);
    el('hud-p1-crests').innerHTML = renderCrestChips(bottomPlayer.crests);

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

    el('dim-monster-name').textContent = m ? `🧩 Triệu hồi: ${m.name} (${net.name})` : 'Triệu hồi';
    el('btn-net-shape').textContent = `🧩 Hình (${UIState.netIndex + 1}/${window.DDM_DATA.CUBE_NETS.length})`;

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

  function renderUnitActionToolbar() {
    const bar = el('unit-action-bar');
    const strip = el('mobile-unit-strip');

    if (engine.phase !== 'ACTION' || !UIState.selectedUnitId || !isLocalHumanTurn()) {
      bar.classList.add('hidden');
      strip.classList.add('hidden');
      return;
    }

    const u = engine.getUnitById(UIState.selectedUnitId);
    if (!u || u.owner !== engine.currentPlayer) {
      bar.classList.add('hidden');
      strip.classList.add('hidden');
      return;
    }

    const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
    const mInfo = engine.getMagicInfo(u.id);

    if (window.innerWidth < 960) {
      strip.classList.remove('hidden');
      strip.innerHTML = `
        <span><strong>${m.name}</strong> · ❤️${u.hp}/${u.maxHp} · ⚔️${engine.getUnitAtk(u)} · 🛡️${u.def}</span>
        <button type="button" class="btn btn-xs btn-outline" id="btn-strip-detail">🔍 Chi Tiết</button>
      `;
      el('btn-strip-detail').onclick = () => {
        el('inspect-modal-body').innerHTML = buildInspectorMarkup({ type: 'UNIT', data: u });
        el('inspect-modal').classList.remove('hidden');
      };
    } else {
      strip.classList.add('hidden');
    }

    const buttons = [];
    if (m.magic) {
      const costBadge = window.DDM_DATA.formatSkillCostsText(m.magic.costs);
      const isSkillView = UIState.actionSubMode === 'MAGIC';
      const cdLabel = u.cooldownLeft > 0 ? ` [⏳${u.cooldownLeft}]` : '';

      // Button 1: Toggle Skill Range View OR Target Mode (ALWAYS clickable so user can inspect castable range anytime!)
      buttons.push(`
        <button type="button" class="btn btn-sm ${isSkillView ? 'btn-gold' : 'btn-cyber'}" id="btn-act-magic">
          🎯 ${m.magic.name} (${costBadge})${cdLabel}
        </button>
      `);

      // If it's a SELF skill (Buff / Blast Orb) and ready to cast while viewing range, provide instant Fire button!
      if (mInfo.selfCast && mInfo.canCast) {
        buttons.push(`
          <button type="button" class="btn btn-sm btn-gold" id="btn-act-self-fire">
            ⚡ Kích Hoạt Ngay!
          </button>
        `);
      }
    }

    buttons.push(`
      <button type="button" class="btn btn-sm btn-outline" id="btn-act-cancel">
        Bỏ Chọn
      </button>
    `);

    let subHint = u.stunned
      ? '⛓️ Đang bị Trói Chân (không thể di chuyển lượt này)'
      : (u.attackedThisTurn ? 'Đã tấn công lượt này' : 'Chạm ô xanh để đi · Chạm ô đỏ để chém');

    if (UIState.actionSubMode === 'MAGIC' && m.magic) {
      subHint = mInfo.canCast
        ? (mInfo.selfCast ? 'Bấm [⚡ Kích Hoạt Ngay] để tung tuyệt kỹ!' : 'Chạm vào mục tiêu sáng rực trong vùng nét đứt để khai hỏa!')
        : `Chưa thể tung chiêu: ${mInfo.missingReasons.length ? mInfo.missingReasons.join(', ') : 'Chưa có mục tiêu hợp lệ trong vùng tầm chiêu'}`;
    }

    bar.innerHTML = `
      <div class="toolbar-info">
        <span>⚔️ ${m.name} (ATK ${engine.getUnitAtk(u)} / DEF ${u.def})</span>
        <small>${subHint}</small>
      </div>
      <div class="toolbar-buttons">${buttons.join('')}</div>
    `;
    bar.classList.remove('hidden');

    const magicBtn = el('btn-act-magic');
    if (magicBtn) {
      magicBtn.onclick = () => {
        window.SFX.click();
        UIState.actionSubMode = UIState.actionSubMode === 'MAGIC' ? 'DEFAULT' : 'MAGIC';
        renderAll();
      };
    }

    const selfFireBtn = el('btn-act-self-fire');
    if (selfFireBtn) {
      selfFireBtn.onclick = async () => {
        await executeMagicAction(u.id, u.x, u.y);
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
        </div>
      `;
    }

    const u = engine.getUnitById(entity.data.id) || entity.data;
    const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
    const facesHtml = m.faces.map(f => `<div class="face-mini">${window.DDM_DATA.getCrestSVG(f.type, f.mult, m.level)}</div>`).join('');

    const statusTags = [];
    if (u.burnDmg > 0) statusTags.push(`🔥 Bỏng (-${u.burnDmg} HP)`);
    if (u.stunned) statusTags.push(`⛓️ Trói Chân`);
    if (u.cooldownLeft > 0) statusTags.push(`⏳ Hồi chiêu: ${u.cooldownLeft} lượt`);

    const costLabel = m.magic ? window.DDM_DATA.formatSkillCostsText(m.magic.costs) : '';

    return `
      <div class="inspect-wrap">
        <div class="inspect-top">
          <div class="inspect-art">${m.svg}</div>
          <div>
            <strong>${m.name}</strong>
            <div style="font-size:0.74rem; color:#fbbf24">⭐ Cấp ${m.level} · ${m.tribe} ${u.flying ? '· 🪽Bay' : ''}</div>
            <div style="font-size:0.72rem; color:#94a3b8">Chủ sở hữu: ${engine.players[u.owner].name}</div>
          </div>
        </div>
        <div class="inspect-stats">
          <span class="stat-pill">❤️ HP: ${u.hp}/${u.maxHp}</span>
          <span class="stat-pill">⚔️ ATK: ${engine.getUnitAtk(u)}</span>
          <span class="stat-pill">🛡️ DEF: ${u.def}</span>
        </div>
        ${statusTags.length ? `<div style="font-size:0.74rem; color:#fda4af; font-weight:700">${statusTags.join(' · ')}</div>` : ''}
        ${m.passiveDesc ? `<div style="font-size:0.75rem; color:#bae6fd">🔹 ${m.passiveDesc}</div>` : ''}
        ${m.magic ? `<div class="skill-box"><strong>✨ ${m.magic.name} [${costLabel}]:</strong> ${m.magic.desc}</div>` : ''}
        ${m.trap ? `<div class="skill-box trap-box"><strong>⚡ ${m.trap.name} [${m.trap.cost}⚡]:</strong> ${m.trap.desc}</div>` : ''}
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
        if (unit && unit.id === UIState.selectedUnitId) {
          classes.push('selected-unit');
        }

        let inner = '';
        if (gCell.isLord !== 0) {
          const lp = engine.players[gCell.isLord];
          const lc = window.DDM_DATA.CHARACTERS[lp.charId];
          inner = `
            <div class="board-entity ${gCell.isLord === 1 ? 'p1-unit' : 'p2-unit'}">
              <span class="lord-tile-crown">👑</span>
              ${lc.svg}
            </div>
          `;
        } else if (unit) {
          const m = window.DDM_DATA.MONSTER_DB[unit.monsterId];
          const hpPct = Math.max(0, Math.round((unit.hp / unit.maxHp) * 100));
          const statusIcons = `${unit.burnDmg > 0 ? '🔥' : ''}${unit.stunned ? '⛓️' : ''}`;
          inner = `
            <div class="board-entity ${unit.owner === 1 ? 'p1-unit' : 'p2-unit'}">
              <div class="unit-owner-ring"></div>
              ${m.svg}
              ${statusIcons ? `<span class="unit-status-badges">${statusIcons}</span>` : ''}
              ${unit.flying ? '<span class="unit-fly-badge">🪽</span>' : ''}
              <div class="unit-hp-bar">
                <div class="unit-hp-fill ${hpPct <= 40 ? 'low' : ''}" style="width:${hpPct}%"></div>
              </div>
            </div>
          `;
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
