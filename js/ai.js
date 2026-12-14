/**
 * Dungeon Dice Monsters v3.0 - Balanced 3-Tier Tactical AI
 * Tiers:
 * - 'easy' (Tập Sự): Nhập môn dễ thở, ngẫu nhiên vừa phải, ít phòng ngự gắt.
 * - 'normal' (Cao Thủ): Chiến thuật cân bằng, biết rút 1 quân về bọc lót & tranh Thánh Tích.
 * - 'hard' (Vua Trò Chơi): Đỉnh cao AI toàn diện nhất! Kết hợp tối ưu Mọi Chiến Thuật:
 *   + Lord Threat Radar & Defensive Recall (điều 1–2 quân bọc lót Chúa Tể)
 *   + Tranh chấp Thánh Tích Pha Lê Ngàn Năm giữa sân (Relic Control)
 *   + Kích hoạt Thức Tỉnh Chúa Tể (Master Ability) đúng thời điểm nguy cấp / tổng tấn công
 *   + Tính toán Tương Khắc Tộc Hệ (+10 ATK) & Phản Đòn Khiên / Cạm Bẫy
 *   + Dịch Chuyển / Tốc Biến / Hoán Vị Rinnegan / Cổng Warp Vortex
 */

class DDM_AI {
  constructor(engine) {
    this.engine = engine;
  }

  /**
   * Analyze if Player 1's monsters are threatening AI's Monster Lord (P2 at top)
   */
  evaluateLordThreat() {
    const aiLord = this.engine.players[2];
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];

    // BFS distance from AI Lord outward along opened dungeon tiles
    const distFromAILord = new Map();
    const queue = [];

    for (const [dx, dy] of dirs) {
      const nx = aiLord.lordX + dx;
      const ny = aiLord.lordY + dy;
      if (nx >= 0 && nx < this.engine.cols && ny >= 0 && ny < this.engine.rows) {
        if (this.engine.grid[ny][nx].tileOwner !== 0 && this.engine.grid[ny][nx].isLord === 0) {
          const k = `${nx},${ny}`;
          distFromAILord.set(k, 1);
          queue.push([nx, ny]);
        }
      }
    }

