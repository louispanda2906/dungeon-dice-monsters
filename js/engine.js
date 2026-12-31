/**
 * Dungeon Dice Monsters v4.0 - Core Game Engine
 * Features:
 * - Crypto Unbiased Fair-Bag 6-Face Dice Roller (eliminates consecutive summon-only streaks in Online & Offline)
 * - Explicit Normal Attack Info (getNormalAttackInfo) for manual Normal Attack vs Skill choice
 * - Multi-Crest Skill Requirements, Cooldowns, Teleport / Warp / Rinnegan Swap, Burn & Stun Statuses
 * - 3-Tier Ruleset (Easy / Normal / Hard) & 10 Monster Lords (Bleach removed)
 */

class DDMEngine {
  constructor() {
    this.cols = 11;
    this.rows = 15;
    this.mode = 'ai'; // 'ai' | 'campaign' | 'pvp' | 'online'
    this.aiDifficulty = 'hard';
    this.ruleTier = 'hard';
    this.maxCrest = window.DDM_DATA ? (window.DDM_DATA.MAX_CREST_CAP || 10) : 10;
    this.turnNumber = 1;
    this.currentPlayer = 1;
    this.phase = 'ROLL'; // 'ROLL' | 'SUMMON' | 'ACTION' | 'GAMEOVER'
    this.winner = null;

    this.grid = [];
    this.units = [];
    this.relics = [];
    this.nextUnitId = 1;

    this.players = { 1: null, 2: null };
    this.lastRoll = null;
    this.logs = [];
  }

