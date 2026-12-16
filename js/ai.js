/**
 * Dungeon Dice Monsters v4.0 - Tactical AI & Human Dungeon-Net Placement Advisor
 * Includes:
 * - 3-Tier Enemy AI (Tập Sự / Cao Thủ / Vua Trò Chơi)
 * - NEW v4.0: suggestBestPlacementsForPlayer(playerId, monsterId, maxResults)
 *   Evaluates all 8 Cube Nets x 4 Rotations x 2 Flips x Board Positions to recommend
 *   optimal dungeon shapes & anchor points for human players with tactical reasoning!
 */

class DDM_AI {
  constructor(engine) {
    this.engine = engine;
  }

  /**
   * Analyze if enemy monsters are threatening `ownerId`'s Monster Lord
   */
  evaluateLordThreatFor(ownerId = 2) {
    const myLord = this.engine.players[ownerId];
    const enemyId = ownerId === 1 ? 2 : 1;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];

    const distFromMyLord = new Map();
    const queue = [];

    for (const [dx, dy] of dirs) {
      const nx = myLord.lordX + dx;
      const ny = myLord.lordY + dy;
      if (nx >= 0 && nx < this.engine.cols && ny >= 0 && ny < this.engine.rows) {
        if (this.engine.grid[ny][nx].tileOwner !== 0 && this.engine.grid[ny][nx].isLord === 0) {
          const k = `${nx},${ny}`;
          distFromMyLord.set(k, 1);
          queue.push([nx, ny]);
        }
      }
    }