    while (queue.length > 0) {
      const [cx, cy] = queue.shift();
      const cd = distFromAILord.get(`${cx},${cy}`);
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= this.engine.cols || ny < 0 || ny >= this.engine.rows) continue;
        if (this.engine.grid[ny][nx].tileOwner === 0 || this.engine.grid[ny][nx].isLord !== 0) continue;
        const nk = `${nx},${ny}`;
        if (!distFromAILord.has(nk)) {
          distFromAILord.set(nk, cd + 1);
          queue.push([nx, ny]);
        }
      }
    }

    const invaders = [];
    for (const u of this.engine.units) {
      if (u.owner !== 1 || u.isItem || this.engine.getUnitAtk(u) <= 0) continue;
      const walkDist = distFromAILord.has(`${u.x},${u.y}`) ? distFromAILord.get(`${u.x},${u.y}`) : Infinity;
      const manhattan = Math.abs(u.x - aiLord.lordX) + Math.abs(u.y - aiLord.lordY);

      if (walkDist <= 6 || manhattan <= 4) {
        invaders.push({
          unit: u,
          walkDist,
          manhattan,
          urgency: (walkDist <= 3 || manhattan <= 2) ? 'CRITICAL' : 'HIGH'
        });
      }
    }

    invaders.sort((a, b) => Math.min(a.walkDist, a.manhattan) - Math.min(b.walkDist, b.manhattan));

    // Check how many AI defenders are already near AI Lord
    const currentGuards = this.engine.units.filter(u => {
      if (u.owner !== 2 || u.isItem) return false;
      const d = Math.abs(u.x - aiLord.lordX) + Math.abs(u.y - aiLord.lordY);
      return d <= 3;
    });

    return {
      underThreat: invaders.length > 0,
      critical: invaders.some(inv => inv.urgency === 'CRITICAL'),
      invaders,
      distFromAILord,
      currentGuardsCount: currentGuards.length
    };
  }

  chooseDice() {
    const p = this.engine.players[2];
    const diff = this.engine.aiDifficulty;
    const unused = this.engine.getAvailablePool(2);

    if (unused.length <= 3) {
      p.selectedDiceUids = unused.map(d => d.uid);
      return;
    }

    const byLv = { 1: [], 2: [], 3: [], 4: [] };
    unused.forEach(d => {
      const m = window.DDM_DATA.MONSTER_DB[d.monsterId];
      byLv[m.level].push(d);
    });

    const threat = this.evaluateLordThreat();
    const connected = this.areLordsConnected();
    const myCombatUnits = this.engine.units.filter(u => u.owner === 2 && !u.isItem).length;

    let lvOrder;
    if (diff === 'easy') {
      // Tập Sự: thích gọi quái nhỏ mở đường, đôi khi chọn ngẫu nhiên không tối ưu
      if (Math.random() < 0.35) {
        const shuffled = [...unused].sort(() => Math.random() - 0.5);
        p.selectedDiceUids = shuffled.slice(0, 3).map(d => d.uid);
        return;
      }
      lvOrder = [1, 2, 3, 4];
    } else if (threat.critical && myCombatUnits < 2) {
      // Need an emergency defender RIGHT NOW -> high probability Lv2 or Lv1 summon!
      lvOrder = [2, 1, 3, 4];
    } else if (!connected || this.engine.countOwnedTiles(2) < 13) {
      // Fast path expansion early game
      lvOrder = [1, 2, 3, 4];
    } else if (diff === 'hard') {
      // Vua Trò Chơi: Mid-late game: prioritize Lv3/Lv2 elites and mix Lv4 boss dice when crests needed
      lvOrder = [3, 2, 1, 4];
      if (myCombatUnits >= 2 && byLv[4].length >= 1 && Math.random() < 0.42) {
        const bossDie = byLv[4][0];
        const pairLv = byLv[3].length >= 2 ? 3 : (byLv[2].length >= 2 ? 2 : 1);
        if (byLv[pairLv].length >= 2) {
          p.selectedDiceUids = [byLv[pairLv][0].uid, byLv[pairLv][1].uid, bossDie.uid];
          return;
        }
      }
    } else {
      // Cao Thủ
      lvOrder = [2, 3, 1, 4];
    }

    // Prefer combat monsters over pure items if under threat
    for (const lv of lvOrder) {
      const sortedLv = [...byLv[lv]].sort((a, b) => {
        const ma = window.DDM_DATA.MONSTER_DB[a.monsterId];
        const mb = window.DDM_DATA.MONSTER_DB[b.monsterId];
        if (threat.underThreat && ma.isItem !== mb.isItem) return ma.isItem ? 1 : -1;
        return (mb.atk + mb.def) - (ma.atk + ma.def);
      });

      if (sortedLv.length >= 3) {
        p.selectedDiceUids = sortedLv.slice(0, 3).map(d => d.uid);
        return;
      }
    }

    for (const lv of lvOrder) {
      if (byLv[lv].length === 2) {
        const extra = unused.find(d => !byLv[lv].includes(d));
        p.selectedDiceUids = [byLv[lv][0].uid, byLv[lv][1].uid, extra.uid];
        return;
      }
    }

    p.selectedDiceUids = unused.slice(0, 3).map(d => d.uid);
  }

  areLordsConnected() {
    const p1 = this.engine.players[1];
    const p2 = this.engine.players[2];
    const visited = new Set([`${p2.lordX},${p2.lordY}`]);
    const queue = [[p2.lordX, p2.lordY]];
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];

    while (queue.length > 0) {
      const [cx, cy] = queue.shift();
      if (cx === p1.lordX && cy === p1.lordY) return true;
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= this.engine.cols || ny < 0 || ny >= this.engine.rows) continue;
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;
        if (this.engine.grid[ny][nx].tileOwner !== 0) {
          visited.add(key);
          queue.push([nx, ny]);
        }
      }
    }
    return false;
  }

  pickBestSummonDie(summonableDice) {
    if (!summonableDice || summonableDice.length === 0) return null;
    const threat = this.evaluateLordThreat();

    const sorted = [...summonableDice].sort((a, b) => {
      const ma = window.DDM_DATA.MONSTER_DB[a.monsterId];
      const mb = window.DDM_DATA.MONSTER_DB[b.monsterId];
      // Under threat: prioritize Blast Orb ambush or high DEF/ATK combat monster, avoid passive Warp Vortex
      if (threat.underThreat) {
        if (ma.id === 'warp_vortex' && mb.id !== 'warp_vortex') return 1;
        if (mb.id === 'warp_vortex' && ma.id !== 'warp_vortex') return -1;
        return (mb.atk + mb.def + mb.hp) - (ma.atk + ma.def + ma.hp);
      }
      if (ma.isItem !== mb.isItem) return ma.isItem ? 1 : -1;
      return (mb.atk + mb.hp) - (ma.atk + ma.hp);
    });
    return sorted[0];
  }

  findBestDungeonPlacement(dieChoice) {
    const p1 = this.engine.players[1];
    const p2 = this.engine.players[2];
    const mData = window.DDM_DATA.MONSTER_DB[dieChoice.monsterId];
    const diff = this.engine.aiDifficulty;
    const threat = this.evaluateLordThreat();

    const candidates = [];
    const netsCount = window.DDM_DATA.CUBE_NETS.length;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];

    for (let netIdx = 0; netIdx < netsCount; netIdx++) {
      for (let rot = 0; rot < 4; rot++) {
        for (const flip of [false, true]) {
          for (let y = 0; y < this.engine.rows; y++) {
            for (let x = 0; x < this.engine.cols; x++) {
              const check = this.engine.canPlaceDungeon(2, x, y, netIdx, rot, flip);
              if (!check.valid) continue;

              let score = 0;

              // CASE A: DEFENSIVE PLACEMENT WHEN AI LORD IS THREATENED!
              if (threat.underThreat && diff !== 'easy' && !mData.isItem) {
                const topInvader = threat.invaders[0].unit;
                const distToInvader = Math.abs(x - topInvader.x) + Math.abs(y - topInvader.y);
                const distToAILord = Math.abs(x - p2.lordX) + Math.abs(y - p2.lordY);

                // Reward spawning right between the invader and AI's Lord, or right next to invader to kill it!
                score += (20 - distToInvader) * 16 + (15 - distToAILord) * 10;
                if (distToInvader === 1 && this.engine.players[2].crests.ATK >= 1) {
                  score += 90; // Immediate counter-strike!
                }
                // Penalize opening a bridge directly from invader into AI Lord!
                let helpsInvaderReachLord = false;
                for (const [tx, ty] of check.coords) {
                  if (Math.abs(tx - p2.lordX) + Math.abs(ty - p2.lordY) === 1 && !(tx === x && ty === y)) {
                    helpsInvaderReachLord = true;
                  }
                }
                if (helpsInvaderReachLord) score -= 45;
              } else {
                // CASE B: OFFENSIVE MARCH TOWARD PLAYER 1 LORD
                let minTileDistToEnemyLord = Infinity;
                let touchesP1Tile = false;

                for (const [tx, ty] of check.coords) {
                  const d = Math.abs(tx - p1.lordX) + Math.abs(ty - p1.lordY);
                  if (d < minTileDistToEnemyLord) minTileDistToEnemyLord = d;

                  for (const [dx, dy] of dirs) {
                    const nx = tx + dx;
                    const ny = ty + dy;
                    if (nx >= 0 && nx < this.engine.cols && ny >= 0 && ny < this.engine.rows) {
                      if (this.engine.grid[ny][nx].tileOwner === 1) {
                        touchesP1Tile = true;
                      }
                    }
                  }
                }

                const anchorDistToLord = Math.abs(x - p1.lordX) + Math.abs(y - p1.lordY);
                score += (40 - minTileDistToEnemyLord) * 13 + (40 - anchorDistToLord) * 6;
                if (touchesP1Tile) score += 32;
                if (anchorDistToLord === 1 && !mData.isItem) score += 185; // Spawn right beside P1 Lord!

                // Vua Trò Chơi & Cao Thủ: Contested Millennium Relic capture bonus!
                if (diff !== 'easy' && this.engine.relics && this.engine.relics.length > 0) {
                  for (const rel of this.engine.relics) {
                    if (x === rel.x && y === rel.y && !mData.isItem) {
                      score += (diff === 'hard' ? 75 : 40); // Instant Relic capture on summon!
                    } else if (check.coords.some(([tx, ty]) => tx === rel.x && ty === rel.y)) {
                      score += (diff === 'hard' ? 28 : 15);
                    }
                  }
                }
              }

              // Adjacent enemy unit tactics (with Tribe Affinity awareness in Hard mode!)
              for (const [dx, dy] of dirs) {
                const occ = this.engine.getUnitAt(x + dx, y + dy);
                if (occ && occ.owner === 1) {
                  const occM = window.DDM_DATA.MONSTER_DB[occ.monsterId];
                  const tBonus = diff === 'hard' ? window.DDM_DATA.getTribeAdvantageBonus(mData.tribe, occM.tribe) : 0;
                  if (mData.id === 'blast_orb') {
                    score += 65; // Plant bomb right next to enemy!
                  } else if (!mData.isItem && (mData.atk + tBonus) >= occ.hp && this.engine.players[2].crests.ATK >= 1) {
                    score += 55;
                  } else if (!mData.isItem && this.engine.getUnitAtk(occ) >= mData.hp && !threat.critical) {
                    score -= 24;
                  }
                }
              }

              if (diff === 'easy') {
                score += (Math.random() - 0.5) * 65;
              } else if (diff === 'normal') {
                score += (Math.random() - 0.5) * 18;
              }

              candidates.push({ x, y, netIdx, rot, flip, score });
            }
          }
        }
      }
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.score - a.score);
    return candidates[0];
  }

  /**
   * Compute distance map to target coordinate (txGoal, tyGoal) along opened dungeon tiles
   */
  computeDistanceMapTo(txGoal, tyGoal) {
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    const distMap = new Map();
    const seeds = [];

    // If goal itself is a walkable dungeon tile
    if (
      txGoal >= 0 && txGoal < this.engine.cols &&
      tyGoal >= 0 && tyGoal < this.engine.rows &&
      this.engine.grid[tyGoal][txGoal].tileOwner !== 0 &&
      this.engine.grid[tyGoal][txGoal].isLord === 0
    ) {
      seeds.push([txGoal, tyGoal]);
    } else {
      // Seed orthogonal dungeon tiles next to goal (e.g., Lord pedestal)
      for (const [dx, dy] of dirs) {
        const nx = txGoal + dx;
        const ny = tyGoal + dy;
        if (nx >= 0 && nx < this.engine.cols && ny >= 0 && ny < this.engine.rows) {
          if (this.engine.grid[ny][nx].tileOwner !== 0 && this.engine.grid[ny][nx].isLord === 0) {
            seeds.push([nx, ny]);
          }
        }
      }
    }

    if (seeds.length === 0) {
      let bestM = Infinity;
      for (let y = 0; y < this.engine.rows; y++) {
        for (let x = 0; x < this.engine.cols; x++) {
          if (this.engine.grid[y][x].tileOwner !== 0 && this.engine.grid[y][x].isLord === 0) {
            const md = Math.abs(x - txGoal) + Math.abs(y - tyGoal);
            if (md < bestM) bestM = md;
          }
        }
      }
      for (let y = 0; y < this.engine.rows; y++) {
        for (let x = 0; x < this.engine.cols; x++) {
          if (this.engine.grid[y][x].tileOwner !== 0 && this.engine.grid[y][x].isLord === 0) {
            const md = Math.abs(x - txGoal) + Math.abs(y - tyGoal);
            if (md <= bestM + 1) seeds.push([x, y]);
          }
        }
      }
    }

    const queue = [];
    seeds.forEach(([sx, sy]) => {
      const k = `${sx},${sy}`;
      distMap.set(k, 0);
      queue.push([sx, sy]);
    });

    while (queue.length > 0) {
      const [cx, cy] = queue.shift();
      const cd = distMap.get(`${cx},${cy}`);
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= this.engine.cols || ny < 0 || ny >= this.engine.rows) continue;
        if (this.engine.grid[ny][nx].tileOwner === 0 || this.engine.grid[ny][nx].isLord !== 0) continue;
        const nk = `${nx},${ny}`;
        if (!distMap.has(nk)) {
          distMap.set(nk, cd + 1);
          queue.push([nx, ny]);
        }
      }
    }

    return distMap;
  }

  computeGoalDistanceMap() {
    const p1 = this.engine.players[1];
    return this.computeDistanceMapTo(p1.lordX, p1.lordY);
  }

  /**
   * Decide whether AI should unleash its 1x-per-match Monster Lord Awakening Master Skill!
   */
  shouldCastMasterSkill() {
    const info = this.engine.getMasterSkillInfo(2);
    if (!info.canCast) return false;
    const diff = this.engine.aiDifficulty;
    if (diff === 'easy') return this.engine.players[2].hearts === 1 && Math.random() < 0.5;

    const myUnits = this.engine.units.filter(u => u.owner === 2 && !u.isItem);
    const enemyUnits = this.engine.units.filter(u => u.owner === 1 && !u.isItem);
    const threat = this.evaluateLordThreat();

    // Vua Trò Chơi & Cao Thủ: fire immediately when down to 1 heart, OR when >=2 units are on field ready to benefit!
    if (this.engine.players[2].hearts === 1) return true;
    if (threat.critical && (myUnits.length >= 1 || enemyUnits.length >= 1)) return true;
    if (myUnits.length >= 2 || enemyUnits.length >= 2) return true;
    return false;
  }

  /**
   * Choose best Skill action for an AI unit (supports Damage, Buff, Teleport, Rinnegan Swap, Warp Vortex!)
   */
  chooseSkillTarget(unit) {
    const mInfo = this.engine.getMagicInfo(unit.id);
    if (!mInfo.canCast) return null;

    const skill = mInfo.skill;
    const p1 = this.engine.players[1];
    const p2 = this.engine.players[2];
    const threat = this.evaluateLordThreat();

    // 1. Blast Orb Self Explode: only if >= 1 Player 1 unit is in 8-way blast radius!
    if (skill.type === 'SELF_EXPLODE') {
      const adjEnemies = this.engine.units.filter(
        eu => eu.owner === 1 && Math.max(Math.abs(eu.x - unit.x), Math.abs(eu.y - unit.y)) <= 1
      );
      return adjEnemies.length > 0 ? { x: unit.x, y: unit.y } : null;
    }

    // 2. Self Buffs (Orgoth, Celtic, Twin Swords)
    if (mInfo.selfCast) {
      if (skill.type === 'EXTRA_ATK') {
        // Only cast Extra Attack AFTER having attacked once AND still adjacent to an enemy or Lord!
        if (!unit.attackedThisTurn) return null;
        const hasAdj = (Math.abs(unit.x - p1.lordX) + Math.abs(unit.y - p1.lordY) === 1) ||
          this.engine.units.some(eu => eu.owner === 1 && (Math.abs(eu.x - unit.x) + Math.abs(eu.y - unit.y)) === 1);
        return hasAdj && p2.crests.ATK >= 2 ? { x: unit.x, y: unit.y } : null;
      }
      if (skill.type === 'BUFF_ATK') {
        const nearAction = (Math.abs(unit.x - p1.lordX) + Math.abs(unit.y - p1.lordY) <= 2) ||
          this.engine.units.some(eu => eu.owner === 1 && (Math.abs(eu.x - unit.x) + Math.abs(eu.y - unit.y)) <= 2);
        return nearAction ? { x: unit.x, y: unit.y } : null;
      }
      return { x: unit.x, y: unit.y }; // Orgoth permanent buff always great!
    }

    // 3. Teleport / Teleport-Shock (Strike Ninja, Minato, Mighty Mage, Thunderball)
    if (skill.type === 'TELEPORT' || skill.type === 'TELEPORT_SHOCK') {
      const curDistLord = Math.abs(unit.x - p1.lordX) + Math.abs(unit.y - p1.lordY);
      let bestTile = null;
      let bestVal = 4; // Must gain meaningful advantage to spend crests

      mInfo.targets.forEach(t => {
        let val = 0;
        if (threat.critical && threat.currentGuardsCount === 0) {
          // Teleport BACK to intercept invader threatening AI Lord!
          const inv = threat.invaders[0].unit;
          const oldD = Math.abs(unit.x - inv.x) + Math.abs(unit.y - inv.y);
          const newD = Math.abs(t.x - inv.x) + Math.abs(t.y - inv.y);
          val = (oldD - newD) * 6;
          if (newD === 1) val += 30;
        } else {
          // Teleport closer to P1 Lord!
          const newDistLord = Math.abs(t.x - p1.lordX) + Math.abs(t.y - p1.lordY);
          val = (curDistLord - newDistLord) * 5;
          if (newDistLord === 1) val += 80; // Teleport right onto P1 Lord's doorstep!
        }

        if (skill.landingShock) {
          const hitCount = this.engine.units.filter(
            eu => eu.owner === 1 && (Math.abs(eu.x - t.x) + Math.abs(eu.y - t.y)) === 1
          ).length;
          val += hitCount * 22;
        }

        if (val > bestVal) {
          bestVal = val;
          bestTile = t;
        }
      });

      return bestTile;
    }

    // 4. Rinnegan Swap Position (Amenotejikara)
    if (skill.type === 'SWAP_POS') {
      let bestSwap = null;
      let bestVal = 10;

      mInfo.targets.forEach(t => {
        const tu = t.unit;
        if (!tu) return;
        let val = 0;

        if (tu.owner === 1) {
          // Swap an enemy invader AWAY from AI Lord!
          const enemyDistAILord = Math.abs(tu.x - p2.lordX) + Math.abs(tu.y - p2.lordY);
          const myDistAILord = Math.abs(unit.x - p2.lordX) + Math.abs(unit.y - p2.lordY);
          if (enemyDistAILord <= 3 && myDistAILord > enemyDistAILord + 1) {
            val += (myDistAILord - enemyDistAILord) * 15;
          }
          // Or swap self with an enemy standing near P1 Lord to infiltrate P1 base!
          const enemyDistP1Lord = Math.abs(tu.x - p1.lordX) + Math.abs(tu.y - p1.lordY);
          const myDistP1Lord = Math.abs(unit.x - p1.lordX) + Math.abs(unit.y - p1.lordY);
          if (enemyDistP1Lord <= 2 && myDistP1Lord > enemyDistP1Lord + 1) {
            val += 35;
          }
        }
        if (val > bestVal) {
          bestVal = val;
          bestSwap = t;
        }
      });

      return bestSwap;
    }

    // 5. Warp Vortex Pull Ally
    if (skill.targetType === 'ALLY_WARP') {
      const portalDistGoal = Math.abs(unit.x - p1.lordX) + Math.abs(unit.y - p1.lordY);
      let bestAlly = null;
      let bestGain = 2;

      mInfo.targets.forEach(t => {
        const allyDistGoal = Math.abs(t.unit.x - p1.lordX) + Math.abs(t.unit.y - p1.lordY);
        const gain = allyDistGoal - portalDistGoal;
        if (gain > bestGain) {
          bestGain = gain;
          bestAlly = t;
        }
      });
      return bestAlly;
    }

    // 6. Ranged Enemy Damage (Prioritize Lethal > Invader near AI Lord > High ATK threat)
    if (mInfo.targets.length > 0) {
      const scored = mInfo.targets.map(t => {
        const eu = t.unit;
        let sc = 20;
        if (eu.hp <= (skill.value || 15)) sc += 50; // Lethal kill!
        const distAILord = Math.abs(eu.x - p2.lordX) + Math.abs(eu.y - p2.lordY);
        if (distAILord <= 4) sc += 35; // Protect AI Lord!
        sc += this.engine.getUnitAtk(eu);
        return { t, sc };
      });
      scored.sort((a, b) => b.sc - a.sc);
      return scored[0].t;
    }

    return null;
  }

  /**
   * Smart Movement Planner: Supports both Offensive Push & Defensive Recall to protect AI Lord!
   */
  chooseMoveDestination(unit, assignAsDefender = false) {
    const reach = this.engine.getReachableCells(unit.id);
    if (reach.size === 0) return null;

    const p1 = this.engine.players[1];
    const p2 = this.engine.players[2];
    const threat = this.evaluateLordThreat();

    // If assigned as Home Guard while AI Lord is under threat, march toward the top invader / AI Lord!
    if (assignAsDefender && threat.underThreat && this.engine.aiDifficulty !== 'easy') {
      const inv = threat.invaders[0].unit;
      const defDistMap = this.computeDistanceMapTo(inv.x, inv.y);
      const curD = defDistMap.has(`${unit.x},${unit.y}`) ? defDistMap.get(`${unit.x},${unit.y}`) : 999;

      let bestDefDest = null;
      let bestDefScore = 1;

      reach.forEach(dest => {
        const dInv = defDistMap.has(`${dest.x},${dest.y}`) ? defDistMap.get(`${dest.x},${dest.y}`) : 999;
        const adjInv = (Math.abs(dest.x - inv.x) + Math.abs(dest.y - inv.y)) === 1;
        const adjAILord = (Math.abs(dest.x - p2.lordX) + Math.abs(dest.y - p2.lordY)) <= 2;

        let sc = (curD - dInv) * 22 - dest.crestCost;
        if (adjInv && p2.crests.ATK >= 1) sc += 95; // Intercept & strike invader!
        if (adjAILord) sc += 35; // Bodyblock around AI Lord!

        if (sc > bestDefScore) {
          bestDefScore = sc;
          bestDefDest = dest;
        }
      });

      if (bestDefDest) {
        return { ...bestDefDest, isDefensiveMove: true };
      }
    }

    // Standard Offensive Advance toward Player 1's Monster Lord
    const distMap = this.computeGoalDistanceMap();
    const curDist = distMap.has(`${unit.x},${unit.y}`) ? distMap.get(`${unit.x},${unit.y}`) : 999;

    // Preserve MOVE crests if needed for an imminent deadly skill (King of Games / Vua Trò Chơi)
    const mData = window.DDM_DATA.MONSTER_DB[unit.monsterId];
    const diff = this.engine.aiDifficulty;
    const keepMoveReserve = (diff === 'hard' && p2.crests.MOVE <= 2 && curDist > 6) ? 1 : 0;

    let bestDest = null;
    let bestScore = 2;

    reach.forEach(dest => {
      if (p2.crests.MOVE - dest.crestCost < keepMoveReserve && !(Math.abs(dest.x - p1.lordX) + Math.abs(dest.y - p1.lordY) === 1)) {
        return;
      }

      const dGoal = distMap.has(`${dest.x},${dest.y}`) ? distMap.get(`${dest.x},${dest.y}`) : 999;
      const adjLord = (Math.abs(dest.x - p1.lordX) + Math.abs(dest.y - p1.lordY)) === 1;
      const adjEnemy = this.engine.units.find(
        eu => eu.owner === 1 && (Math.abs(eu.x - dest.x) + Math.abs(eu.y - dest.y)) === 1
      );

      let sc = (curDist - dGoal) * 20 - dest.crestCost * 1.4;
      if (adjLord) sc += 260;

      // Step onto Millennium Crystal Relic for instant free crests!
      if (diff !== 'easy' && this.engine.getRelicAt(dest.x, dest.y)) {
        sc += (diff === 'hard' ? 85 : 48);
      }

      if (adjEnemy && p2.crests.ATK >= 1) {
        const enemyM = window.DDM_DATA.MONSTER_DB[adjEnemy.monsterId];
        const tBonus = diff === 'hard' ? window.DDM_DATA.getTribeAdvantageBonus(mData.tribe, enemyM.tribe) : 0;
        if ((this.engine.getUnitAtk(unit) + tBonus) >= adjEnemy.hp) sc += 65;
        else sc += 25 + (tBonus > 0 ? 15 : 0);
      }

      // Avoid moving if monster has a stationary ultimate ready next check unless reaching Lord
      if (mData.magic && mData.magic.mustNotMoved && !adjLord && unit.cooldownLeft === 0 && p2.crests.MAGIC >= 3) {
        sc -= 45;
      }

      if (diff === 'easy') {
        sc += (Math.random() - 0.5) * 28;
      }

      if (sc > bestScore) {
        bestScore = sc;
        bestDest = dest;
      }
    });

    return bestDest;
  }

  decideDefenseReaction(attackerId, defenderId) {
    const opts = this.engine.getDefenseOptions(attackerId, defenderId);
    const defender = this.engine.getUnitById(defenderId);
    if (!defender) return 'NONE';

    const diff = this.engine.aiDifficulty;
    if (diff === 'easy' && Math.random() < 0.35) {
      return 'NONE';
    }

    const aiLord = this.engine.players[2];
    const isHomeGuard = (Math.abs(defender.x - aiLord.lordX) + Math.abs(defender.y - aiLord.lordY)) <= 4;

    if (opts.canTrap && (opts.atkVal >= 15 || opts.dmgIfNone >= defender.hp)) {
      return 'TRAP';
    }

    if (opts.canDefend) {
      if (opts.reflectIfDef > 0) return 'DEF'; // Free counter damage!
      if (opts.dmgIfNone >= defender.hp && opts.dmgIfDef < defender.hp) return 'DEF'; // Save life!
      if (isHomeGuard && opts.dmgIfDef < opts.dmgIfNone) return 'DEF'; // Protect Lord guard at all costs!
      if (opts.dmgIfNone - opts.dmgIfDef >= 15) return 'DEF';
    }

    if (opts.canTrap) return 'TRAP';

    return 'NONE';
  }
}

window.DDM_AI = DDM_AI;