  getSecureRandomInt(max) {
    if (max <= 1) return 0;
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / max) * max;
      let val = 0;
      do {
        window.crypto.getRandomValues(arr);
        val = arr[0];
      } while (val >= limit);
      return val % max;
    }
    return Math.floor(Math.random() * max);
  }

  drawFairFaceIndex(dieObj) {
    if (!Array.isArray(dieObj.faceBag) || dieObj.faceBag.length === 0) {
      // Refill 6-face bag [0..5] and Fisher-Yates shuffle with Crypto RNG
      // Guarantees exact 1/6 distribution per face and prevents broken summon-only streaks!
      const bag = [0, 1, 2, 3, 4, 5];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = this.getSecureRandomInt(i + 1);
        const tmp = bag[i];
        bag[i] = bag[j];
        bag[j] = tmp;
      }
      dieObj.faceBag = bag;
    }
    return dieObj.faceBag.pop();
  }

  addCrest(playerObj, crestType, amount) {
    const cap = window.DDM_DATA.MAX_CREST_CAP || 10;
    playerObj.crests[crestType] = Math.min(cap, (playerObj.crests[crestType] || 0) + amount);
  }

  getEffectiveSkillCosts(rawCosts) {
    if (!rawCosts) return {};
    if (this.ruleTier === 'easy') {
      const entries = Object.entries(rawCosts);
      if (entries.length === 0) return {};
      const [primaryKey, primaryVal] = entries[0];
      return { [primaryKey]: Math.min(2, primaryVal) };
    }
    return { ...rawCosts };
  }

  initGame({
    mode = 'ai',
    aiDifficulty = 'hard',
    ruleTier = null,
    boardType = 'classic',
    p1Char = 'yugi',
    p2Char = 'duke',
    p1Name = '',
    p2Name = '',
    p1Deck = null,
    p2Deck = null,
    relicSeed = null,
    firstPlayer = null
  }) {
    this.mode = mode;
    this.aiDifficulty = aiDifficulty === 'godlike' ? 'hard' : aiDifficulty;
    this.ruleTier = ruleTier || ((mode === 'ai' || mode === 'campaign') ? this.aiDifficulty : 'hard');
    this.maxCrest = window.DDM_DATA.MAX_CREST_CAP || 10;

    // Standardized 13 x 19 classic dungeon board (11x15 removed in v6.0)
    this.cols = 13;
    this.rows = 19;

    this.turnNumber = 1;
    this.currentPlayer = (firstPlayer === 1 || firstPlayer === 2)
      ? firstPlayer
      : (mode === 'tutorial' ? 1 : (Math.random() < 0.5 ? 1 : 2));
    this.phase = 'ROLL';
    this.winner = null;
    this.units = [];
    this.relics = [];
    this.nextUnitId = 1;
    this.lastRoll = null;
    this.logs = [];

    const midX = Math.floor(this.cols / 2);
    const midY = Math.floor(this.rows / 2);

    this.grid = [];
    for (let y = 0; y < this.rows; y++) {
      const row = [];
      for (let x = 0; x < this.cols; x++) {
        row.push({ tileOwner: 0, isLord: 0 });
      }
      this.grid.push(row);
    }

    this.grid[0][midX] = { tileOwner: 2, isLord: 2 };
    this.grid[this.rows - 1][midX] = { tileOwner: 1, isLord: 1 };

    if (this.ruleTier !== 'easy') {
      const offset = relicSeed ? (relicSeed % 2) : 0;
      const leftX = Math.max(1, 2 + offset);
      const rightX = Math.min(this.cols - 2, this.cols - 1 - leftX);
      this.relics = [
        { id: 'relic_mid', x: midX, y: midY, type: 'OMNI_CREST', name: 'Pha Lê Ngàn Năm Trung Tâm', desc: 'Nhặt được nhận +1⚔️ Kiếm, +1✨ Phép & +1👟 Bước Chân!' },
        { id: 'relic_west', x: leftX, y: midY, type: 'HEAL_SHIELD', name: 'Thánh Tích Hộ Mệnh Tây', desc: 'Nhặt được nhận +2🛡️ Khiên, +1✨ Phép & hồi +10 HP cho người nhặt!' },
        { id: 'relic_east', x: rightX, y: midY, type: 'WAR_CHEST', name: 'Rương Chiến Thần Đông', desc: 'Nhặt được nhận +2⚔️ Kiếm & +1⚡ Bẫy!' }
      ];
    }

    const c1 = window.DDM_DATA.CHARACTERS[p1Char] || window.DDM_DATA.CHARACTERS.yugi;
    const c2 = window.DDM_DATA.CHARACTERS[p2Char] || window.DDM_DATA.CHARACTERS.duke;

    const sanitizeDeck = (deck, fallback) => {
      if (!Array.isArray(deck) || deck.length !== 12) return [...fallback];
      return deck.map((id, idx) => (window.DDM_DATA.MONSTER_DB[id] ? id : fallback[idx % fallback.length]));
    };

    const deck1Ids = sanitizeDeck(p1Deck, c1.defaultDeck);
    const deck2Ids = sanitizeDeck(p2Deck, c2.defaultDeck);

    this.players[1] = this.createPlayerState(1, c1, deck1Ids, midX, this.rows - 1, p1Name);
    this.players[2] = this.createPlayerState(2, c2, deck2Ids, midX, 0, p2Name);

    if (this.ruleTier === 'easy') {
      this.players[1].crests.MOVE = 1;
      this.players[1].crests.MAGIC = 1;
    }

    this.players[2].crests.DEF = 1;

    this.autoSelectThreeDice(1, false);
    this.autoSelectThreeDice(2, false);

    if (this.mode === 'tutorial') {
      // Clean empty board: NO pre-placed units and NO pre-built tunnels on either side!
      this.players[2].hearts = 1;
      this.players[1].crests = { MOVE: 8, ATK: 3, DEF: 1, MAGIC: 2, TRAP: 0 };
      this.players[2].crests = { MOVE: 0, ATK: 0, DEF: 0, MAGIC: 0, TRAP: 0 };

      // Select 3 Lv.1 dice for Player 1 and Player 2 so Turn 1 rolls guarantee 2x SUMMON ⭐!
      [1, 2].forEach(pid => {
        const lv1 = this.players[pid].pool
          .filter(d => {
            const m = window.DDM_DATA.MONSTER_DB[d.monsterId];
            return m && m.level === 1;
          })
          .slice(0, 3)
          .map(d => d.uid);
        if (lv1.length === 3) {
          this.players[pid].selectedDiceUids = lv1;
        }
      });

      this.addLog('🎓 Bắt đầu Hướng Dẫn Chơi từ bàn cờ trống! Làm theo khung hướng dẫn phía trên bàn cờ.', 'alert');
      return;
    }

    const ruleNames = { easy: 'Luật Tập Sự', normal: 'Luật Cao Thủ', hard: 'Luật Vua Trò Chơi' };
    this.addLog(`⚡ Khai cuộc [${ruleNames[this.ruleTier]}]! ${this.players[1].name} đối đầu ${this.players[2].name}!`, 'alert');
  }

  ensureTutorialBridgeConnected() {
    if (this.mode !== 'tutorial') return;
    const midX = Math.floor(this.cols / 2);
    for (let y = 1; y <= this.rows - 2; y++) {
      if (this.grid[y][midX].tileOwner === 0) {
        this.grid[y][midX].tileOwner = 1;
      }
    }
  }

  createPlayerState(id, charData, deckIds, lordX, lordY, customName = '') {
    const pool = deckIds.map((mId, idx) => ({
      uid: `p${id}_d${idx + 1}`,
      monsterId: mId,
      used: false,
      faceBag: []
    }));

    return {
      id,
      charId: charData.id,
      name: customName ? String(customName).trim() : charData.name,
      charTitle: charData.name,
      hearts: 3,
      lordX,
      lordY,
      masterUsed: false,
      crests: { MOVE: 0, ATK: 0, DEF: 0, MAGIC: 0, TRAP: 0 },
      pool,
      selectedDiceUids: []
    };
  }

  getRelicAt(x, y) {
    return this.relics.find(r => r.x === x && r.y === y) || null;
  }

  checkRelicPickup(unit) {
    if (!unit || unit.isItem) return null;
    const idx = this.relics.findIndex(r => r.x === unit.x && r.y === unit.y);
    if (idx === -1) return null;

    const relic = this.relics.splice(idx, 1)[0];
    const p = this.players[unit.owner];
    const m = window.DDM_DATA.MONSTER_DB[unit.monsterId];
    let bonusText = '';

    if (relic.type === 'OMNI_CREST') {
      this.addCrest(p, 'ATK', 1);
      this.addCrest(p, 'MAGIC', 1);
      this.addCrest(p, 'MOVE', 1);
      bonusText = '+1⚔️ +1✨ +1👟';
    } else if (relic.type === 'HEAL_SHIELD') {
      this.addCrest(p, 'DEF', 2);
      this.addCrest(p, 'MAGIC', 1);
      unit.hp = Math.min(unit.maxHp, unit.hp + 10);
      bonusText = '+2🛡️ +1✨ & Hồi +10 HP';
    } else {
      this.addCrest(p, 'ATK', 2);
      this.addCrest(p, 'TRAP', 1);
      bonusText = '+2⚔️ +1⚡';
    }

    this.addLog(`💎 [${m.name}] thu thập [${relic.name}] nhận ngay (${bonusText})!`, 'alert');
    return { relic, bonusText, x: unit.x, y: unit.y };
  }

  getMasterSkillInfo(playerId) {
    const p = this.players[playerId];
    if (!p) return { canCast: false, reason: 'Không hợp lệ' };
    const charObj = window.DDM_DATA.CHARACTERS[p.charId];
    const skill = charObj ? charObj.masterSkill : null;
    if (!skill) return { canCast: false, reason: 'Không có kỹ năng' };

    const missing = [];
    if (this.ruleTier !== 'hard') {
      missing.push('Chỉ mở ở chế độ Vua Trò Chơi');
    } else if (p.masterUsed) {
      missing.push('Đã dùng trong trận này');
    } else if (p.hearts > 2) {
      missing.push('Mở khóa khi mất ≥1 ❤️ (còn ≤2 ❤️)');
    } else if (this.currentPlayer !== playerId || this.phase !== 'ACTION') {
      missing.push('Chỉ kích hoạt ở Pha Hành Động lượt bạn');
    }

    return {
      canCast: missing.length === 0,
      enabledInRules: this.ruleTier === 'hard',
      used: p.masterUsed,
      unlocked: p.hearts <= 2 && this.ruleTier === 'hard',
      skill,
      reason: missing.join(' · ')
    };
  }

  castMasterSkill(playerId) {
    const info = this.getMasterSkillInfo(playerId);
    if (!info.canCast) return { ok: false, reason: info.reason };

    const p = this.players[playerId];
    const enemyOwner = playerId === 1 ? 2 : 1;
    const charObj = window.DDM_DATA.CHARACTERS[p.charId];
    p.masterUsed = true;

    const hits = [];
    const casualties = [];
    let summaryText = '';

    switch (p.charId) {
      case 'yugi':
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'DEF', 2);
        this.addCrest(p, 'ATK', 1);
        this.units.filter(u => u.owner === playerId).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 10);
        });
        summaryText = 'Nhận +2✨ +2🛡️ +1⚔️ & Hồi +10 HP cho toàn quân!';
        break;

      case 'joey':
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'TRAP', 1);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.tempAtk += 10;
        });
        summaryText = 'Nhận +2⚔️ +2👟 +1⚡ & Tăng +10 ATK toàn quân trong lượt!';
        break;

      case 'mai':
        this.addCrest(p, 'MOVE', 3);
        this.addCrest(p, 'MAGIC', 2);
        this.units.filter(u => u.owner === playerId).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 10);
        });
        summaryText = 'Nhận +3👟 +2✨ & Hồi +10 HP toàn quân!';
        break;

      case 'duke':
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'TRAP', 2);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.baseAtk += 10;
        });
        summaryText = 'Nhận +2👟 +2⚔️ +2⚡ & Tăng vĩnh viễn +10 ATK toàn quân!';
        break;

      case 'kaiba':
        this.addCrest(p, 'ATK', 3);
        this.addCrest(p, 'MAGIC', 2);
        for (const eu of [...this.units.filter(u => u.owner === enemyOwner)]) {
          eu.hp = Math.max(0, eu.hp - 15);
          hits.push({ x: eu.x, y: eu.y, dmg: 15 });
          if (eu.hp <= 0) {
            casualties.push({ ...eu });
            this.removeUnitWithDeathEffects(eu, hits, casualties);
          }
        }
        summaryText = `Nhận +3⚔️ +2✨ & Chấn động -15 HP toàn bộ quái địch!`;
        break;

      case 'marik':
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'TRAP', 2);
        this.addCrest(p, 'ATK', 1);
        for (const eu of [...this.units.filter(u => u.owner === enemyOwner)]) {
          eu.hp = Math.max(0, eu.hp - 10);
          eu.burnDmg = 5;
          hits.push({ x: eu.x, y: eu.y, dmg: 10 });
          if (eu.hp <= 0) {
            casualties.push({ ...eu });
            this.removeUnitWithDeathEffects(eu, hits, casualties);
          }
        }
        summaryText = 'Nhận +2✨ +2⚡ +1⚔️ & Thiêu đốt Bóng Tối -10 HP lên mọi quái địch!';
        break;

      case 'naruto':
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'MAGIC', 2);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.hp = u.maxHp;
          u.tempAtk += 10;
        });
        summaryText = 'Nhận +2👟 +2✨, Hồi đầy 100% HP & +10 ATK toàn đội!';
        break;

      case 'goku':
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'MAGIC', 2);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.tempAtk += 12;
        });
        summaryText = 'Nhận +2👟 +2⚔️ +2✨ & Bùng nổ Ki +12 ATK toàn đội!';
        break;

      case 'luffy':
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'DEF', 2);
        this.units.filter(u => u.owner === playerId).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 15);
        });
        summaryText = 'Nhận +2👟 +2⚔️ +2🛡️ & Hồi +15 HP toàn quân!';
        break;

      case 'ash': {
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'ATK', 2);
        const strongestEnemies = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (b.baseAtk + b.hp) - (a.baseAtk + a.hp));
        if (strongestEnemies.length > 0) {
          const v = strongestEnemies[0];
          v.hp = Math.max(0, v.hp - 15);
          v.stunned = true;
          hits.push({ x: v.x, y: v.y, dmg: 15 });
          if (v.hp <= 0) {
            casualties.push({ ...v });
            this.removeUnitWithDeathEffects(v, hits, casualties);
          }
        }
        summaryText = 'Nhận +2✨ +2👟 +2⚔️ & Giáng Sấm Sét 10 Triệu Vôn -15 HP + Trói Chân địch mạnh nhất!';
        break;
      }

      case 'kakashi': {
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'TRAP', 2);
        this.addCrest(p, 'MOVE', 2);
        const topTarget = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (b.baseAtk + b.hp) - (a.baseAtk + a.hp))[0];
        if (topTarget) {
          topTarget.hp = Math.max(0, topTarget.hp - 15);
          topTarget.stunned = true;
          hits.push({ x: topTarget.x, y: topTarget.y, dmg: 15 });
          if (topTarget.hp <= 0) {
            casualties.push({ ...topTarget });
            this.removeUnitWithDeathEffects(topTarget, hits, casualties);
          }
        }
        summaryText = 'Nhận +2✨ +2⚡ +2👟 & Giáng Kamui Lôi Thiết -15 HP + Trói Chân!';
        break;
      }

      case 'vegeta':
        this.addCrest(p, 'ATK', 3);
        this.addCrest(p, 'MAGIC', 2);
        for (const eu of [...this.units.filter(u => u.owner === enemyOwner)]) {
          eu.hp = Math.max(0, eu.hp - 15);
          hits.push({ x: eu.x, y: eu.y, dmg: 15 });
          if (eu.hp <= 0) {
            casualties.push({ ...eu });
            this.removeUnitWithDeathEffects(eu, hits, casualties);
          }
        }
        summaryText = 'Nhận +3⚔️ +2✨ & Phóng Final Flash -15 HP toàn bộ quái địch!';
        break;

      case 'gohan':
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'ATK', 2);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 15);
          u.tempAtk += 12;
        });
        summaryText = 'Hồi +15 HP, +12 ATK toàn đội & nhận +2✨ +2⚔️!';
        break;

      case 'zoro':
        this.addCrest(p, 'ATK', 3);
        this.addCrest(p, 'MOVE', 2);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.baseAtk += 10;
        });
        summaryText = 'Nhận +3⚔️ +2👟 & Tăng vĩnh viễn +10 ATK toàn quân!';
        break;

      case 'shanks': {
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'TRAP', 2);
        const nearest = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (Math.abs(a.x - p.lordX) + Math.abs(a.y - p.lordY)) - (Math.abs(b.x - p.lordX) + Math.abs(b.y - p.lordY)))[0];
        if (nearest) {
          nearest.hp = Math.max(0, nearest.hp - 12);
          nearest.stunned = true;
          hits.push({ x: nearest.x, y: nearest.y, dmg: 12 });
          if (nearest.hp <= 0) {
            casualties.push({ ...nearest });
            this.removeUnitWithDeathEffects(nearest, hits, casualties);
          }
        }
        summaryText = 'Nhận +2⚔️ +2✨ +2⚡ & Bá Vương Khí -12 HP + Trói Chân địch áp sát nhất!';
        break;
      }

      case 'misty':
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'DEF', 2);
        this.addCrest(p, 'MOVE', 2);
        this.units.filter(u => u.owner === playerId).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 15);
        });
        summaryText = 'Đại Hồng Thủy hồi +15 HP toàn quân & nhận +2✨ +2🛡️ +2👟!';
        break;

      case 'brock':
        this.addCrest(p, 'DEF', 3);
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'MAGIC', 1);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 10);
          u.tempAtk += 10;
        });
        summaryText = 'Pháo Đài Pewter: +3🛡️ +2⚔️ +1✨, +10 HP & +10 ATK toàn quân!';
        break;

      case 'faker': {
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'TRAP', 1);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.tempAtk += 10;
        });
        const aceEnemy = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (b.baseAtk + b.hp) - (a.baseAtk + a.hp))[0];
        if (aceEnemy) {
          aceEnemy.hp = Math.max(0, aceEnemy.hp - 15);
          hits.push({ x: aceEnemy.x, y: aceEnemy.y, dmg: 15 });
          if (aceEnemy.hp <= 0) {
            casualties.push({ ...aceEnemy });
            this.removeUnitWithDeathEffects(aceEnemy, hits, casualties);
          }
        }
        summaryText = 'Quỷ Vương Tốc Biến Outplay: +2✨ +2👟 +2⚔️ +1⚡, +10 ATK toàn đội & -15 HP chủ lực địch!';
        break;
      }

      case 'mario':
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'DEF', 2);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 15);
          u.tempAtk += 10;
        });
        summaryText = 'Siêu Sao Bất Tử: +2👟 +2⚔️ +2🛡️, Hồi +15 HP & +10 ATK toàn quân!';
        break;

      case 'link': {
        this.addCrest(p, 'ATK', 3);
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'DEF', 1);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.baseAtk += 10;
        });
        const topFoe = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (b.baseAtk + b.hp) - (a.baseAtk + a.hp))[0];
        if (topFoe) {
          topFoe.hp = Math.max(0, topFoe.hp - 12);
          hits.push({ x: topFoe.x, y: topFoe.y, dmg: 12 });
          if (topFoe.hp <= 0) {
            casualties.push({ ...topFoe });
            this.removeUnitWithDeathEffects(topFoe, hits, casualties);
          }
        }
        summaryText = 'Thánh Quang Triforce: +3⚔️ +2✨ +1🛡️, +10 ATK vĩnh viễn toàn quân & -12 HP địch mạnh nhất!';
        break;
      }

      case 'kirby':
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'TRAP', 2);
        this.units.filter(u => u.owner === playerId).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 10);
        });
        for (const eu of [...this.units.filter(u => u.owner === enemyOwner)]) {
          eu.hp = Math.max(0, eu.hp - 15);
          hits.push({ x: eu.x, y: eu.y, dmg: 15 });
          if (eu.hp <= 0) {
            casualties.push({ ...eu });
            this.removeUnitWithDeathEffects(eu, hits, casualties);
          }
        }
        summaryText = 'Siêu Tân Tinh Hypernova: +2✨ +2👟 +2⚡, Giáng -15 HP toàn bộ địch & Hồi +10 HP toàn quân!';
        break;

      case 'yaiba': {
        this.addCrest(p, 'MOVE', 3);
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'MAGIC', 2);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.tempAtk += 10;
        });
        const foeY = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (b.baseAtk + b.hp) - (a.baseAtk + a.hp))[0];
        if (foeY) {
          foeY.hp = Math.max(0, foeY.hp - 15);
          hits.push({ x: foeY.x, y: foeY.y, dmg: 15 });
          if (foeY.hp <= 0) {
            casualties.push({ ...foeY });
            this.removeUnitWithDeathEffects(foeY, hits, casualties);
          }
        }
        summaryText = 'Lôi Thần Kiếm Bạo Liệt: +3👟 +2⚔️ +2✨, +10 ATK toàn quân & -15 HP địch mạnh nhất!';
        break;
      }

      case 'onimaru': {
        this.addCrest(p, 'ATK', 2);
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'TRAP', 2);
        for (const eu of [...this.units.filter(u => u.owner === enemyOwner)]) {
          eu.hp = Math.max(0, eu.hp - 15);
          hits.push({ x: eu.x, y: eu.y, dmg: 15 });
          if (eu.hp <= 0) {
            casualties.push({ ...eu });
            this.removeUnitWithDeathEffects(eu, hits, casualties);
          }
        }
        const nearO = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (Math.abs(a.x - p.lordX) + Math.abs(a.y - p.lordY)) - (Math.abs(b.x - p.lordX) + Math.abs(b.y - p.lordY)))[0];
        if (nearO) nearO.stunned = true;
        summaryText = 'Phong Thần Ma Kiếm: +2⚔️ +2✨ +2⚡, Gió lốc -15 HP toàn bộ địch & Trói Chân địch áp sát nhất!';
        break;
      }

      case 'kojiro':
        this.addCrest(p, 'ATK', 3);
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'DEF', 1);
        this.units.filter(u => u.owner === playerId && !u.isItem).forEach(u => {
          u.baseAtk += 10;
          u.hp = Math.min(u.maxHp, u.hp + 10);
        });
        summaryText = 'Ma Kiếm Trường Vĩ: +3⚔️ +2👟 +1🛡️, Tăng vĩnh viễn +10 ATK & Hồi +10 HP toàn quân!';
        break;

      case 'conan': {
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'MOVE', 2);
        this.addCrest(p, 'ATK', 2);
        const foeC = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (b.baseAtk + b.hp) - (a.baseAtk + a.hp))[0];
        if (foeC) {
          foeC.hp = Math.max(0, foeC.hp - 15);
          foeC.stunned = true;
          hits.push({ x: foeC.x, y: foeC.y, dmg: 15 });
          if (foeC.hp <= 0) {
            casualties.push({ ...foeC });
            this.removeUnitWithDeathEffects(foeC, hits, casualties);
          }
        }
        summaryText = 'Cú Sút Giày Tăng Lực: +2✨ +2👟 +2⚔️, Sút -15 HP & Trói Chân quái địch mạnh nhất!';
        break;
      }

      case 'kaito_kid':
        this.addCrest(p, 'MOVE', 3);
        this.addCrest(p, 'TRAP', 2);
        this.addCrest(p, 'MAGIC', 2);
        this.units.filter(u => u.owner === playerId).forEach(u => {
          u.hp = Math.min(u.maxHp, u.hp + 15);
          if (!u.isItem) u.tempAtk += 10;
        });
        summaryText = 'Ảo Thuật Ánh Trăng Trắng: +3👟 +2⚡ +2✨, Hồi +15 HP & +10 ATK toàn quân!';
        break;

      case 'akai': {
        this.addCrest(p, 'ATK', 3);
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'TRAP', 1);
        const foeA = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (b.baseAtk + b.hp) - (a.baseAtk + a.hp))[0];
        if (foeA) {
          foeA.hp = Math.max(0, foeA.hp - 18);
          foeA.burnDmg = Math.max(foeA.burnDmg || 0, 5);
          hits.push({ x: foeA.x, y: foeA.y, dmg: 18 });
          if (foeA.hp <= 0) {
            casualties.push({ ...foeA });
            this.removeUnitWithDeathEffects(foeA, hits, casualties);
          }
        }
        summaryText = 'Phát Bắn Xuyên Tâm 700 Yard: +3⚔️ +2✨ +1⚡, Bắn tỉa -18 HP & Bỏng địch mạnh nhất!';
        break;
      }

      case 'sasuke':
      default: {
        this.addCrest(p, 'MAGIC', 2);
        this.addCrest(p, 'TRAP', 2);
        const enemies = this.units
          .filter(u => u.owner === enemyOwner)
          .sort((a, b) => (Math.abs(a.x - p.lordX) + Math.abs(a.y - p.lordY)) - (Math.abs(b.x - p.lordX) + Math.abs(b.y - p.lordY)));
        if (enemies.length > 0) {
          const v = enemies[0];
          v.hp = Math.max(0, v.hp - 15);
          v.stunned = true;
          hits.push({ x: v.x, y: v.y, dmg: 15 });
          if (v.hp <= 0) {
            casualties.push({ ...v });
            this.removeUnitWithDeathEffects(v, hits, casualties);
          }
        }
        summaryText = 'Nhận +2✨ +2⚡ & Giáng sét Kirin -15 HP + Trói Chân kẻ địch áp sát nhất!';
        break;
      }
    }

    this.addLog(`👑 THỨC TỈNH CHÚA TỂ! ${p.name} kích hoạt [${info.skill.name}]: ${summaryText}`, 'alert');
    return {
      ok: true,
      playerId,
      charId: charObj.id,
      lordName: p.name,
      skillName: info.skill.name,
      fxStyle: info.skill.fxStyle || 'LIGHT_BEAM',
      summaryText,
      hits,
      casualties
    };
  }

  canUnitActNow(unitId) {
    if (this.phase !== 'ACTION') return false;
    const u = this.getUnitById(unitId);
    if (!u || u.owner !== this.currentPlayer) return false;
    if (this.getAttackTargets(u.id).length > 0) return true;
    if (this.getMagicInfo(u.id).canCast) return true;
    if (this.getReachableCells(u.id).size > 0) return true;
    return false;
  }

  addLog(text, type = 'normal') {
    this.logs.unshift({
      id: Date.now() + Math.random(),
      turn: this.turnNumber,
      text,
      type
    });
    if (this.logs.length > 55) this.logs.pop();
  }

  getAvailablePool(playerId) {
    const p = this.players[playerId];
    let unused = p.pool.filter(d => !d.used);
    if (unused.length === 0) {
      const aliveUids = new Set(this.units.filter(u => u.owner === playerId).map(u => u.dieUid));
      p.pool.forEach(d => {
        if (!aliveUids.has(d.uid)) d.used = false;
      });
      unused = p.pool.filter(d => !d.used);
    }
    return unused;
  }

  autoSelectThreeDice(playerId, keepExisting = false) {
    const p = this.players[playerId];
    const unused = this.getAvailablePool(playerId);
    const needCount = Math.min(3, unused.length);

    if (keepExisting) {
      const validCurrent = p.selectedDiceUids.filter(uid => unused.some(d => d.uid === uid));
      if (validCurrent.length === needCount) {
        p.selectedDiceUids = validCurrent;
        return p.selectedDiceUids;
      }
    }

    if (unused.length <= 3) {
      p.selectedDiceUids = unused.map(d => d.uid);
      return p.selectedDiceUids;
    }

    const byLevel = { 1: [], 2: [], 3: [], 4: [] };
    unused.forEach(d => {
      const m = window.DDM_DATA.MONSTER_DB[d.monsterId];
      if (m) byLevel[m.level].push(d);
    });

    const myTiles = this.countOwnedTiles(playerId);
    const myUnitsCount = this.units.filter(u => u.owner === playerId && !u.isItem).length;
    const lowCrests = (p.crests.MOVE + p.crests.ATK) <= 1;
    const preferredOrder = (myTiles < 13 && myUnitsCount < 2)
      ? [1, 2, 3, 4]
      : (lowCrests ? [2, 3, 4, 1] : [2, 3, 1, 4]);

    for (const lv of preferredOrder) {
      if (byLevel[lv].length >= 3) {
        p.selectedDiceUids = byLevel[lv].slice(0, 3).map(d => d.uid);
        return p.selectedDiceUids;
      }
    }
    for (const lv of preferredOrder) {
      if (byLevel[lv].length === 2) {
        const rest = unused.filter(d => !byLevel[lv].includes(d));
        p.selectedDiceUids = [byLevel[lv][0].uid, byLevel[lv][1].uid, rest[0].uid];
        return p.selectedDiceUids;
      }
    }

    p.selectedDiceUids = unused.slice(0, 3).map(d => d.uid);
    return p.selectedDiceUids;
  }

  countOwnedTiles(playerId) {
    let c = 0;
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (this.grid[y][x].tileOwner === playerId) c++;
      }
    }
    return c;
  }

  /**
   * Fair-Bag Crypto Dice Roll (forcedFaceIndices optional for exact Online P2P sync!)
   */
  rollSelectedDice(forcedFaceIndices = null) {
    const p = this.players[this.currentPlayer];
    const validUnused = this.getAvailablePool(this.currentPlayer);
    p.selectedDiceUids = p.selectedDiceUids.filter(uid => validUnused.some(d => d.uid === uid));
    if (p.selectedDiceUids.length < Math.min(3, validUnused.length)) {
      this.autoSelectThreeDice(this.currentPlayer, false);
    }

    const chosenDice = p.selectedDiceUids.map(uid => p.pool.find(d => d.uid === uid)).filter(Boolean);
    const results = chosenDice.map((d, idx) => {
      const m = window.DDM_DATA.MONSTER_DB[d.monsterId];
      let faceIndex;
      if (forcedFaceIndices && typeof forcedFaceIndices[idx] === 'number' && forcedFaceIndices[idx] >= 0 && forcedFaceIndices[idx] < 6) {
        faceIndex = forcedFaceIndices[idx];
      } else {
        faceIndex = this.drawFairFaceIndex(d);
      }
      return {
        dieUid: d.uid,
        monsterId: d.monsterId,
        level: m.level,
        faceIndex,
        face: { ...m.faces[faceIndex] }
      };
    });

    const gainedCrests = { MOVE: 0, ATK: 0, DEF: 0, MAGIC: 0, TRAP: 0 };
    const summonByLevel = {};

    results.forEach(r => {
      if (r.face.type === 'SUMMON') {
        if (!summonByLevel[r.level]) summonByLevel[r.level] = [];
        summonByLevel[r.level].push(r);
      } else {
        gainedCrests[r.face.type] += r.face.mult;
        this.addCrest(p, r.face.type, r.face.mult);
      }
    });

    const summonableDice = [];
    Object.keys(summonByLevel).forEach(lvStr => {
      const lv = Number(lvStr);
      if (summonByLevel[lv].length >= 2) {
        summonByLevel[lv].forEach(r => {
          summonableDice.push({
            dieUid: r.dieUid,
            monsterId: r.monsterId,
            level: r.level
          });
        });
      }
    });

    const gainParts = [];
    Object.entries(gainedCrests).forEach(([k, v]) => {
      if (v > 0) gainParts.push(`+${v}${window.DDM_DATA.CRESTS[k].emoji}`);
    });
    const logType = this.currentPlayer === 1 ? 'p1' : 'p2';
    this.addLog(
      `🎲 ${p.name} đổ xúc xắc: ${gainParts.length ? gainParts.join(' ') : 'Toàn Ngôi Sao ⭐'}${summonableDice.length ? ' — ĐỦ ẤN TRIỆU HỒI!' : ''}`,
      logType
    );

    this.lastRoll = {
      faceIndices: results.map(r => r.faceIndex),
      results,
      gainedCrests,
      summonableDice
    };

    this.phase = summonableDice.length > 0 ? 'SUMMON' : 'ACTION';
    return this.lastRoll;
  }

  getTransformedNetCells(netIndex, rotation = 0, flipped = false) {
    const net = window.DDM_DATA.CUBE_NETS[netIndex % window.DDM_DATA.CUBE_NETS.length];
    return net.cells.map(([cx, cy]) => {
      let x = flipped ? -cx : cx;
      let y = cy;
      const rot = ((rotation % 4) + 4) % 4;
      for (let r = 0; r < rot; r++) {
        const nx = -y;
        const ny = x;
        x = nx;
        y = ny;
      }
      return [x, y];
    });
  }

  canPlaceDungeon(playerId, anchorX, anchorY, netIndex, rotation = 0, flipped = false) {
    const offsets = this.getTransformedNetCells(netIndex, rotation, flipped);
    const coords = offsets.map(([dx, dy]) => [anchorX + dx, anchorY + dy]);

    let touchesOwnTerritory = false;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];

    for (const [x, y] of coords) {
      if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) {
        return { valid: false, coords, reason: 'Ngoài biên đấu trường' };
      }
      const cell = this.grid[y][x];
      if (cell.tileOwner !== 0 || cell.isLord !== 0) {
        return { valid: false, coords, reason: 'Đè lên đường hầm có sẵn' };
      }

      for (const [ox, oy] of dirs) {
        const nx = x + ox;
        const ny = y + oy;
        if (nx >= 0 && nx < this.cols && ny >= 0 && ny < this.rows) {
          if (this.grid[ny][nx].tileOwner === playerId) {
            touchesOwnTerritory = true;
          }
        }
      }
    }

    if (!touchesOwnTerritory) {
      return { valid: false, coords, reason: 'Phải nối tiếp vào lãnh địa đường hầm của bạn' };
    }

    return { valid: true, coords };
  }

  placeDungeonAndSummon(playerId, dieUid, anchorX, anchorY, netIndex, rotation = 0, flipped = false) {
    const check = this.canPlaceDungeon(playerId, anchorX, anchorY, netIndex, rotation, flipped);
    if (!check.valid) return { ok: false, reason: check.reason };

    const p = this.players[playerId];
    const dieObj = p.pool.find(d => d.uid === dieUid);
    if (!dieObj || dieObj.used) return { ok: false, reason: 'Xúc xắc không hợp lệ' };

    const mData = window.DDM_DATA.MONSTER_DB[dieObj.monsterId];
    dieObj.used = true;

    check.coords.forEach(([x, y]) => {
      this.grid[y][x].tileOwner = playerId;
    });

    const unit = {
      id: this.nextUnitId++,
      dieUid: dieObj.uid,
      monsterId: mData.id,
      owner: playerId,
      x: anchorX,
      y: anchorY,
      maxHp: mData.hp,
      hp: mData.hp,
      baseAtk: mData.atk,
      tempAtk: 0,
      def: mData.def,
      flying: !!mData.flying,
      speed: mData.speed ?? 1,
      isItem: !!mData.isItem,
      movedThisTurn: false,
      attackedThisTurn: false,
      castedThisTurn: false,
      cooldownLeft: 0,
      stunned: false,
      burnDmg: 0
    };

    this.units.push(unit);

    if (mData.onSummonCrest) {
      this.addCrest(p, mData.onSummonCrest.type, mData.onSummonCrest.amount);
    }

    const relicPickup = this.checkRelicPickup(unit);

    this.autoSelectThreeDice(playerId, false);
    this.phase = 'ACTION';
    this.addLog(
      `✨ ${p.name} KHAI MỞ XÚC XẮC triệu hồi [${mData.name}] tại (${anchorX + 1}, ${anchorY + 1})!`,
      playerId === 1 ? 'p1' : 'p2'
    );

    return { ok: true, unit, coords: check.coords, relicPickup };
  }

  skipSummon() {
    if (this.phase === 'SUMMON') {
      this.phase = 'ACTION';
    }
  }

  getUnitAt(x, y) {
    return this.units.find(u => u.x === x && u.y === y) || null;
  }

  getUnitById(id) {
    return this.units.find(u => u.id === id) || null;
  }

  getUnitAtk(unit) {
    return unit.baseAtk + (unit.tempAtk || 0);
  }

  getReachableCells(unitId) {
    const unit = this.getUnitById(unitId);
    const reachable = new Map();
    if (!unit || unit.isItem || unit.speed <= 0 || unit.stunned) return reachable;

    const p = this.players[unit.owner];
    const maxCrests = p.crests.MOVE;
    if (maxCrests <= 0) return reachable;

    const maxStepUnits = maxCrests * unit.speed;
    const bestSteps = new Map();
    bestSteps.set(`${unit.x},${unit.y}`, 0);

    const queue = [{ x: unit.x, y: unit.y, stepUnits: 0, path: [[unit.x, unit.y]] }];
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];

    while (queue.length > 0) {
      queue.sort((a, b) => a.stepUnits - b.stepUnits);
      const cur = queue.shift();

      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || nx >= this.cols || ny < 0 || ny >= this.rows) continue;

        const cell = this.grid[ny][nx];
        if (cell.tileOwner === 0 || cell.isLord !== 0) continue;

        const occ = this.getUnitAt(nx, ny);
        let addStepUnits = 1;
        if (occ) {
          if (occ.monsterId === 'warp_vortex' && occ.owner === unit.owner) {
            addStepUnits = 1;
          } else if (unit.flying) {
            addStepUnits = 2 * unit.speed;
          } else {
            continue;
          }
        }

        const nextSteps = cur.stepUnits + addStepUnits;
        const crestCost = Math.ceil(nextSteps / unit.speed);
        if (crestCost > maxCrests || nextSteps > maxStepUnits) continue;

        const nKey = `${nx},${ny}`;
        if (!bestSteps.has(nKey) || nextSteps < bestSteps.get(nKey)) {
          bestSteps.set(nKey, nextSteps);
          const nextPath = [...cur.path, [nx, ny]];
          queue.push({ x: nx, y: ny, stepUnits: nextSteps, path: nextPath });

          if (!occ) {
            reachable.set(nKey, { x: nx, y: ny, crestCost, path: nextPath });
          }
        }
      }
    }

    return reachable;
  }

  moveUnit(unitId, targetX, targetY) {
    const unit = this.getUnitById(unitId);
    if (!unit || unit.owner !== this.currentPlayer || unit.stunned) return { ok: false };

    const reach = this.getReachableCells(unitId);
    const dest = reach.get(`${targetX},${targetY}`);
    if (!dest) return { ok: false };

    const p = this.players[unit.owner];
    p.crests.MOVE -= dest.crestCost;
    unit.x = targetX;
    unit.y = targetY;
    unit.movedThisTurn = true;

    const m = window.DDM_DATA.MONSTER_DB[unit.monsterId];
    this.addLog(
      `👟 [${m.name}] tiến tới (${targetX + 1}, ${targetY + 1}) (-${dest.crestCost}👟).`,
      unit.owner === 1 ? 'p1' : 'p2'
    );

    const relicPickup = this.checkRelicPickup(unit);
    return { ok: true, path: dest.path, crestCost: dest.crestCost, relicPickup };
  }

  getAttackTargets(unitId) {
    const unit = this.getUnitById(unitId);
    if (!unit || unit.attackedThisTurn || this.getUnitAtk(unit) <= 0) return [];

    const p = this.players[unit.owner];
    if (p.crests.ATK < 1) return [];

    const enemyId = unit.owner === 1 ? 2 : 1;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    const targets = [];

    for (const [dx, dy] of dirs) {
      const nx = unit.x + dx;
      const ny = unit.y + dy;
      if (nx < 0 || nx >= this.cols || ny < 0 || ny >= this.rows) continue;

      if (this.grid[ny][nx].isLord === enemyId) {
        targets.push({ type: 'LORD', x: nx, y: ny, playerId: enemyId });
        continue;
      }

      const occ = this.getUnitAt(nx, ny);
      if (occ && occ.owner === enemyId) {
        targets.push({ type: 'UNIT', x: nx, y: ny, unit: occ });
      }
    }

    return targets;
  }

  /**
   * Explicit Normal Attack inspection for v4.0 manual Attack vs Skill selection
   */
  getNormalAttackInfo(unitId) {
    const unit = this.getUnitById(unitId);
    if (!unit) return { canAttack: false, targets: [], missingReasons: ['Không hợp lệ'], atkVal: 0 };

    const p = this.players[unit.owner];
    const atkVal = this.getUnitAtk(unit);
    const missingReasons = [];

    if (unit.isItem || atkVal <= 0) {
      missingReasons.push('Vật phẩm không có sức tấn công');
    }
    if (unit.attackedThisTurn) {
      missingReasons.push('Đã đánh thường lượt này');
    }
    if (p.crests.ATK < 1) {
      missingReasons.push('Thiếu 1⚔️ Kiếm');
    }

    const targets = missingReasons.length === 0 ? this.getAttackTargets(unitId) : [];
    if (missingReasons.length === 0 && targets.length === 0) {
      missingReasons.push('Chưa có mục tiêu kề cạnh (1 ô)');
    }

    return {
      canAttack: missingReasons.length === 0 && targets.length > 0,
      targets,
      missingReasons,
      atkVal
    };
  }

  attackLord(unitId, targetPlayerId) {
    const unit = this.getUnitById(unitId);
    if (!unit || unit.attackedThisTurn) return { ok: false };

    const attackerPlayer = this.players[unit.owner];
    const defenderPlayer = this.players[targetPlayerId];
    if (attackerPlayer.crests.ATK < 1) return { ok: false };

    const attackerSnapshot = { ...unit, currentAtk: this.getUnitAtk(unit) };

    attackerPlayer.crests.ATK -= 1;
    unit.attackedThisTurn = true;
    defenderPlayer.hearts = Math.max(0, defenderPlayer.hearts - 1);

    const m = window.DDM_DATA.MONSTER_DB[unit.monsterId];
    this.addLog(
      `💥 ĐÒN CHÍ MẠNG! [${m.name}] chém trực diện Chúa Tể ${defenderPlayer.name} (-1 ❤️)!`,
      'alert'
    );

    if (defenderPlayer.hearts <= 0) {
      this.phase = 'GAMEOVER';
      this.winner = unit.owner;
      this.addLog(`🏆 ${attackerPlayer.name} GIÀNH CHIẾN THẮNG CHUNG CUỘC!`, 'alert');
    }

    return {
      ok: true,
      attackerSnapshot,
      targetPlayerId,
      remainingHearts: defenderPlayer.hearts,
      gameOver: this.phase === 'GAMEOVER'
    };
  }

  getDefenseOptions(attackerId, defenderId) {
    const attacker = this.getUnitById(attackerId);
    const defender = this.getUnitById(defenderId);
    if (!attacker || !defender) return { canDefend: false, canTrap: false };

    const defPlayer = this.players[defender.owner];
    const atkMonster = window.DDM_DATA.MONSTER_DB[attacker.monsterId];
    const defMonster = window.DDM_DATA.MONSTER_DB[defender.monsterId];

    const canDefend = defPlayer.crests.DEF >= 1;
    const canTrap = !!(defMonster.trap && defPlayer.crests.TRAP >= defMonster.trap.cost);

    const tribeBonus = this.ruleTier === 'hard'
      ? window.DDM_DATA.getTribeAdvantageBonus(atkMonster.tribe, defMonster.tribe)
      : 0;
    const atkVal = this.getUnitAtk(attacker) + tribeBonus;
    const dmgIfNone = atkVal;
    const dmgIfDef = Math.max(0, atkVal - defender.def);
    const reflectIfDef = Math.max(0, defender.def - atkVal);

    return {
      canDefend,
      canTrap,
      trapInfo: defMonster.trap || null,
      tribeBonus,
      atkVal,
      defVal: defender.def,
      dmgIfNone,
      dmgIfDef,
      reflectIfDef
    };
  }

  resolveUnitCombat(attackerId, defenderId, reaction = 'NONE') {
    const attacker = this.getUnitById(attackerId);
    const defender = this.getUnitById(defenderId);
    if (!attacker || !defender) return { ok: false };

    const atkPlayer = this.players[attacker.owner];
    const defPlayer = this.players[defender.owner];
    if (atkPlayer.crests.ATK < 1) return { ok: false };

    const atkM = window.DDM_DATA.MONSTER_DB[attacker.monsterId];
    const defM = window.DDM_DATA.MONSTER_DB[defender.monsterId];
    const tribeBonus = this.ruleTier === 'hard'
      ? window.DDM_DATA.getTribeAdvantageBonus(atkM.tribe, defM.tribe)
      : 0;

    const attackerSnapshot = {
      ...attacker,
      currentAtk: this.getUnitAtk(attacker) + tribeBonus,
      tribeBonus,
      hpBefore: attacker.hp
    };
    const defenderSnapshot = {
      ...defender,
      hpBefore: defender.hp
    };

    atkPlayer.crests.ATK -= 1;
    attacker.attackedThisTurn = true;

    const atkVal = attackerSnapshot.currentAtk;

    let defenderDmg = atkVal;
    let attackerReflectDmg = 0;
    let reactionUsed = 'NONE';
    let trapType = null;

    if (reaction === 'TRAP' && defM.trap && defPlayer.crests.TRAP >= defM.trap.cost) {
      defPlayer.crests.TRAP -= defM.trap.cost;
      reactionUsed = 'TRAP';
      trapType = defM.trap.type;
      if (defM.trap.type === 'DODGE') {
        defenderDmg = 0;
        this.addLog(`⚡ [${defM.name}] bật [${defM.trap.name}] né sạch đòn chém của [${atkM.name}]!`, 'alert');
      } else if (defM.trap.type === 'ABSORB') {
        defenderDmg = Math.max(0, atkVal - defM.trap.value);
        this.addLog(`⚡ [${defM.name}] bật [${defM.trap.name}] giảm ${defM.trap.value} sát thương!`, 'alert');
      }
    } else if (reaction === 'DEF' && defPlayer.crests.DEF >= 1) {
      defPlayer.crests.DEF -= 1;
      reactionUsed = 'DEF';
      if (atkVal >= defender.def) {
        defenderDmg = atkVal - defender.def;
      } else {
        defenderDmg = 0;
        attackerReflectDmg = defender.def - atkVal;
      }
    }

    defender.hp = Math.max(0, defender.hp - defenderDmg);
    if (attackerReflectDmg > 0) {
      attacker.hp = Math.max(0, attacker.hp - attackerReflectDmg);
    }

    const defenderHpAfter = defender.hp;
    const attackerHpAfter = attacker.hp;

    if (reactionUsed !== 'TRAP') {
      const shieldTxt = reactionUsed === 'DEF' ? ' (Đã bật Khiên 🛡️)' : '';
      const tribeTxt = tribeBonus > 0 ? ` [Khắc Tộc +${tribeBonus}⚔️]` : '';
      this.addLog(
        `⚔️ [${atkM.name}]${tribeTxt} giao chiến [${defM.name}]${shieldTxt}: gây ${defenderDmg} sát thương${attackerReflectDmg > 0 ? `, bị PHẢN ĐÒN ${attackerReflectDmg}!` : '.'}`,
        attacker.owner === 1 ? 'p1' : 'p2'
      );
    }

    const casualties = [];
    const splashHits = [];

    if (defender.hp <= 0) {
      casualties.push({ ...defender });
      this.removeUnitWithDeathEffects(defender, splashHits, casualties);
    }
    if (attacker.hp <= 0 && this.getUnitById(attacker.id)) {
      casualties.push({ ...attacker });
      this.removeUnitWithDeathEffects(attacker, splashHits, casualties);
    }

    return {
      ok: true,
      attackerSnapshot: { ...attackerSnapshot, hpAfter: attackerHpAfter },
      defenderSnapshot: { ...defenderSnapshot, hpAfter: defenderHpAfter },
      tribeBonus,
      reactionUsed,
      trapType,
      defenderDmg,
      attackerReflectDmg,
      defenderPos: { x: defenderSnapshot.x, y: defenderSnapshot.y },
      attackerPos: { x: attackerSnapshot.x, y: attackerSnapshot.y },
      casualties,
      splashHits
    };
  }

  removeUnitWithDeathEffects(deadUnit, splashHits = [], casualties = []) {
    this.units = this.units.filter(u => u.id !== deadUnit.id);
    const m = window.DDM_DATA.MONSTER_DB[deadUnit.monsterId];
    this.addLog(`💀 [${m.name}] đã bị tiêu diệt!`, deadUnit.owner === 1 ? 'p2' : 'p1');

    if (deadUnit.monsterId === 'blast_orb') {
      const enemyOwner = deadUnit.owner === 1 ? 2 : 1;
      this.addLog(`💣 QUẢ CẦU BẪY PHÁT NỔ dữ dội quanh (${deadUnit.x + 1}, ${deadUnit.y + 1})!`, 'alert');
      const victims = this.units.filter(
        u => u.owner === enemyOwner && Math.max(Math.abs(u.x - deadUnit.x), Math.abs(u.y - deadUnit.y)) <= 1
      );
      victims.forEach(v => {
        v.hp = Math.max(0, v.hp - 25);
        splashHits.push({ x: v.x, y: v.y, dmg: 25 });
        if (v.hp <= 0) {
          casualties.push({ ...v });
          this.units = this.units.filter(u => u.id !== v.id);
          const vm = window.DDM_DATA.MONSTER_DB[v.monsterId];
          this.addLog(`💀 [${vm.name}] bị nổ tung bởi Quả Cầu Bẫy!`, deadUnit.owner === 1 ? 'p1' : 'p2');
        }
      });
    }
  }

  getSkillRangeCells(unit, skill) {
    const cells = [];
    const range = skill.range || 0;
    const shape = skill.shape || 'DIAMOND';

    if (shape === 'SELF') {
      cells.push([unit.x, unit.y]);
      return cells;
    }

    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (x === unit.x && y === unit.y) continue;
        const dx = Math.abs(x - unit.x);
        const dy = Math.abs(y - unit.y);

        if (shape === 'AROUND_8' && Math.max(dx, dy) <= range) {
          cells.push([x, y]);
        } else if (shape === 'DIAMOND' && (dx + dy) <= range) {
          cells.push([x, y]);
        } else if (shape === 'LINE' && (dx === 0 || dy === 0) && (dx + dy) <= range) {
          cells.push([x, y]);
        }
      }
    }
    return cells;
  }

  findWarpLandingTile(portalUnit) {
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [dx, dy] of dirs) {
      const nx = portalUnit.x + dx;
      const ny = portalUnit.y + dy;
      if (nx < 0 || nx >= this.cols || ny < 0 || ny >= this.rows) continue;
      if (this.grid[ny][nx].tileOwner !== 0 && this.grid[ny][nx].isLord === 0 && !this.getUnitAt(nx, ny)) {
        return { x: nx, y: ny };
      }
    }
    return null;
  }

  getMagicInfo(unitId) {
    const unit = this.getUnitById(unitId);
    if (!unit) return { hasSkill: false, canCast: false, rangeCells: [], targets: [], missingReasons: [] };

    const m = window.DDM_DATA.MONSTER_DB[unit.monsterId];
    if (!m.magic) return { hasSkill: false, canCast: false, rangeCells: [], targets: [], missingReasons: [] };

    const skill = m.magic;
    const p = this.players[unit.owner];
    const rangeCells = this.getSkillRangeCells(unit, skill);
    const missingReasons = [];

    if (unit.castedThisTurn) {
      missingReasons.push('Đã dùng kỹ năng lượt này');
    }
    if (this.ruleTier !== 'easy' && unit.cooldownLeft > 0) {
      missingReasons.push(`Hồi chiêu: còn ${unit.cooldownLeft} lượt`);
    }
    if (this.ruleTier === 'hard' && skill.mustNotMoved && unit.movedThisTurn) {
      missingReasons.push('Yêu cầu đứng yên chưa di chuyển');
    }
    if (this.ruleTier === 'hard' && skill.mustNotAttacked && unit.attackedThisTurn) {
      missingReasons.push('Yêu cầu chưa tấn công lượt này');
    }
    if ((skill.targetType === 'EMPTY_TILE') && unit.stunned) {
      missingReasons.push('Đang bị trói chân không thể tốc biến');
    }

    const costs = this.getEffectiveSkillCosts(skill.costs);
    Object.entries(costs).forEach(([cType, reqAmt]) => {
      const have = p.crests[cType] || 0;
      if (have < reqAmt) {
        missingReasons.push(`Thiếu ${reqAmt - have}${window.DDM_DATA.CRESTS[cType].emoji}`);
      }
    });

    const enemyOwner = unit.owner === 1 ? 2 : 1;
    const targets = [];

    if (skill.targetType === 'SELF') {
      targets.push({ x: unit.x, y: unit.y, unit });
    } else if (skill.targetType === 'ENEMY') {
      rangeCells.forEach(([rx, ry]) => {
        const occ = this.getUnitAt(rx, ry);
        if (occ && occ.owner === enemyOwner) {
          targets.push({ x: rx, y: ry, unit: occ });
        }
      });
    } else if (skill.targetType === 'EMPTY_TILE') {
      rangeCells.forEach(([rx, ry]) => {
        const g = this.grid[ry][rx];
        if (g.tileOwner !== 0 && g.isLord === 0 && !this.getUnitAt(rx, ry)) {
          targets.push({ x: rx, y: ry });
        }
      });
    } else if (skill.targetType === 'ANY_UNIT') {
      rangeCells.forEach(([rx, ry]) => {
        const occ = this.getUnitAt(rx, ry);
        if (occ && occ.id !== unit.id && !occ.isItem) {
          targets.push({ x: rx, y: ry, unit: occ });
        }
      });
    } else if (skill.targetType === 'ALLY_WARP') {
      const landing = this.findWarpLandingTile(unit);
      if (landing) {
        rangeCells.forEach(([rx, ry]) => {
          const occ = this.getUnitAt(rx, ry);
          if (occ && occ.owner === unit.owner && occ.id !== unit.id && !occ.isItem) {
            if (Math.abs(occ.x - unit.x) + Math.abs(occ.y - unit.y) > 1) {
              targets.push({ x: rx, y: ry, unit: occ, landing });
            }
          }
        });
      }
    }

    const selfCast = skill.targetType === 'SELF';
    const canCast = missingReasons.length === 0 && targets.length > 0;

    return {
      hasSkill: true,
      canCast,
      selfCast,
      skill,
      costs,
      rangeCells,
      targets,
      missingReasons
    };
  }

  castUnitMagic(unitId, targetX, targetY, forcedBonus = null) {
    const unit = this.getUnitById(unitId);
    if (!unit) return { ok: false };

    const info = this.getMagicInfo(unitId);
    if (!info.canCast) return { ok: false, reason: info.missingReasons.join(', ') };

    const p = this.players[unit.owner];
    const m = window.DDM_DATA.MONSTER_DB[unit.monsterId];
    const skill = info.skill;
    const casterSnapshot = { ...unit, currentAtk: this.getUnitAtk(unit) };

    Object.entries(info.costs).forEach(([cType, amt]) => {
      p.crests[cType] -= amt;
    });

    unit.castedThisTurn = true;
    if (this.ruleTier !== 'easy' && skill.cooldown && skill.cooldown > 0) {
      unit.cooldownLeft = skill.cooldown;
    }

    const casualties = [];
    const hits = [];
    const fxStyle = skill.fxStyle || 'DARK_MAGIC';

    if (skill.type === 'BUFF_ATK') {
      unit.tempAtk += skill.value;
      this.addLog(`✨ [${m.name}] thi triển [${skill.name}] tăng +${skill.value} ATK!`, unit.owner === 1 ? 'p1' : 'p2');
      return { ok: true, skillName: skill.name, fxStyle, type: skill.type, casterSnapshot, casterPos: { x: unit.x, y: unit.y }, buff: skill.value, hits, casualties };
    }

    if (skill.type === 'EXTRA_ATK') {
      unit.tempAtk += skill.value;
      unit.attackedThisTurn = false;
      this.addLog(`⚔️ [${m.name}] kích hoạt [${skill.name}]: +${skill.value} ATK & Chém Liên Hoàn!`, unit.owner === 1 ? 'p1' : 'p2');
      return { ok: true, skillName: skill.name, fxStyle, type: skill.type, casterSnapshot, casterPos: { x: unit.x, y: unit.y }, buff: skill.value, hits, casualties };
    }

    if (skill.type === 'ORGOTH_ROLL') {
      const bonus = typeof forcedBonus === 'number' ? forcedBonus : [10, 15, 20][this.getSecureRandomInt(3)];
      unit.baseAtk += bonus;
      unit.hp = Math.min(unit.maxHp, unit.hp + 10);
      this.addLog(`🔥 [${m.name}] tung [${skill.name}]: Vĩnh viễn +${bonus} ATK & hồi 10 HP!`, 'alert');
      return { ok: true, skillName: skill.name, fxStyle, type: skill.type, casterSnapshot, casterPos: { x: unit.x, y: unit.y }, buff: bonus, forcedBonus: bonus, hits, casualties };
    }

    if (skill.type === 'SELF_EXPLODE') {
      const cx = unit.x;
      const cy = unit.y;
      this.units = this.units.filter(u => u.id !== unit.id);
      const enemyOwner = unit.owner === 1 ? 2 : 1;
      const victims = this.units.filter(
        u => u.owner === enemyOwner && Math.max(Math.abs(u.x - cx), Math.abs(u.y - cy)) <= 1
      );
      const firstVictimSnap = victims.length > 0 ? { ...victims[0] } : null;
      victims.forEach(v => {
        v.hp = Math.max(0, v.hp - skill.value);
        hits.push({ x: v.x, y: v.y, dmg: skill.value });
        if (v.hp <= 0) {
          casualties.push({ ...v });
          this.units = this.units.filter(u => u.id !== v.id);
        }
      });
      this.addLog(`💥 [${m.name}] KÍCH NỔ ĐỊA NGỤC quét ${victims.length} mục tiêu!`, 'alert');
      return { ok: true, skillName: skill.name, fxStyle, type: skill.type, casterSnapshot, targetSnapshot: firstVictimSnap, casterPos: { x: cx, y: cy }, hits, casualties };
    }

    if (skill.type === 'TELEPORT' || skill.type === 'TELEPORT_SHOCK') {
      const matchTile = info.targets.find(t => t.x === targetX && t.y === targetY);
      if (!matchTile) return { ok: false };

      const oldPos = { x: unit.x, y: unit.y };
      unit.x = targetX;
      unit.y = targetY;

      const relicPickup = this.checkRelicPickup(unit);

      if (skill.buffAtk) {
        unit.tempAtk += skill.buffAtk;
      }

      let shockedTargetSnap = null;
      if (skill.landingShock) {
        const enemyOwner = unit.owner === 1 ? 2 : 1;
        const adjEnemies = this.units.filter(
          u => u.owner === enemyOwner && (Math.abs(u.x - targetX) + Math.abs(u.y - targetY)) === 1
        );
        if (adjEnemies.length > 0) shockedTargetSnap = { ...adjEnemies[0] };
        adjEnemies.forEach(v => {
          v.hp = Math.max(0, v.hp - skill.landingShock);
          hits.push({ x: v.x, y: v.y, dmg: skill.landingShock });
          if (v.hp <= 0) {
            casualties.push({ ...v });
            this.removeUnitWithDeathEffects(v, hits, casualties);
          }
        });
      }

      this.addLog(
        `🌀 [${m.name}] thi triển [${skill.name}] dịch chuyển tới (${targetX + 1}, ${targetY + 1})${hits.length ? ` giật ${hits.length} địch!` : '!'}`,
        unit.owner === 1 ? 'p1' : 'p2'
      );

      return { ok: true, skillName: skill.name, fxStyle, type: skill.type, casterSnapshot, targetSnapshot: shockedTargetSnap, oldPos, casterPos: { x: targetX, y: targetY }, buff: skill.buffAtk || 0, relicPickup, hits, casualties };
    }

    if (skill.type === 'SWAP_POS') {
      const targetMatch = info.targets.find(t => t.x === targetX && t.y === targetY);
      if (!targetMatch || !targetMatch.unit) return { ok: false };

      const targetUnit = targetMatch.unit;
      const targetSnapshot = { ...targetUnit };
      const ox = unit.x;
      const oy = unit.y;
      unit.x = targetUnit.x;
      unit.y = targetUnit.y;
      targetUnit.x = ox;
      targetUnit.y = oy;

      const tm = window.DDM_DATA.MONSTER_DB[targetUnit.monsterId];
      this.addLog(`🌀 [${m.name}] dùng [${skill.name}] HOÁN ĐỔI VỊ TRÍ với [${tm.name}]!`, 'alert');

      return { ok: true, skillName: skill.name, fxStyle, type: skill.type, casterSnapshot, targetSnapshot, casterPos: { x: unit.x, y: unit.y }, targetPos: { x: targetUnit.x, y: targetUnit.y }, hits, casualties };
    }

    if (skill.targetType === 'ALLY_WARP') {
      const targetMatch = info.targets.find(t => t.x === targetX && t.y === targetY);
      if (!targetMatch || !targetMatch.unit || !targetMatch.landing) return { ok: false };

      const ally = targetMatch.unit;
      const targetSnapshot = { ...ally };
      ally.x = targetMatch.landing.x;
      ally.y = targetMatch.landing.y;
      const relicPickup = this.checkRelicPickup(ally);

      const am = window.DDM_DATA.MONSTER_DB[ally.monsterId];
      this.addLog(`🌀 Cổng Warp kéo [${am.name}] dịch chuyển tức thời tới (${ally.x + 1}, ${ally.y + 1})!`, 'alert');

      return { ok: true, skillName: skill.name, fxStyle, type: 'ALLY_WARP', casterSnapshot, targetSnapshot, casterPos: { x: ally.x, y: ally.y }, relicPickup, hits, casualties };
    }

    const targetMatch = info.targets.find(t => t.x === targetX && t.y === targetY);
    if (!targetMatch || !targetMatch.unit) return { ok: false };

    const target = targetMatch.unit;
    const targetSnapshot = { ...target, hpBefore: target.hp };
    target.hp = Math.max(0, target.hp - skill.value);
    targetSnapshot.hpAfter = target.hp;
    hits.push({ x: target.x, y: target.y, dmg: skill.value });

    let statusNote = '';
    if (this.ruleTier !== 'easy') {
      if (skill.stun && target.hp > 0) {
        target.stunned = true;
        statusNote += ' [Trói Chân]';
      }
      if (skill.burn && target.hp > 0) {
        target.burnDmg = skill.burn;
        statusNote += ` [Bỏng -${skill.burn}]`;
      }
    }

    const tm = window.DDM_DATA.MONSTER_DB[target.monsterId];
    this.addLog(
      `✨ [${m.name}] tung tuyệt kỹ [${skill.name}] vào [${tm.name}] (-${skill.value} HP)${statusNote}!`,
      unit.owner === 1 ? 'p1' : 'p2'
    );

    if (target.hp <= 0) {
      casualties.push({ ...target });
      this.removeUnitWithDeathEffects(target, hits, casualties);
    }

    if (skill.splash) {
      const enemyOwner = unit.owner === 1 ? 2 : 1;
      const adjEnemies = this.units.filter(
        u => u.owner === enemyOwner && u.id !== target.id && (Math.abs(u.x - targetX) + Math.abs(u.y - targetY)) === 1
      );
      adjEnemies.forEach(v => {
        v.hp = Math.max(0, v.hp - skill.splash);
        hits.push({ x: v.x, y: v.y, dmg: skill.splash });
        if (v.hp <= 0) {
          casualties.push({ ...v });
          this.removeUnitWithDeathEffects(v, hits, casualties);
        }
      });
    }

    return {
      ok: true,
      skillName: skill.name,
      fxStyle,
      type: skill.type,
      casterSnapshot,
      targetSnapshot,
      primaryDmg: skill.value,
      statusNote: statusNote.trim(),
      casterPos: { x: unit.x, y: unit.y },
      targetPos: { x: targetX, y: targetY },
      hits,
      casualties
    };
  }

  endTurn() {
    if (this.phase === 'GAMEOVER') return { burnEvents: [] };

    const endingPlayer = this.currentPlayer;
    const burnCasualties = [];
    const burnEvents = [];
    for (const u of [...this.units]) {
      u.tempAtk = 0;
      u.movedThisTurn = false;
      u.attackedThisTurn = false;
      u.castedThisTurn = false;

      if (u.owner === endingPlayer) {
        if (u.stunned) u.stunned = false;
        if (u.burnDmg > 0) {
          const dmg = u.burnDmg;
          const snap = { ...u, hpBefore: u.hp };
          u.hp = Math.max(0, u.hp - dmg);
          snap.hpAfter = u.hp;
          const died = u.hp <= 0;
          const m = window.DDM_DATA.MONSTER_DB[u.monsterId];
          this.addLog(`🔥 [${m.name}] chịu sát thương Bỏng/Độc -${dmg} HP${died ? ' và gục ngã!' : '!'}`, 'alert');
          burnEvents.push({
            unitSnapshot: snap,
            monsterName: m ? m.name : '',
            x: u.x,
            y: u.y,
            dmg,
            died,
            isPoison: !!(u.poisoned)
          });
          u.burnDmg = 0;
          if (died) {
            this.removeUnitWithDeathEffects(u, [], burnCasualties);
          }
        }
      }
    }

    this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
    if (this.currentPlayer === 1) {
      this.turnNumber += 1;
    }

    this.units.forEach(u => {
      if (u.owner === this.currentPlayer && u.cooldownLeft > 0) {
        u.cooldownLeft -= 1;
      }
    });

    this.phase = 'ROLL';
    this.lastRoll = null;
    // Keep player's valid manual hand if they still have 3 unused dice, only auto-fill missing slots!
    this.autoSelectThreeDice(this.currentPlayer, true);
    return { burnEvents };
  }
}

window.DDMEngine = DDMEngine;