    while (queue.length > 0) {
      const [cx, cy] = queue.shift();
      const cd = distFromMyLord.get(`${cx},${cy}`);
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= this.engine.cols || ny < 0 || ny >= this.engine.rows) continue;
        if (this.engine.grid[ny][nx].tileOwner === 0 || this.engine.grid[ny][nx].isLord !== 0) continue;
        const nk = `${nx},${ny}`;
        if (!distFromMyLord.has(nk)) {
          distFromMyLord.set(nk, cd + 1);
          queue.push([nx, ny]);
        }
      }
    }

    const invaders = [];
    for (const u of this.engine.units) {
      if (u.owner !== enemyId || u.isItem || this.engine.getUnitAtk(u) <= 0) continue;
      const walkDist = distFromMyLord.has(`${u.x},${u.y}`) ? distFromMyLord.get(`${u.x},${u.y}`) : Infinity;
      const manhattan = Math.abs(u.x - myLord.lordX) + Math.abs(u.y - myLord.lordY);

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

    const currentGuards = this.engine.units.filter(u => {
      if (u.owner !== ownerId || u.isItem) return false;
      const d = Math.abs(u.x - myLord.lordX) + Math.abs(u.y - myLord.lordY);
      return d <= 3;
    });

    return {
      underThreat: invaders.length > 0,
      critical: invaders.some(inv => inv.urgency === 'CRITICAL'),
      invaders,
      distFromAILord: distFromMyLord,
      currentGuardsCount: currentGuards.length
    };
  }

  evaluateLordThreat() {
    return this.evaluateLordThreatFor(2);
  }

  /**
   * NEW v4.0: AI Optimal Dungeon Shape & Placement Advisor for Human Players (P1 or P2!)
   * Returns top `maxResults` ranked candidates: { x, y, netIdx, rot, flip, score, reason }
   */
  suggestBestPlacementsForPlayer(playerId, monsterId, maxResults = 3) {
    const me = this.engine.players[playerId];
    const enemyId = playerId === 1 ? 2 : 1;
    const enemy = this.engine.players[enemyId];
    const mData = window.DDM_DATA.MONSTER_DB[monsterId];
    if (!me || !enemy || !mData) return [];

    const threat = this.evaluateLordThreatFor(playerId);
    const netsCount = window.DDM_DATA.CUBE_NETS.length;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    const candidates = [];

    for (let netIdx = 0; netIdx < netsCount; netIdx++) {
      for (let rot = 0; rot < 4; rot++) {
        for (const flip of [false, true]) {
          for (let y = 0; y < this.engine.rows; y++) {
            for (let x = 0; x < this.engine.cols; x++) {
              const check = this.engine.canPlaceDungeon(playerId, x, y, netIdx, rot, flip);
              if (!check.valid) continue;

              let score = 0;
              let reason = 'Mở rộng đường tiến về Chúa Tể địch';

              // 1. Defensive emergency protection
              if (threat.critical && !mData.isItem) {
                const topInvader = threat.invaders[0].unit;
                const distToInvader = Math.abs(x - topInvader.x) + Math.abs(y - topInvader.y);
                const distToMyLord = Math.abs(x - me.lordX) + Math.abs(y - me.lordY);
                score += (22 - distToInvader) * 16 + (16 - distToMyLord) * 10;
                if (distToInvader === 1 && me.crests.ATK >= 1) {
                  score += 95;
                  reason = 'Bọc lót & phản công kẻ địch đang áp sát Chúa Tể!';
                } else {
                  reason = 'Chặn đường bảo vệ Chúa Tể của bạn!';
                }
                const helpsInvader = check.coords.some(
                  ([tx, ty]) => (Math.abs(tx - me.lordX) + Math.abs(ty - me.lordY)) === 1 && !(tx === x && ty === y)
                );
                if (helpsInvader) score -= 50;
              } else {
                // 2. Offensive progress toward Enemy Lord
                let minTileDistToEnemyLord = Infinity;
                let touchesEnemyTile = false;

                for (const [tx, ty] of check.coords) {
                  const d = Math.abs(tx - enemy.lordX) + Math.abs(ty - enemy.lordY);
                  if (d < minTileDistToEnemyLord) minTileDistToEnemyLord = d;

                  for (const [dx, dy] of dirs) {
                    const nx = tx + dx;
                    const ny = ty + dy;
                    if (nx >= 0 && nx < this.engine.cols && ny >= 0 && ny < this.engine.rows) {
                      if (this.engine.grid[ny][nx].tileOwner === enemyId) {
                        touchesEnemyTile = true;
                      }
                    }
                  }
                }

                const anchorDistToEnemyLord = Math.abs(x - enemy.lordX) + Math.abs(y - enemy.lordY);
                score += (42 - minTileDistToEnemyLord) * 14 + (42 - anchorDistToEnemyLord) * 6;

                if (touchesEnemyTile) {
                  score += 36;
                  reason = 'Nối thông trực tiếp sang đường hầm đối thủ!';
                }
                if (anchorDistToEnemyLord === 1 && !mData.isItem) {
                  score += 210;
                  reason = 'Đặt sát cạnh Chúa Tể địch để tấn công trực diện!';
                }

                // 3. Relic capture bonus
                if (this.engine.relics && this.engine.relics.length > 0) {
                  for (const rel of this.engine.relics) {
                    if (x === rel.x && y === rel.y && !mData.isItem) {
                      score += 88;
                      reason = `Chiếm ngay ${rel.name} 💎 nhận Ấn Ký miễn phí!`;
                    } else if (check.coords.some(([tx, ty]) => tx === rel.x && ty === rel.y)) {
                      score += 32;
                      if (!touchesEnemyTile) reason = 'Mở đường thẳng tới Thánh Tích Pha Lê 💎!';
                    }
                  }
                }
              }

              // 4. Adjacent enemy unit combat awareness
              for (const [dx, dy] of dirs) {
                const occ = this.engine.getUnitAt(x + dx, y + dy);
                if (occ && occ.owner === enemyId) {
                  const occM = window.DDM_DATA.MONSTER_DB[occ.monsterId];
                  const tBonus = this.engine.ruleTier === 'hard'
                    ? window.DDM_DATA.getTribeAdvantageBonus(mData.tribe, occM.tribe)
                    : 0;
                  if (mData.id === 'blast_orb') {
                    score += 72;
                    reason = 'Đặt Quả Cầu Bẫy Nổ sát quái địch để kích nổ!';
                  } else if (!mData.isItem && (mData.atk + tBonus) >= occ.hp && me.crests.ATK >= 1) {
                    score += 62;
                    reason = `Triệu hồi sát [${occM.name}] để dứt điểm ngay!`;
                  } else if (!mData.isItem && this.engine.getUnitAtk(occ) >= mData.hp && !threat.critical) {
                    score -= 30;
                  }
                }
              }

              // Slight preference for centered x-axis expansion early game
              const midX = Math.floor(this.engine.cols / 2);
              score -= Math.abs(x - midX) * 0.6;

              candidates.push({ x, y, netIdx, rot, flip, score, reason });
            }
          }
        }
      }
    }

    if (candidates.length === 0) return [];
    candidates.sort((a, b) => b.score - a.score);

    // Pick diverse top suggestions (different net shape or anchor spot)
    const picked = [];
    for (const c of candidates) {
      if (picked.length >= maxResults) break;
      const tooSimilar = picked.some(p => p.netIdx === c.netIdx && Math.abs(p.x - c.x) + Math.abs(p.y - c.y) <= 1);
      if (!tooSimilar) picked.push(c);
    }
    return picked.length > 0 ? picked : [candidates[0]];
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
      if (m) byLv[m.level].push(d);
    });

    const threat = this.evaluateLordThreat();
    const connected = this.areLordsConnected();
    const myCombatUnits = this.engine.units.filter(u => u.owner === 2 && !u.isItem).length;

    let lvOrder;
    if (diff === 'easy') {
      if (Math.random() < 0.35) {
        const shuffled = [...unused].sort(() => Math.random() - 0.5);
        p.selectedDiceUids = shuffled.slice(0, 3).map(d => d.uid);
        return;
      }
      lvOrder = [1, 2, 3, 4];
    } else if (threat.critical && myCombatUnits < 2) {
      lvOrder = [2, 1, 3, 4];
    } else if (!connected || this.engine.countOwnedTiles(2) < 13) {
      lvOrder = [1, 2, 3, 4];
    } else if (diff === 'hard') {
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
      lvOrder = [2, 3, 1, 4];
    }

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
    const suggestions = this.suggestBestPlacementsForPlayer(2, dieChoice.monsterId, 3);
    if (suggestions.length === 0) return null;
    if (this.engine.aiDifficulty === 'easy' && suggestions.length > 1 && Math.random() < 0.45) {
      return suggestions[Math.floor(Math.random() * suggestions.length)];
    }
    return suggestions[0];
  }

  computeDistanceMapTo(txGoal, tyGoal) {
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    const distMap = new Map();
    const seeds = [];

    if (
      txGoal >= 0 && txGoal < this.engine.cols &&
      tyGoal >= 0 && tyGoal < this.engine.rows &&
      this.engine.grid[tyGoal][txGoal].tileOwner !== 0 &&
      this.engine.grid[tyGoal][txGoal].isLord === 0
    ) {
      seeds.push([txGoal, tyGoal]);
    } else {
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

  shouldCastMasterSkill() {
    const info = this.engine.getMasterSkillInfo(2);
    if (!info.canCast) return false;
    const diff = this.engine.aiDifficulty;
    if (diff === 'easy') return this.engine.players[2].hearts === 1 && Math.random() < 0.5;

    const myUnits = this.engine.units.filter(u => u.owner === 2 && !u.isItem);
    const enemyUnits = this.engine.units.filter(u => u.owner === 1 && !u.isItem);
    const threat = this.evaluateLordThreat();

    if (this.engine.players[2].hearts === 1) return true;
    if (threat.critical && (myUnits.length >= 1 || enemyUnits.length >= 1)) return true;
    if (myUnits.length >= 2 || enemyUnits.length >= 2) return true;
    return false;
  }

  chooseSkillTarget(unit) {
    const mInfo = this.engine.getMagicInfo(unit.id);
    if (!mInfo.canCast) return null;

    const skill = mInfo.skill;
    const p1 = this.engine.players[1];
    const p2 = this.engine.players[2];
    const threat = this.evaluateLordThreat();

    if (skill.type === 'SELF_EXPLODE') {
      const adjEnemies = this.engine.units.filter(
        eu => eu.owner === 1 && Math.max(Math.abs(eu.x - unit.x), Math.abs(eu.y - unit.y)) <= 1
      );
      return adjEnemies.length > 0 ? { x: unit.x, y: unit.y } : null;
    }

    if (mInfo.selfCast) {
      if (skill.type === 'EXTRA_ATK') {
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
      return { x: unit.x, y: unit.y };
    }

    if (skill.type === 'TELEPORT' || skill.type === 'TELEPORT_SHOCK') {
      const curDistLord = Math.abs(unit.x - p1.lordX) + Math.abs(unit.y - p1.lordY);
      let bestTile = null;
      let bestVal = 4;

      mInfo.targets.forEach(t => {
        let val = 0;
        if (threat.critical && threat.currentGuardsCount === 0) {
          const inv = threat.invaders[0].unit;
          const oldD = Math.abs(unit.x - inv.x) + Math.abs(unit.y - inv.y);
          const newD = Math.abs(t.x - inv.x) + Math.abs(t.y - inv.y);
          val = (oldD - newD) * 6;
          if (newD === 1) val += 30;
        } else {
          const newDistLord = Math.abs(t.x - p1.lordX) + Math.abs(t.y - p1.lordY);
          val = (curDistLord - newDistLord) * 5;
          if (newDistLord === 1) val += 80;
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

    if (skill.type === 'SWAP_POS') {
      let bestSwap = null;
      let bestVal = 10;

      mInfo.targets.forEach(t => {
        const tu = t.unit;
        if (!tu) return;
        let val = 0;
        if (tu.owner === 1) {
          const enemyDistAILord = Math.abs(tu.x - p2.lordX) + Math.abs(tu.y - p2.lordY);
          const myDistAILord = Math.abs(unit.x - p2.lordX) + Math.abs(unit.y - p2.lordY);
          if (enemyDistAILord <= 3 && myDistAILord > enemyDistAILord + 1) {
            val += (myDistAILord - enemyDistAILord) * 15;
          }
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

    if (mInfo.targets.length > 0) {
      const scored = mInfo.targets.map(t => {
        const eu = t.unit;
        let sc = 20;
        if (eu.hp <= (skill.value || 15)) sc += 50;
        const distAILord = Math.abs(eu.x - p2.lordX) + Math.abs(eu.y - p2.lordY);
        if (distAILord <= 4) sc += 35;
        sc += this.engine.getUnitAtk(eu);
        return { t, sc };
      });
      scored.sort((a, b) => b.sc - a.sc);
      return scored[0].t;
    }

    return null;
  }

  chooseMoveDestination(unit, assignAsDefender = false) {
    const reach = this.engine.getReachableCells(unit.id);
    if (reach.size === 0) return null;

    const p1 = this.engine.players[1];
    const p2 = this.engine.players[2];
    const threat = this.evaluateLordThreat();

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
        if (adjInv && p2.crests.ATK >= 1) sc += 95;
        if (adjAILord) sc += 35;

        if (sc > bestDefScore) {
          bestDefScore = sc;
          bestDefDest = dest;
        }
      });

      if (bestDefDest) {
        return { ...bestDefDest, isDefensiveMove: true };
      }
    }

    const distMap = this.computeGoalDistanceMap();
    const curDist = distMap.has(`${unit.x},${unit.y}`) ? distMap.get(`${unit.x},${unit.y}`) : 999;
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

      if (diff !== 'easy' && this.engine.getRelicAt(dest.x, dest.y)) {
        sc += (diff === 'hard' ? 85 : 48);
      }

      if (adjEnemy && p2.crests.ATK >= 1) {
        const enemyM = window.DDM_DATA.MONSTER_DB[adjEnemy.monsterId];
        const tBonus = diff === 'hard' ? window.DDM_DATA.getTribeAdvantageBonus(mData.tribe, enemyM.tribe) : 0;
        if ((this.engine.getUnitAtk(unit) + tBonus) >= adjEnemy.hp) sc += 65;
        else sc += 25 + (tBonus > 0 ? 15 : 0);
      }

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
      if (opts.reflectIfDef > 0) return 'DEF';
      if (opts.dmgIfNone >= defender.hp && opts.dmgIfDef < defender.hp) return 'DEF';
      if (isHomeGuard && opts.dmgIfDef < opts.dmgIfNone) return 'DEF';
      if (opts.dmgIfNone - opts.dmgIfDef >= 15) return 'DEF';
    }

    if (opts.canTrap) return 'TRAP';

    return 'NONE';
  }
}

window.DDM_AI = DDM_AI;
