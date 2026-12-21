/**
 * Dungeon Dice Monsters v.5 - Exclusive Per-Lord Lore Roster (Zero Cross-Lord Overlap)
 * Ensures EVERY SINGLE ONE of the 19 Monster Lords has 15 strictly exclusive,
 * lore-authentic monsters/champions (19 × 15 = 285 total monsters), sorted ⭐ -> ⭐⭐⭐⭐!
 */
(function () {
  if (!window.DDM_DATA || !window.DDM_DATA.MONSTER_DB || !window.DDM_DATA.CHARACTERS) return;

  const DB = window.DDM_DATA.MONSTER_DB;
  const CHARS = window.DDM_DATA.CHARACTERS;
  const DECK_SIZE = window.DDM_DATA.DECK_SIZE || 15;

  function makeSvg(primary, accent, shape = 'crest') {
    if (shape === 'dragon') {
      return `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 6,14 16,54" fill="${primary}" stroke="${accent}" stroke-width="2"/><polygon points="40,42 74,14 64,54" fill="${primary}" stroke="${accent}" stroke-width="2"/><ellipse cx="40" cy="48" rx="14" ry="18" fill="${primary}" stroke="${accent}" stroke-width="2"/><polygon points="30,28 40,8 50,28" fill="${accent}"/><circle cx="36" cy="30" r="2.3" fill="#fff"/><circle cx="44" cy="30" r="2.3" fill="#fff"/></svg>`;
    }
    if (shape === 'mage') {
      return `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="30" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="5 3"/><path d="M20 68 L30 36 L50 36 L60 68 Z" fill="${primary}" stroke="${accent}" stroke-width="2.2"/><polygon points="24,34 40,6 56,34" fill="${primary}" stroke="${accent}" stroke-width="2"/><circle cx="40" cy="36" r="9" fill="#ffedd5"/></svg>`;
    }
    if (shape === 'beast') {
      return `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="44" r="22" fill="${primary}" stroke="${accent}" stroke-width="2.2"/><polygon points="22,30 14,10 34,24 M58,30 66,10 46,24" fill="${accent}"/><circle cx="33" cy="40" r="3" fill="#0f172a"/><circle cx="47" cy="40" r="3" fill="#0f172a"/><path d="M32 52 Q40 58 48 52" fill="none" stroke="#fff" stroke-width="2"/></svg>`;
    }
    if (shape === 'fiend') {
      return `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="18,32 12,10 34,22 40,12 46,22 68,10 62,32 64,62 16,62" fill="${primary}" stroke="${accent}" stroke-width="2.2"/><polygon points="28,38 38,42 30,45" fill="${accent}"/><polygon points="52,38 42,42 50,45" fill="${accent}"/></svg>`;
    }
    // warrior / default
    return `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 38 L54 38 L62 68 Z" fill="${primary}" stroke="${accent}" stroke-width="2.2"/><circle cx="40" cy="30" r="12" fill="#fed7aa" stroke="${primary}" stroke-width="1.8"/><path d="M26 26 Q40 8 54 26" fill="${primary}" stroke="${accent}" stroke-width="1.8"/><line x1="12" y1="62" x2="68" y2="16" stroke="${accent}" stroke-width="3.5"/></svg>`;
  }

  function makeFaces(level, role = 'atk') {
    if (level === 1) {
      const f = [{ type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }];
      if (role === 'mage') return [...f, { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }];
      if (role === 'def') return [...f, { type: 'DEF', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }];
      if (role === 'speed') return [...f, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }, { type: 'DEF', mult: 1 }];
      return [...f, { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }];
    }
    if (level === 2) {
      const f = [{ type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }];
      if (role === 'mage') return [...f, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'TRAP', mult: 1 }];
      if (role === 'def') return [...f, { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 1 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }];
      return [...f, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }];
    }
    if (level === 3) {
      const f = [{ type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }];
      if (role === 'mage') return [...f, { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 1 }];
      if (role === 'def') return [...f, { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }];
      return [...f, { type: 'ATK', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 1 }];
    }
    // level 4
    const f = [{ type: 'SUMMON', mult: 1 }];
    if (role === 'mage') return [...f, { type: 'MAGIC', mult: 3 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 2 }];
    return [...f, { type: 'ATK', mult: 3 }, { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }];
  }

  function addMon(cfg) {
    if (DB[cfg.id]) return;
    const lv = cfg.lv;
    const statTable = {
      1: { hp: 15, atk: 15, def: 13 },
      2: { hp: 24, atk: 24, def: 18 },
      3: { hp: 34, atk: 35, def: 24 },
      4: { hp: 46, atk: 46, def: 32 }
    };
    const base = statTable[lv] || statTable[1];
    const ownerName = CHARS[cfg.owner] ? CHARS[cfg.owner].name : '';
    const traits = [];
    if (cfg.fly) traits.push('Bay vượt địa hình');
    if ((cfg.spd || 1) > 1) traits.push(`Tốc độ ${cfg.spd} ô/1👟`);
    if (cfg.role === 'def') traits.push('Phòng thủ kiên cố');
    else if (cfg.role === 'mage') traits.push('Chuyên kỹ năng ma pháp');
    else traits.push('Tấn công chủ lực');
    const autoPassive = `Chiến binh ${cfg.tribe} đặc trưng của ${ownerName}: ${traits.join(' · ')}.`;

    const obj = {
      id: cfg.id,
      universe: cfg.uni,
      ownerChar: cfg.owner,
      name: cfg.name,
      tribe: cfg.tribe,
      level: lv,
      hp: cfg.hp || base.hp,
      atk: cfg.atk || base.atk,
      def: cfg.def || base.def,
      flying: !!cfg.fly,
      speed: cfg.spd || 1,
      faces: makeFaces(lv, cfg.role || 'atk'),
      passiveDesc: cfg.passive || autoPassive,
      svg: makeSvg(cfg.c1 || '#1d4ed8', cfg.c2 || '#ffd166', cfg.art || 'warrior')
    };
    if (cfg.skill) {
      const dmg = cfg.skill.val || (lv === 1 ? 12 : lv === 2 ? 20 : lv === 3 ? 27 : 37);
      const costs = cfg.skill.costs || (lv === 1 ? { MAGIC: 1 } : lv === 2 ? { MAGIC: 1, ATK: 1 } : lv === 3 ? { MAGIC: 2, ATK: 1 } : { MAGIC: 3, ATK: 1 });
      obj.magic = {
        name: cfg.skill.name,
        costs,
        cooldown: lv >= 3 ? 2 : (lv === 2 ? 1 : 0),
        shape: cfg.skill.shape || (lv >= 3 ? 'DIAMOND' : 'LINE'),
        range: cfg.skill.range || (lv >= 4 ? 4 : (lv >= 2 ? 3 : 2)),
        targetType: 'ENEMY',
        type: 'DAMAGE',
        value: dmg,
        burn: cfg.skill.burn || 0,
        stun: !!cfg.skill.stun,
        splash: cfg.skill.splash || 0,
        fxStyle: cfg.skill.fx || 'DARK_MAGIC',
        desc: cfg.skill.desc || `Gây ${dmg} sát thương chuẩn bằng tuyệt kỹ ${cfg.skill.name}!`
      };
    }
    if (cfg.trap) {
      obj.trap = cfg.trap;
    }
    DB[cfg.id] = obj;
  }

  // ==================== 151 EXCLUSIVE LORE MONSTERS ACROSS 18 LORDS ====================
  const EXCLUSIVE_ROSTER = [
    // --- YUGI (+6 -> 15) ---
    { id: 'beaver_warrior', uni: 'yugioh', owner: 'yugi', name: 'Chiến Binh Hải Ly', tribe: 'Chiến Binh', lv: 1, hp: 16, atk: 15, def: 14, c1: '#92400e', c2: '#fde047', art: 'warrior' },
    { id: 'feral_imp', uni: 'yugioh', owner: 'yugi', name: 'Tiểu Quỷ Feral Imp', tribe: 'Ác Quỷ', lv: 1, hp: 15, atk: 16, def: 13, c1: '#065f46', c2: '#34d399', art: 'fiend' },
    { id: 'curse_of_dragon', uni: 'yugioh', owner: 'yugi', name: 'Rồng Nguyền Rủa', tribe: 'Rồng', lv: 2, hp: 24, atk: 25, def: 18, fly: true, c1: '#b45309', c2: '#fde047', art: 'dragon', skill: { name: 'Hỏa Diệm Nguyền Rủa', fx: 'FIRE', val: 19, burn: 5 } },
    { id: 'catapult_turtle', uni: 'yugioh', owner: 'yugi', name: 'Rùa Bắn Đá Catapult', tribe: 'Thông Linh', lv: 2, hp: 28, atk: 18, def: 24, role: 'def', c1: '#0e7490', c2: '#7dd3fc', art: 'beast', skill: { name: 'Pháo Kích Bắn Đá', fx: 'FIRE', val: 18, range: 3 } },
    { id: 'black_luster_soldier', uni: 'yugioh', owner: 'yugi', name: 'Chiến Binh Hỗn Mang BLS', tribe: 'Chiến Binh', lv: 3, hp: 36, atk: 38, def: 26, c1: '#1e3a8a', c2: '#ffd166', art: 'warrior', skill: { name: 'Kiếm Ánh Sáng Hỗn Mang', fx: 'LIGHT_BEAM', val: 28 } },
    { id: 'exodia_forbidden', uni: 'yugioh', owner: 'yugi', name: 'Vị Thần Sức Mạnh Exodia', tribe: 'Phù Thủy', lv: 4, hp: 48, atk: 50, def: 36, role: 'mage', c1: '#92400e', c2: '#ffd166', art: 'mage', skill: { name: 'Obliterate — Ánh Sáng Hủy Diệt', fx: 'LIGHT_BEAM', val: 40, splash: 14 } },

    // --- JOEY (+8 -> 15) ---
    { id: 'landstar_sword', uni: 'yugioh', owner: 'joey', name: 'Kiếm Sĩ Landstar', tribe: 'Chiến Binh', lv: 1, hp: 14, atk: 15, def: 12, spd: 2, role: 'speed', c1: '#15803d', c2: '#fde047', art: 'warrior' },
    { id: 'panther_warrior', uni: 'yugioh', owner: 'joey', name: 'Báo Chiến Binh Panther', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 27, def: 16, spd: 2, c1: '#1e293b', c2: '#f97316', art: 'beast' },
    { id: 'rocket_warrior', uni: 'yugioh', owner: 'joey', name: 'Chiến Binh Tên Lửa', tribe: 'Chiến Binh', lv: 2, hp: 22, atk: 24, def: 18, fly: true, c1: '#dc2626', c2: '#facc15', art: 'warrior', skill: { name: 'Xung Kích Tên Lửa', fx: 'FIRE', val: 20 } },
    { id: 'gearfried_knight', uni: 'yugioh', owner: 'joey', name: 'Kỵ Sĩ Thiết Giáp Gearfried', tribe: 'Chiến Binh', lv: 2, hp: 26, atk: 25, def: 22, role: 'def', c1: '#475569', c2: '#38bdf8', art: 'warrior' },
    { id: 'gilford_lightning', uni: 'yugioh', owner: 'joey', name: 'Thần Sấm Gilford', tribe: 'Chiến Binh', lv: 3, hp: 35, atk: 37, def: 24, c1: '#ca8a04', c2: '#38bdf8', art: 'warrior', skill: { name: 'Lôi Kiếm Trừng Phạt', fx: 'LIGHTNING', val: 28, splash: 10 } },
    { id: 'thousand_dragon', uni: 'yugioh', owner: 'joey', name: 'Rồng Ngàn Năm', tribe: 'Rồng', lv: 3, hp: 34, atk: 35, def: 24, fly: true, c1: '#16a34a', c2: '#fde047', art: 'dragon', skill: { name: 'Hơi Thở Thời Gian', fx: 'FIRE', val: 27, burn: 8 } },
    { id: 'hermos_knight', uni: 'yugioh', owner: 'joey', name: 'Móng Vuốt Rồng Hermos', tribe: 'Rồng', lv: 3, hp: 32, atk: 36, def: 22, fly: true, c1: '#7c3aed', c2: '#f472b6', art: 'dragon', skill: { name: 'Hỏa Long Kiếm Khí', fx: 'WIND_SPIRAL', val: 26 } },
    { id: 'red_eyes_metal', uni: 'yugioh', owner: 'joey', name: 'Rồng Đen Mắt Đỏ Thiết Giáp', tribe: 'Rồng', lv: 4, hp: 46, atk: 47, def: 36, fly: true, c1: '#1e293b', c2: '#ef4444', art: 'dragon', skill: { name: 'Hắc Hỏa Long Thiết Pháo', fx: 'FIRE', val: 37, burn: 10 } },

    // --- MAI (+11 -> 15) ---
    { id: 'harpie_brother', uni: 'yugioh', owner: 'mai', name: 'Chiến Điểu Bầu Trời', tribe: 'Chiến Binh', lv: 1, hp: 15, atk: 16, def: 12, fly: true, c1: '#0284c7', c2: '#e0f2fe', art: 'warrior' },
    { id: 'cyber_harpie', uni: 'yugioh', owner: 'mai', name: 'Cyber Harpie Thiết Giáp', tribe: 'Chiến Binh', lv: 1, hp: 16, atk: 17, def: 14, fly: true, c1: '#7e22ce', c2: '#38bdf8', art: 'warrior' },
    { id: 'amazoness_archer', uni: 'yugioh', owner: 'mai', name: 'Cung Thủ Amazoness', tribe: 'Chiến Binh', lv: 1, hp: 14, atk: 15, def: 11, role: 'mage', c1: '#b45309', c2: '#f472b6', art: 'warrior', skill: { name: 'Mưa Tên Amazon', fx: 'WIND_SPIRAL', val: 12 } },
    { id: 'amazoness_paladin', uni: 'yugioh', owner: 'mai', name: 'Thánh Kỵ Sĩ Amazoness', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 25, def: 18, c1: '#9d174d', c2: '#fde047', art: 'warrior' },
    { id: 'amazoness_tiger', uni: 'yugioh', owner: 'mai', name: 'Hổ Chiến Amazoness', tribe: 'Thông Linh', lv: 2, hp: 26, atk: 24, def: 20, spd: 2, c1: '#d97706', c2: '#fef08a', art: 'beast' },
    { id: 'harpie_queen', uni: 'yugioh', owner: 'mai', name: 'Nữ Hoàng Harpie', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 26, def: 18, fly: true, c1: '#db2777', c2: '#fde047', art: 'warrior', skill: { name: 'Săn Mồi Bầu Trời', fx: 'WIND_SPIRAL', val: 20 } },
    { id: 'harpie_dancer', uni: 'yugioh', owner: 'mai', name: 'Vũ Công Gió Harpie', tribe: 'Phù Thủy', lv: 2, hp: 22, atk: 22, def: 16, fly: true, spd: 2, role: 'mage', c1: '#0d9488', c2: '#f9a8d4', art: 'mage', skill: { name: 'Vũ Điệu Lốc Xoáy', fx: 'WIND_SPIRAL', val: 19, stun: true } },
    { id: 'amazoness_queen', uni: 'yugioh', owner: 'mai', name: 'Nữ Vương Amazoness', tribe: 'Chiến Binh', lv: 3, hp: 36, atk: 36, def: 26, c1: '#be123c', c2: '#ffd166', art: 'warrior', skill: { name: 'Uy Quyền Nữ Vương', fx: 'FIRE', val: 27 } },
    { id: 'harpie_channeler', uni: 'yugioh', owner: 'mai', name: 'Pháp Sư Harpie Channeler', tribe: 'Phù Thủy', lv: 3, hp: 32, atk: 34, def: 22, fly: true, role: 'mage', c1: '#7e22ce', c2: '#f472b6', art: 'mage', skill: { name: 'Bão Lông Vũ Ma Pháp', fx: 'WIND_SPIRAL', val: 26, splash: 10 } },
    { id: 'harpie_conductor', uni: 'yugioh', owner: 'mai', name: 'Nhạc Trưởng Bão Tố Harpie', tribe: 'Phù Thủy', lv: 3, hp: 33, atk: 35, def: 24, fly: true, c1: '#0284c7', c2: '#f472b6', art: 'mage', skill: { name: 'Hòa Tấu Cuồng Phong', fx: 'WIND_SPIRAL', val: 27 } },
    { id: 'harpie_phantasmal', uni: 'yugioh', owner: 'mai', name: 'Ảo Long Harpie Phantasmal', tribe: 'Rồng', lv: 4, hp: 46, atk: 46, def: 34, fly: true, c1: '#6d28d9', c2: '#f472b6', art: 'dragon', skill: { name: 'Bão Ảo Ảnh Tối Thượng', fx: 'WIND_SPIRAL', val: 38, splash: 12 } },

    // --- DUKE (+7 -> 15) ---
    { id: 'yaranzo_box', uni: 'yugioh', owner: 'duke', name: 'Rương Quái Vật Yaranzo', tribe: 'Ác Quỷ', lv: 1, hp: 16, atk: 14, def: 16, role: 'def', c1: '#78350f', c2: '#facc15', art: 'fiend' },
    { id: 'sangan_fiend', uni: 'yugioh', owner: 'duke', name: 'Tiểu Yêu Ba Mắt Sangan', tribe: 'Ác Quỷ', lv: 1, hp: 15, atk: 14, def: 13, spd: 2, role: 'speed', c1: '#7c2d12', c2: '#fbbf24', art: 'fiend' },
    { id: 'dungeon_worm', uni: 'yugioh', owner: 'duke', name: 'Sâu Hầm Ngục Dungeon Worm', tribe: 'Bò Sát', lv: 2, hp: 26, atk: 24, def: 20, c1: '#3f6212', c2: '#a3e635', art: 'beast', skill: { name: 'Độn Thổ Cắn Xé', fx: 'DARK_MAGIC', val: 20 } },
    { id: 'goblin_attack', uni: 'yugioh', owner: 'duke', name: 'Đội Cảm Tử Goblin', tribe: 'Chiến Binh', lv: 2, hp: 22, atk: 28, def: 12, c1: '#991b1b', c2: '#facc15', art: 'warrior' },
    { id: 'dark_necrofear', uni: 'yugioh', owner: 'duke', name: 'Búp Bê Tử Thần Necrofear', tribe: 'Ác Quỷ', lv: 3, hp: 34, atk: 35, def: 26, role: 'mage', c1: '#4c1d95', c2: '#f43f5e', art: 'fiend', skill: { name: 'Lời Nguyền Hầm Ngục', fx: 'DARK_MAGIC', val: 27, stun: true } },
    { id: 'orgoth_overlord', uni: 'yugioh', owner: 'duke', name: 'Bá Chủ Xúc Xắc Orgoth Ex', tribe: 'Chiến Binh', lv: 4, hp: 46, atk: 48, def: 34, c1: '#be123c', c2: '#ffd166', art: 'warrior', skill: { name: 'Tam Xúc Xắc Trảm', fx: 'FIRE', val: 38 } },
    { id: 'dungeon_master_dragon', uni: 'yugioh', owner: 'duke', name: 'Thần Long Không Gian DDM', tribe: 'Rồng', lv: 4, hp: 48, atk: 46, def: 35, fly: true, c1: '#0f172a', c2: '#00e5ff', art: 'dragon', skill: { name: 'Xé Toạc Chiều Không Gian', fx: 'TELEPORT', val: 37, splash: 12 } },

    // --- KAIBA (+11 -> 15) ---
    { id: 'battle_ox', uni: 'yugioh', owner: 'kaiba', name: 'Ngưu Ma Vương Battle Ox', tribe: 'Chiến Binh', lv: 1, hp: 17, atk: 17, def: 13, c1: '#7c2d12', c2: '#f97316', art: 'beast' },
    { id: 'saggi_clown', uni: 'yugioh', owner: 'kaiba', name: 'Hề Bóng Tối Saggi', tribe: 'Phù Thủy', lv: 1, hp: 14, atk: 14, def: 15, role: 'mage', c1: '#312e81', c2: '#a855f7', art: 'mage', skill: { name: 'Virus Nghiền Nát', fx: 'DARK_MAGIC', val: 12 } },
    { id: 'la_jinn', uni: 'yugioh', owner: 'kaiba', name: 'Thần Đèn Đen La Jinn', tribe: 'Ác Quỷ', lv: 1, hp: 16, atk: 18, def: 12, fly: true, c1: '#1e1b4b', c2: '#38bdf8', art: 'fiend' },
    { id: 'blade_knight', uni: 'yugioh', owner: 'kaiba', name: 'Kiếm Sĩ Lưỡi Lam Blade', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 26, def: 18, c1: '#0284c7', c2: '#e0f2fe', art: 'warrior' },
    { id: 'x_head_cannon', uni: 'yugioh', owner: 'kaiba', name: 'Pháo Thép X-Head Cannon', tribe: 'Chiến Binh', lv: 2, hp: 25, atk: 25, def: 20, c1: '#475569', c2: '#38bdf8', art: 'warrior', skill: { name: 'Laser Tập Trung', fx: 'LIGHT_BEAM', val: 20 } },
    { id: 'vampire_lord', uni: 'yugioh', owner: 'kaiba', name: 'Chúa Tể Ma Cà Rồng', tribe: 'Ác Quỷ', lv: 2, hp: 24, atk: 26, def: 18, fly: true, c1: '#881337', c2: '#fda4af', art: 'fiend', skill: { name: 'Hút Huyết Bóng Đêm', fx: 'DARK_MAGIC', val: 20 } },
    { id: 'kaiser_sea_horse', uni: 'yugioh', owner: 'kaiba', name: 'Hải Mã Hoàng Đế Kaiser', tribe: 'Thông Linh', lv: 2, hp: 26, atk: 23, def: 22, role: 'def', c1: '#0ea5e9', c2: '#fde047', art: 'beast' },
    { id: 'xyz_dragon_cannon', uni: 'yugioh', owner: 'kaiba', name: 'Rồng Pháo Hợp Thể XYZ', tribe: 'Rồng', lv: 3, hp: 36, atk: 37, def: 26, fly: true, c1: '#1d4ed8', c2: '#facc15', art: 'dragon', skill: { name: 'Siêu Pháo Hợp Thể XYZ', fx: 'LIGHT_BEAM', val: 29 } },
    { id: 'blue_eyes_shining', uni: 'yugioh', owner: 'kaiba', name: 'Rồng Trắng Ánh Sáng', tribe: 'Rồng', lv: 3, hp: 35, atk: 38, def: 26, fly: true, c1: '#38bdf8', c2: '#ffffff', art: 'dragon', skill: { name: 'Tia Sáng Tinh Tú', fx: 'LIGHT_BEAM', val: 29 } },
    { id: 'chaos_emperor_dragon', uni: 'yugioh', owner: 'kaiba', name: 'Hoàng Đế Rồng Hỗn Mang', tribe: 'Rồng', lv: 3, hp: 35, atk: 39, def: 24, fly: true, c1: '#4c1d95', c2: '#fb7185', art: 'dragon', skill: { name: 'Tận Thế Hỗn Mang', fx: 'FIRE', val: 28, splash: 12 } },
    { id: 'blue_eyes_ultimate', uni: 'yugioh', owner: 'kaiba', name: 'Rồng Trắng Ba Đầu Tối Thượng', tribe: 'Rồng', lv: 4, hp: 50, atk: 50, def: 36, fly: true, c1: '#0284c7', c2: '#e0f2fe', art: 'dragon', skill: { name: 'Tam Bạch Quang Hủy Diệt', fx: 'LIGHT_BEAM', val: 40, splash: 14 } },

    // --- MARIK (+11 -> 15) ---
    { id: 'revival_jam', uni: 'yugioh', owner: 'marik', name: 'Chất Nhầy Bất Tử Revival Jam', tribe: 'Thông Linh', lv: 1, hp: 18, atk: 12, def: 18, role: 'def', c1: '#0284c7', c2: '#7dd3fc', art: 'beast' },
    { id: 'bowganian', uni: 'yugioh', owner: 'marik', name: 'Cung Thủ Bóng Tối Bowganian', tribe: 'Ác Quỷ', lv: 1, hp: 14, atk: 16, def: 11, role: 'mage', c1: '#581c87', c2: '#facc15', art: 'fiend', skill: { name: 'Mũi Tên Nguyền Rủa', fx: 'DARK_MAGIC', val: 12 } },
    { id: 'drillago', uni: 'yugioh', owner: 'marik', name: 'Ác Quỷ Mũi Khoan Drillago', tribe: 'Ác Quỷ', lv: 1, hp: 15, atk: 17, def: 12, c1: '#991b1b', c2: '#fbbf24', art: 'fiend' },
    { id: 'helpoemer', uni: 'yugioh', owner: 'marik', name: 'Oán Linh Địa Ngục Helpoemer', tribe: 'Ác Quỷ', lv: 2, hp: 24, atk: 25, def: 18, fly: true, c1: '#3b0764', c2: '#ef4444', art: 'fiend', skill: { name: 'Khúc Ca Tử Thần', fx: 'DARK_MAGIC', val: 20 } },
    { id: 'plasma_eel', uni: 'yugioh', owner: 'marik', name: 'Lươn Ký Sinh Plasma Eel', tribe: 'Ác Quỷ', lv: 2, hp: 22, atk: 22, def: 18, role: 'mage', c1: '#1e3a8a', c2: '#c084fc', art: 'fiend', skill: { name: 'Ký Sinh Trói Buộc', fx: 'LIGHTNING', val: 18, stun: true } },
    { id: 'newdoria', uni: 'yugioh', owner: 'marik', name: 'Ma Trơi Báo Thù Newdoria', tribe: 'Ác Quỷ', lv: 2, hp: 22, atk: 24, def: 16, c1: '#7e22ce', c2: '#f43f5e', art: 'fiend' },
    { id: 'legendary_fiend', uni: 'yugioh', owner: 'marik', name: 'Ác Ma Huyền Thoại', tribe: 'Ác Quỷ', lv: 2, hp: 25, atk: 26, def: 18, c1: '#7f1d1d', c2: '#facc15', art: 'fiend' },
    { id: 'byser_shock', uni: 'yugioh', owner: 'marik', name: 'Kẻ Hủy Diệt Byser Shock', tribe: 'Ác Quỷ', lv: 3, hp: 33, atk: 34, def: 24, role: 'mage', c1: '#581c87', c2: '#38bdf8', art: 'fiend', skill: { name: 'Sóng Sốc Bóng Tối', fx: 'LIGHTNING', val: 27, stun: true } },
    { id: 'juragedo', uni: 'yugioh', owner: 'marik', name: 'Hộ Vệ Bóng Tối Juragedo', tribe: 'Ác Quỷ', lv: 3, hp: 35, atk: 36, def: 24, spd: 2, c1: '#0f172a', c2: '#f43f5e', art: 'fiend' },
    { id: 'makyura_destructor', uni: 'yugioh', owner: 'marik', name: 'Sứ Giả Bẫy Makyura', tribe: 'Chiến Binh', lv: 3, hp: 32, atk: 35, def: 22, c1: '#78350f', c2: '#facc15', art: 'warrior', skill: { name: 'Cạm Bẫy Tức Thời', fx: 'DARK_MAGIC', val: 26 } },
    { id: 'egyptian_god_slime', uni: 'yugioh', owner: 'marik', name: 'Thần Chất Nhầy Ai Cập', tribe: 'Thông Linh', lv: 4, hp: 50, atk: 44, def: 40, role: 'def', c1: '#0284c7', c2: '#ffd166', art: 'beast', skill: { name: 'Thần Nộ Bóng Tối', fx: 'WATER', val: 36, splash: 12 } },

    // --- NARUTO (+6 -> 15) ---
    { id: 'konohamaru_ninja', uni: 'naruto', owner: 'naruto', name: 'Konohamaru Sarutobi', tribe: 'Nhẫn Giả', lv: 1, hp: 15, atk: 15, def: 12, spd: 2, c1: '#ea580c', c2: '#fde047', art: 'warrior' },
    { id: 'hinata_byakugan', uni: 'naruto', owner: 'naruto', name: 'Hinata Bạch Nhãn', tribe: 'Huyết Kế', lv: 1, hp: 16, atk: 15, def: 15, role: 'def', c1: '#4338ca', c2: '#e0e7ff', art: 'mage', skill: { name: 'Song Sư Quyền', fx: 'WIND_SPIRAL', val: 13 } },
    { id: 'shikamaru_shadow', uni: 'naruto', owner: 'naruto', name: 'Shikamaru Ảnh Trói', tribe: 'Nhẫn Giả', lv: 2, hp: 22, atk: 20, def: 18, role: 'mage', c1: '#15803d', c2: '#94a3b8', art: 'mage', skill: { name: 'Ảnh Chân Tự Thuật', fx: 'DARK_MAGIC', val: 18, stun: true } },
    { id: 'rock_lee_lotus', uni: 'naruto', owner: 'naruto', name: 'Rock Lee Liên Hoa', tribe: 'Nhẫn Giả', lv: 2, hp: 25, atk: 27, def: 16, spd: 2, c1: '#16a34a', c2: '#f97316', art: 'warrior' },
    { id: 'minato_hokage', uni: 'naruto', owner: 'naruto', name: 'Tia Chớp Vàng Minato', tribe: 'Nhẫn Giả', lv: 3, hp: 34, atk: 37, def: 24, spd: 2, c1: '#facc15', c2: '#38bdf8', art: 'warrior', skill: { name: 'Phi Lôi Thần Rasengan', fx: 'TELEPORT', val: 29 } },
    { id: 'naruto_six_paths', uni: 'naruto', owner: 'naruto', name: 'Naruto Lục Đạo Hiền Nhân', tribe: 'Nhẫn Giả', lv: 4, hp: 48, atk: 48, def: 34, fly: true, c1: '#f97316', c2: '#fde047', art: 'warrior', skill: { name: 'Siêu Vĩ Thú Rasenshuriken', fx: 'WIND_SPIRAL', val: 39, splash: 14 } },

    // --- SASUKE (+6 -> 15) ---
    { id: 'suigetsu_water', uni: 'naruto', owner: 'sasuke', name: 'Suigetsu Thủy Hóa', tribe: 'Nhẫn Giả', lv: 1, hp: 16, atk: 16, def: 14, c1: '#0284c7', c2: '#e0f2fe', art: 'warrior' },
    { id: 'karin_uzumaki', uni: 'naruto', owner: 'sasuke', name: 'Karin Xích Kim Cương', tribe: 'Huyết Kế', lv: 1, hp: 15, atk: 13, def: 15, role: 'mage', c1: '#dc2626', c2: '#fde047', art: 'mage', skill: { name: 'Xiềng Xích Chakra', fx: 'DARK_MAGIC', val: 12, stun: true } },
    { id: 'jugo_curse', uni: 'naruto', owner: 'sasuke', name: 'Jugo Ấn Chú Bạo Phát', tribe: 'Huyết Kế', lv: 2, hp: 28, atk: 26, def: 20, c1: '#ea580c', c2: '#7c2d12', art: 'beast' },
    { id: 'deidara_clay', uni: 'naruto', owner: 'sasuke', name: 'Deidara Nghệ Thuật Nổ', tribe: 'Nhẫn Giả', lv: 2, hp: 22, atk: 25, def: 16, fly: true, c1: '#ca8a04', c2: '#ef4444', art: 'mage', skill: { name: 'C3 Bom Đất Sét', fx: 'FIRE', val: 21, splash: 8 } },
    { id: 'kisame_samehada', uni: 'naruto', owner: 'sasuke', name: 'Quái Nhân Cá Mập Kisame', tribe: 'Nhẫn Giả', lv: 3, hp: 36, atk: 35, def: 26, c1: '#1e3a8a', c2: '#38bdf8', art: 'warrior', skill: { name: 'Đại Bộc Thủy Trùng Ba', fx: 'WATER', val: 28 } },
    { id: 'indra_otsutsuki', uni: 'naruto', owner: 'sasuke', name: 'Thủy Tổ Uchiha Indra', tribe: 'Huyết Kế', lv: 4, hp: 46, atk: 48, def: 34, fly: true, c1: '#581c87', c2: '#c084fc', art: 'mage', skill: { name: 'Thiên Chiếu & Lôi Thần', fx: 'LIGHTNING', val: 39, splash: 12 } },

    // --- KAKASHI (+11 -> 15) ---
    { id: 'bull_ninken', uni: 'naruto', owner: 'kakashi', name: 'Nhẫn Khuyển Khổng Lồ Bull', tribe: 'Thông Linh', lv: 1, hp: 18, atk: 16, def: 15, c1: '#78350f', c2: '#fbbf24', art: 'beast' },
    { id: 'rin_nohara', uni: 'naruto', owner: 'kakashi', name: 'Y Nhẫn Rin Nohara', tribe: 'Nhẫn Giả', lv: 1, hp: 15, atk: 13, def: 16, role: 'def', c1: '#7e22ce', c2: '#f9a8d4', art: 'mage' },
    { id: 'obito_young', uni: 'naruto', owner: 'kakashi', name: 'Obito Uchiha Hỏa Độn', tribe: 'Huyết Kế', lv: 1, hp: 15, atk: 16, def: 13, c1: '#1d4ed8', c2: '#f97316', art: 'warrior', skill: { name: 'Hào Hỏa Cầu', fx: 'FIRE', val: 12, burn: 5 } },
    { id: 'yamato_wood', uni: 'naruto', owner: 'kakashi', name: 'Đội Trưởng Yamato Mộc Độn', tribe: 'Huyết Kế', lv: 2, hp: 26, atk: 22, def: 24, role: 'def', c1: '#15803d', c2: '#86efac', art: 'mage', skill: { name: 'Mộc Độn Trói Buộc', fx: 'WIND_SPIRAL', val: 19, stun: true } },
    { id: 'asuma_blades', uni: 'naruto', owner: 'kakashi', name: 'Asuma Chakra Phong Đao', tribe: 'Nhẫn Giả', lv: 2, hp: 24, atk: 26, def: 18, c1: '#374151', c2: '#38bdf8', art: 'warrior' },
    { id: 'kurenai_genjutsu', uni: 'naruto', owner: 'kakashi', name: 'Kurenai Ảo Thuật Hoa', tribe: 'Phù Thủy', lv: 2, hp: 22, atk: 21, def: 18, role: 'mage', c1: '#be123c', c2: '#fda4af', art: 'mage', skill: { name: 'Ma Huyễn Thụ Phược Sát', fx: 'DARK_MAGIC', val: 19, stun: true } },
    { id: 'anbu_captain', uni: 'naruto', owner: 'kakashi', name: 'Đội Trưởng Anbu Mật Vụ', tribe: 'Nhẫn Giả', lv: 2, hp: 23, atk: 25, def: 17, spd: 2, c1: '#0f172a', c2: '#e2e8f0', art: 'warrior' },
    { id: 'sakumo_whitefang', uni: 'naruto', owner: 'kakashi', name: 'Nanh Trắng Konoha Sakumo', tribe: 'Nhẫn Giả', lv: 3, hp: 34, atk: 38, def: 24, spd: 2, c1: '#e2e8f0', c2: '#38bdf8', art: 'warrior', skill: { name: 'Bạch Nha Trảm', fx: 'LIGHT_BEAM', val: 29 } },
    { id: 'hiruzen_third', uni: 'naruto', owner: 'kakashi', name: 'Hokage Đệ Tam Hiruzen', tribe: 'Nhẫn Giả', lv: 3, hp: 35, atk: 34, def: 28, c1: '#991b1b', c2: '#fde047', art: 'mage', skill: { name: 'Ngũ Đại Độn Hợp Kích', fx: 'FIRE', val: 28, splash: 10 } },
    { id: 'obito_ten_tails', uni: 'naruto', owner: 'kakashi', name: 'Obito Lục Đạo Thập Vĩ', tribe: 'Huyết Kế', lv: 3, hp: 36, atk: 37, def: 26, fly: true, c1: '#e2e8f0', c2: '#c084fc', art: 'mage', skill: { name: 'Cầu Đạo Ngọc Hủy Diệt', fx: 'DARK_MAGIC', val: 29 } },
    { id: 'kakashi_sixth', uni: 'naruto', owner: 'kakashi', name: 'Hokage Đệ Lục Kakashi Tử Điện', tribe: 'Nhẫn Giả', lv: 4, hp: 46, atk: 47, def: 34, spd: 2, c1: '#312e81', c2: '#c084fc', art: 'warrior', skill: { name: 'Tử Điện Trảm Thiên', fx: 'LIGHTNING', val: 38, splash: 12 } },

    // --- GOKU (+5 -> 15) ---
    { id: 'yamcha_wolf', uni: 'dragonball', owner: 'goku', name: 'Yamcha Lang Nha Quyền', tribe: 'Chiến Binh', lv: 1, hp: 15, atk: 16, def: 12, spd: 2, c1: '#ea580c', c2: '#fde047', art: 'warrior' },
    { id: 'tien_tribeam', uni: 'dragonball', owner: 'goku', name: 'Tien Shinhan Khí Công Pháo', tribe: 'Chiến Binh', lv: 1, hp: 16, atk: 16, def: 14, fly: true, c1: '#15803d', c2: '#facc15', art: 'warrior', skill: { name: 'Khí Công Pháo (Kikoho)', fx: 'LIGHT_BEAM', val: 14 } },
    { id: 'master_roshi', uni: 'dragonball', owner: 'goku', name: 'Quy Lão Tiên Sinh Roshi', tribe: 'Phù Thủy', lv: 2, hp: 24, atk: 24, def: 20, role: 'mage', c1: '#b45309', c2: '#38bdf8', art: 'mage', skill: { name: 'Ma Phong Ba & Kamehameha', fx: 'LIGHT_BEAM', val: 21, stun: true } },
    { id: 'android_17', uni: 'dragonball', owner: 'goku', name: 'Siêu Nhân Tạo Android 17', tribe: 'Chiến Binh', lv: 3, hp: 35, atk: 34, def: 30, fly: true, role: 'def', c1: '#0f766e', c2: '#2dd4bf', art: 'warrior', skill: { name: 'Khiên Năng Lượng & Bạo Kích', fx: 'LIGHT_BEAM', val: 27 } },
    { id: 'ui_goku_mastered', uni: 'dragonball', owner: 'goku', name: 'Goku Bản Năng Vô Cực Tối Thượng', tribe: 'Chiến Binh', lv: 4, hp: 50, atk: 50, def: 36, fly: true, spd: 2, c1: '#e2e8f0', c2: '#00e5ff', art: 'warrior', skill: { name: 'Bản Năng Vô Cực Kamehameha', fx: 'LIGHT_BEAM', val: 40, splash: 14 } },

    // --- VEGETA (+11 -> 15) ---
    { id: 'royal_saibaman', uni: 'dragonball', owner: 'vegeta', name: 'Saibaman Cận Vệ Hoàng Gia', tribe: 'Ác Quỷ', lv: 1, hp: 15, atk: 15, def: 13, c1: '#15803d', c2: '#a3e635', art: 'fiend' },
    { id: 'cui_soldier', uni: 'dragonball', owner: 'vegeta', name: 'Tinh Binh Không Gian Cui', tribe: 'Chiến Binh', lv: 1, hp: 15, atk: 16, def: 12, fly: true, c1: '#7e22ce', c2: '#facc15', art: 'warrior' },
    { id: 'zarbon_monster', uni: 'dragonball', owner: 'vegeta', name: 'Chiến Tướng Zarbon Biến Hình', tribe: 'Ác Quỷ', lv: 2, hp: 25, atk: 24, def: 18, fly: true, c1: '#0f766e', c2: '#f472b6', art: 'fiend' },
    { id: 'dodoria_elite', uni: 'dragonball', owner: 'vegeta', name: 'Mãnh Tướng Dodoria', tribe: 'Chiến Binh', lv: 2, hp: 27, atk: 25, def: 20, fly: true, c1: '#db2777', c2: '#fde047', art: 'beast' },
    { id: 'captain_ginyu', uni: 'dragonball', owner: 'vegeta', name: 'Đội Trưởng Ginyu Đổi Thân', tribe: 'Chiến Binh', lv: 2, hp: 25, atk: 25, def: 19, fly: true, c1: '#6b21a8', c2: '#f8fafc', art: 'warrior', skill: { name: 'Milky Cannon', fx: 'DARK_MAGIC', val: 21 } },
    { id: 'android_18', uni: 'dragonball', owner: 'vegeta', name: 'Nữ Chiến Binh Android 18', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 26, def: 20, fly: true, c1: '#0284c7', c2: '#fde047', art: 'warrior', skill: { name: 'Đĩa Năng Lượng Vô Hạn', fx: 'LIGHT_BEAM', val: 20 } },
    { id: 'bardock_saiyan', uni: 'dragonball', owner: 'vegeta', name: 'Chiến Binh Bardock', tribe: 'Chiến Binh', lv: 3, hp: 34, atk: 36, def: 24, fly: true, c1: '#14532d', c2: '#ef4444', art: 'warrior', skill: { name: 'Riot Javelin', fx: 'LIGHT_BEAM', val: 28 } },
    { id: 'cabba_u6', uni: 'dragonball', owner: 'vegeta', name: 'Đệ Tử Saiyan Cabba SSJ2', tribe: 'Chiến Binh', lv: 3, hp: 32, atk: 35, def: 22, fly: true, spd: 2, c1: '#1d4ed8', c2: '#fde047', art: 'warrior', skill: { name: 'Galick Cannon', fx: 'DARK_MAGIC', val: 27 } },
    { id: 'vegeta_ssj4', uni: 'dragonball', owner: 'vegeta', name: 'Vegeta Siêu Saiyan 4', tribe: 'Chiến Binh', lv: 3, hp: 36, atk: 38, def: 26, fly: true, c1: '#be123c', c2: '#facc15', art: 'warrior', skill: { name: 'Final Shine Attack', fx: 'WIND_SPIRAL', val: 29 } },
    { id: 'king_vegeta', uni: 'dragonball', owner: 'vegeta', name: 'Quốc Vương Saiyan King Vegeta', tribe: 'Chiến Binh', lv: 3, hp: 35, atk: 36, def: 26, fly: true, c1: '#991b1b', c2: '#ffd166', art: 'warrior', skill: { name: 'Uy Quyền Đế Vương', fx: 'FIRE', val: 28 } },
    { id: 'vegito_blue', uni: 'dragonball', owner: 'vegeta', name: 'Siêu Hợp Thể Vegito Blue', tribe: 'Chiến Binh', lv: 4, hp: 48, atk: 50, def: 35, fly: true, c1: '#1d4ed8', c2: '#00e5ff', art: 'warrior', skill: { name: 'Final Kamehameha', fx: 'LIGHT_BEAM', val: 40, splash: 14 } },

    // --- GOHAN (+11 -> 15) ---
    { id: 'pan_fighter', uni: 'dragonball', owner: 'gohan', name: 'Tiểu Chiến Binh Pan', tribe: 'Chiến Binh', lv: 1, hp: 15, atk: 15, def: 13, fly: true, spd: 2, c1: '#dc2626', c2: '#facc15', art: 'warrior' },
    { id: 'icarus_dragon', uni: 'dragonball', owner: 'gohan', name: 'Rồng Nhỏ Icarus', tribe: 'Rồng', lv: 1, hp: 15, atk: 14, def: 14, fly: true, c1: '#7e22ce', c2: '#e9d5ff', art: 'dragon' },
    { id: 'great_saiyaman', uni: 'dragonball', owner: 'gohan', name: 'Siêu Anh Hùng Great Saiyaman', tribe: 'Chiến Binh', lv: 1, hp: 16, atk: 16, def: 15, fly: true, c1: '#15803d', c2: '#ef4444', art: 'warrior' },
    { id: 'kid_goten', uni: 'dragonball', owner: 'gohan', name: 'Son Goten Siêu Saiyan', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 25, def: 18, fly: true, c1: '#ea580c', c2: '#fde047', art: 'warrior', skill: { name: 'Kamehameha Nhí', fx: 'LIGHT_BEAM', val: 20 } },
    { id: 'kid_trunks', uni: 'dragonball', owner: 'gohan', name: 'Trunks Nhí Siêu Saiyan', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 25, def: 18, fly: true, c1: '#15803d', c2: '#fde047', art: 'warrior', skill: { name: 'Finish Buster', fx: 'FIRE', val: 20 } },
    { id: 'android_16', uni: 'dragonball', owner: 'gohan', name: 'Người Khổng Lồ Android 16', tribe: 'Chiến Binh', lv: 2, hp: 30, atk: 24, def: 26, role: 'def', c1: '#16a34a', c2: '#f97316', art: 'warrior', skill: { name: 'Hell Flash', fx: 'FIRE', val: 22 } },
    { id: 'kibito_kai', uni: 'dragonball', owner: 'gohan', name: 'Thần Giới Vương Kibito Kai', tribe: 'Phù Thủy', lv: 2, hp: 24, atk: 22, def: 22, fly: true, role: 'mage', c1: '#6b21a8', c2: '#facc15', art: 'mage', skill: { name: 'Sóng Thần Khí', fx: 'TELEPORT', val: 19 } },
    { id: 'orange_piccolo', uni: 'dragonball', owner: 'gohan', name: 'Thần Long Orange Piccolo', tribe: 'Phù Thủy', lv: 3, hp: 38, atk: 36, def: 30, fly: true, c1: '#ea580c', c2: '#fde047', art: 'warrior', skill: { name: 'Cú Đấm Thần Long Cam', fx: 'FIRE', val: 29 } },
    { id: 'gamma_duo', uni: 'dragonball', owner: 'gohan', name: 'Siêu Anh Hùng Gamma 1 & 2', tribe: 'Chiến Binh', lv: 3, hp: 34, atk: 36, def: 24, fly: true, spd: 2, c1: '#0284c7', c2: '#ef4444', art: 'warrior', skill: { name: 'Core Breaker', fx: 'LIGHTNING', val: 28 } },
    { id: 'future_gohan', uni: 'dragonball', owner: 'gohan', name: 'Future Gohan Độc Thủ', tribe: 'Chiến Binh', lv: 3, hp: 35, atk: 37, def: 25, fly: true, c1: '#ea580c', c2: '#38bdf8', art: 'warrior', skill: { name: 'Độc Thủ Kamehameha', fx: 'LIGHT_BEAM', val: 29 } },
    { id: 'gohan_ssj2_rage', uni: 'dragonball', owner: 'gohan', name: 'Gohan SSJ2 Cơn Thịnh Nộ', tribe: 'Chiến Binh', lv: 4, hp: 46, atk: 49, def: 32, fly: true, c1: '#581c87', c2: '#fde047', art: 'warrior', skill: { name: 'Phụ Tử Kamehameha Tối Thượng', fx: 'LIGHT_BEAM', val: 40, splash: 12 } },

    // --- LUFFY (+6 -> 15) ---
    { id: 'usopp_god', uni: 'onepiece', owner: 'luffy', name: 'Thánh Xạ Thủ God Usopp', tribe: 'Chiến Binh', lv: 1, hp: 14, atk: 15, def: 12, role: 'mage', c1: '#ca8a04', c2: '#22c55e', art: 'warrior', skill: { name: 'Hỏa Tinh Đạn (Firebird Star)', fx: 'FIRE', val: 13, range: 3 } },
    { id: 'franky_shogun', uni: 'onepiece', owner: 'luffy', name: 'Tướng Quân Thép Franky', tribe: 'Chiến Binh', lv: 1, hp: 18, atk: 16, def: 17, role: 'def', c1: '#0284c7', c2: '#ef4444', art: 'warrior' },
    { id: 'nico_robin', uni: 'onepiece', owner: 'luffy', name: 'Ác Ma Ohara Nico Robin', tribe: 'Huyết Kế', lv: 2, hp: 23, atk: 24, def: 18, role: 'mage', c1: '#7e22ce', c2: '#f472b6', art: 'mage', skill: { name: 'Thiên Thủ Hoa Bẻ Gãy', fx: 'DARK_MAGIC', val: 20, stun: true } },
    { id: 'jinbe_knight', uni: 'onepiece', owner: 'luffy', name: 'Hiệp Sĩ Biển Cả Jinbe', tribe: 'Chiến Binh', lv: 2, hp: 28, atk: 25, def: 24, role: 'def', c1: '#0369a1', c2: '#fde047', art: 'warrior', skill: { name: 'Karate Người Cá Thủy Pháo', fx: 'WATER', val: 21 } },
    { id: 'sabo_flame', uni: 'onepiece', owner: 'luffy', name: 'Tổng Tham Mưu Hỏa Đế Sabo', tribe: 'Huyết Kế', lv: 3, hp: 35, atk: 36, def: 24, c1: '#1d4ed8', c2: '#f97316', art: 'warrior', skill: { name: 'Long Trảo Hỏa Quyền', fx: 'FIRE', val: 28, burn: 8 } },
    { id: 'monkey_d_dragon', uni: 'onepiece', owner: 'luffy', name: 'Thủ Lĩnh Cách Mạng Dragon', tribe: 'Huyết Kế', lv: 4, hp: 48, atk: 47, def: 35, fly: true, c1: '#14532d', c2: '#34d399', art: 'mage', skill: { name: 'Cuồng Phong Bão Tố Cách Mạng', fx: 'WIND_SPIRAL', val: 38, splash: 14 } },

    // --- ZORO (+12 -> 15) ---
    { id: 'johnny_yosaku', uni: 'onepiece', owner: 'zoro', name: 'Thợ Săn Tiền Thưởng Johnny', tribe: 'Chiến Binh', lv: 1, hp: 15, atk: 15, def: 13, c1: '#b45309', c2: '#facc15', art: 'warrior' },
    { id: 'tashigi_marine', uni: 'onepiece', owner: 'zoro', name: 'Đại Tá Kiếm Sĩ Tashigi', tribe: 'Chiến Binh', lv: 1, hp: 15, atk: 16, def: 14, c1: '#0284c7', c2: '#f8fafc', art: 'warrior' },
    { id: 'koshiro_sensei', uni: 'onepiece', owner: 'zoro', name: 'Sư Phụ Đạo Quán Koshiro', tribe: 'Chiến Binh', lv: 1, hp: 16, atk: 15, def: 16, role: 'def', c1: '#14532d', c2: '#e2e8f0', art: 'warrior' },
    { id: 'kuina_spirit', uni: 'onepiece', owner: 'zoro', name: 'Kiếm Linh Wado Ichimonji Kuina', tribe: 'Chiến Binh', lv: 1, hp: 14, atk: 17, def: 13, spd: 2, c1: '#1e3a8a', c2: '#f8fafc', art: 'warrior' },
    { id: 'kinemon_fox', uni: 'onepiece', owner: 'zoro', name: 'Hồ Hỏa Kiếm Sĩ Kin\'emon', tribe: 'Chiến Binh', lv: 2, hp: 25, atk: 25, def: 19, c1: '#ea580c', c2: '#fde047', art: 'warrior', skill: { name: 'Hồ Hỏa Lưu Trảm', fx: 'FIRE', val: 20, burn: 6 } },
    { id: 'killer_scythe', uni: 'onepiece', owner: 'zoro', name: 'Sát Thủ Lưỡi Hái Killer', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 27, def: 17, spd: 2, c1: '#1e293b', c2: '#38bdf8', art: 'warrior' },
    { id: 'cavendish_hakuba', uni: 'onepiece', owner: 'zoro', name: 'Bạch Mã Kiếm Sĩ Cavendish', tribe: 'Chiến Binh', lv: 2, hp: 23, atk: 26, def: 16, spd: 2, c1: '#e2e8f0', c2: '#facc15', art: 'warrior', skill: { name: 'Hakuba Tốc Trảm', fx: 'WIND_SPIRAL', val: 21 } },
    { id: 'daz_bones', uni: 'onepiece', owner: 'zoro', name: 'Kiếm Thép Mr.1 Daz Bones', tribe: 'Chiến Binh', lv: 2, hp: 26, atk: 25, def: 24, role: 'def', c1: '#475569', c2: '#cbd5e1', art: 'warrior' },
    { id: 'ryuma_swordgod', uni: 'onepiece', owner: 'zoro', name: 'Kiếm Thần Wano Ryuma', tribe: 'Chiến Binh', lv: 3, hp: 35, atk: 38, def: 25, c1: '#1e293b', c2: '#c084fc', art: 'warrior', skill: { name: 'Thu Thủy Trảm Long', fx: 'WIND_SPIRAL', val: 29 } },
    { id: 'kaku_cp0', uni: 'onepiece', owner: 'zoro', name: 'Tứ Kiếm CP0 Kaku', tribe: 'Chiến Binh', lv: 3, hp: 33, atk: 35, def: 24, spd: 2, c1: '#ca8a04', c2: '#f8fafc', art: 'warrior', skill: { name: 'Lam Cước Cuồng Phong', fx: 'WIND_SPIRAL', val: 27 } },
    { id: 'kozuki_oden', uni: 'onepiece', owner: 'zoro', name: 'Nhị Kiếm Huyền Thoại Oden', tribe: 'Chiến Binh', lv: 3, hp: 38, atk: 39, def: 26, c1: '#b45309', c2: '#fde047', art: 'warrior', skill: { name: 'Đào Nguyên Thập Quyền', fx: 'FIRE', val: 30 } },
    { id: 'enma_demon_lord', uni: 'onepiece', owner: 'zoro', name: 'Diêm Vương Kiếm Thần Zoro', tribe: 'Chiến Binh', lv: 4, hp: 47, atk: 50, def: 32, c1: '#14532d', c2: '#22c55e', art: 'warrior', skill: { name: 'Diêm Vương Tam Kiếm: Long Trảm', fx: 'WIND_SPIRAL', val: 40 } },

    // --- SHANKS (+11 -> 15) ---
    { id: 'rockstar_red', uni: 'onepiece', owner: 'shanks', name: 'Tân Binh Băng Tóc Đỏ Rockstar', tribe: 'Chiến Binh', lv: 1, hp: 15, atk: 15, def: 13, c1: '#dc2626', c2: '#facc15', art: 'warrior' },
    { id: 'limejuice_red', uni: 'onepiece', owner: 'shanks', name: 'Cán Bộ Lôi Côn Limejuice', tribe: 'Chiến Binh', lv: 1, hp: 16, atk: 16, def: 13, fly: true, c1: '#0284c7', c2: '#fde047', art: 'warrior' },
    { id: 'bonk_punch', uni: 'onepiece', owner: 'shanks', name: 'Thiết Quyền Bonk Punch', tribe: 'Chiến Binh', lv: 1, hp: 17, atk: 16, def: 15, c1: '#7c2d12', c2: '#f97316', art: 'warrior' },
    { id: 'building_snake', uni: 'onepiece', owner: 'shanks', name: 'Hoa Tiêu Song Kiếm Snake', tribe: 'Chiến Binh', lv: 2, hp: 24, atk: 25, def: 18, spd: 2, c1: '#15803d', c2: '#fde047', art: 'warrior' },
    { id: 'hongo_doc', uni: 'onepiece', owner: 'shanks', name: 'Bác Sĩ Cán Bộ Hongo', tribe: 'Chiến Binh', lv: 2, hp: 25, atk: 22, def: 22, role: 'def', c1: '#1e3a8a', c2: '#f8fafc', art: 'warrior' },
    { id: 'howling_gab', uni: 'onepiece', owner: 'shanks', name: 'Sư Tử Hống Howling Gab', tribe: 'Chiến Binh', lv: 2, hp: 26, atk: 26, def: 18, c1: '#991b1b', c2: '#fb923c', art: 'beast', skill: { name: 'Tiếng Gầm Sóng Âm', fx: 'WIND_SPIRAL', val: 21 } },
    { id: 'monster_monkey', uni: 'onepiece', owner: 'shanks', name: 'Chiến Hầu Monster', tribe: 'Thông Linh', lv: 2, hp: 24, atk: 24, def: 18, spd: 2, c1: '#78350f', c2: '#facc15', art: 'beast' },
    { id: 'uta_diva', uni: 'onepiece', owner: 'shanks', name: 'Ca Sĩ Thế Giới Uta', tribe: 'Phù Thủy', lv: 3, hp: 32, atk: 34, def: 24, role: 'mage', c1: '#ec4899', c2: '#f8fafc', art: 'mage', skill: { name: 'Thế Giới Âm Nhạc Tot Musica', fx: 'DARK_MAGIC', val: 27, stun: true } },
    { id: 'silvers_rayleigh', uni: 'onepiece', owner: 'shanks', name: 'Vua Bóng Tối Rayleigh', tribe: 'Chiến Binh', lv: 3, hp: 36, atk: 38, def: 28, c1: '#475569', c2: '#facc15', art: 'warrior', skill: { name: 'Haki Bá Vương Kiếm Khí', fx: 'LIGHT_BEAM', val: 29 } },
    { id: 'scopper_gaban', uni: 'onepiece', owner: 'shanks', name: 'Tả Tướng Song Rìu Gaban', tribe: 'Chiến Binh', lv: 3, hp: 35, atk: 37, def: 25, c1: '#7c2d12', c2: '#f97316', art: 'warrior', skill: { name: 'Song Rìu Phá Núi', fx: 'FIRE', val: 28 } },
    { id: 'gol_d_roger', uni: 'onepiece', owner: 'shanks', name: 'Vua Hải Tặc Gol D. Roger', tribe: 'Chiến Binh', lv: 4, hp: 50, atk: 50, def: 36, c1: '#991b1b', c2: '#ffd166', art: 'warrior', skill: { name: 'Thần Tỵ Nguyên Bản (Kamusari)', fx: 'DARK_MAGIC', val: 40, splash: 14 } },

    // --- ASH (+1 -> 15) ---
    { id: 'mew_mythical', uni: 'pokemon', owner: 'ash', name: 'Huyền Ảo Mew Gen 1', tribe: 'Phù Thủy', lv: 4, hp: 45, atk: 44, def: 34, fly: true, spd: 2, role: 'mage', c1: '#f472b6', c2: '#fbcfe8', art: 'beast', skill: { name: 'Siêu Năng Lực Nguyên Thủy', fx: 'DARK_MAGIC', val: 36, splash: 14 } },

    // --- MISTY (+9 -> 15) ---
    { id: 'horsea_pkmn', uni: 'pokemon', owner: 'misty', name: 'Hải Mã Nhỏ Horsea', tribe: 'Thông Linh', lv: 1, hp: 14, atk: 15, def: 13, role: 'mage', c1: '#38bdf8', c2: '#e0f2fe', art: 'beast', skill: { name: 'Bong Bóng Mực', fx: 'WATER', val: 12 } },
    { id: 'goldeen_pkmn', uni: 'pokemon', owner: 'misty', name: 'Cá Vàng Sừng Goldeen', tribe: 'Thông Linh', lv: 1, hp: 15, atk: 16, def: 12, spd: 2, c1: '#f97316', c2: '#f8fafc', art: 'beast' },
    { id: 'poliwag_pkmn', uni: 'pokemon', owner: 'misty', name: 'Nòng Nọc Xoáy Poliwag', tribe: 'Thông Linh', lv: 1, hp: 15, atk: 14, def: 14, spd: 2, c1: '#2563eb', c2: '#ffffff', art: 'beast' },
    { id: 'seadra_pkmn', uni: 'pokemon', owner: 'misty', name: 'Thủy Long Seadra', tribe: 'Rồng', lv: 2, hp: 24, atk: 25, def: 20, c1: '#0284c7', c2: '#fde047', art: 'dragon', skill: { name: 'Xoáy Nước Rồng', fx: 'WATER', val: 20 } },
    { id: 'dewgong_pkmn', uni: 'pokemon', owner: 'misty', name: 'Hải Cẩu Băng Dewgong', tribe: 'Thông Linh', lv: 2, hp: 27, atk: 22, def: 22, role: 'def', c1: '#e2e8f0', c2: '#38bdf8', art: 'beast', skill: { name: 'Tia Cực Quang Băng', fx: 'WATER', val: 19, stun: true } },
    { id: 'cloyster_pkmn', uni: 'pokemon', owner: 'misty', name: 'Vỏ Sò Gai Cloyster', tribe: 'Thông Linh', lv: 2, hp: 26, atk: 23, def: 28, role: 'def', c1: '#6b21a8', c2: '#bae6fd', art: 'beast' },
    { id: 'tentacruel_pkmn', uni: 'pokemon', owner: 'misty', name: 'Sứa Khổng Lồ Tentacruel', tribe: 'Ác Quỷ', lv: 3, hp: 34, atk: 33, def: 26, role: 'mage', c1: '#0284c7', c2: '#ef4444', art: 'fiend', skill: { name: 'Xúc Tu Độc Thủy', fx: 'WATER', val: 26, burn: 8 } },
    { id: 'slowbro_pkmn', uni: 'pokemon', owner: 'misty', name: 'Slowbro Tâm Linh Thủy', tribe: 'Phù Thủy', lv: 3, hp: 38, atk: 31, def: 30, role: 'def', c1: '#f472b6', c2: '#94a3b8', art: 'beast', skill: { name: 'Sóng Tâm Linh Lướt Sóng', fx: 'WATER', val: 26 } },
    { id: 'poliwrath_pkmn', uni: 'pokemon', owner: 'misty', name: 'Võ Sĩ Nước Poliwrath', tribe: 'Chiến Binh', lv: 3, hp: 36, atk: 36, def: 26, c1: '#1d4ed8', c2: '#f8fafc', art: 'warrior', skill: { name: 'Cú Đấm Xoáy Nước', fx: 'WATER', val: 28 } },

    // --- BROCK (+8 -> 15) ---
    { id: 'zubat_pkmn', uni: 'pokemon', owner: 'brock', name: 'Dơi Siêu Âm Zubat', tribe: 'Thông Linh', lv: 1, hp: 14, atk: 15, def: 12, fly: true, spd: 2, c1: '#3b82f6', c2: '#c084fc', art: 'beast' },
    { id: 'diglett_pkmn', uni: 'pokemon', owner: 'brock', name: 'Chuột Chũi Diglett', tribe: 'Thông Linh', lv: 1, hp: 14, atk: 16, def: 12, spd: 2, c1: '#92400e', c2: '#f472b6', art: 'beast' },
    { id: 'graveler_pkmn', uni: 'pokemon', owner: 'brock', name: 'Đá Lăn Graveler', tribe: 'Chiến Binh', lv: 2, hp: 27, atk: 24, def: 25, role: 'def', c1: '#78716c', c2: '#d6d3d1', art: 'beast' },
    { id: 'dugtrio_pkmn', uni: 'pokemon', owner: 'brock', name: 'Tam Thử Độn Thổ Dugtrio', tribe: 'Thông Linh', lv: 2, hp: 23, atk: 26, def: 17, spd: 2, c1: '#92400e', c2: '#fb7185', art: 'beast', skill: { name: 'Độn Thổ Rung Chấn', fx: 'FIRE', val: 21 } },
    { id: 'kabutops_pkmn', uni: 'pokemon', owner: 'brock', name: 'Lưỡi Hái Hóa Thạch Kabutops', tribe: 'Chiến Binh', lv: 3, hp: 33, atk: 37, def: 25, spd: 2, c1: '#78350f', c2: '#fde68a', art: 'warrior', skill: { name: 'Lưỡi Hái Đá Cổ Đại', fx: 'WIND_SPIRAL', val: 28 } },
    { id: 'omastar_pkmn', uni: 'pokemon', owner: 'brock', name: 'Ốc Cổ Đại Omastar', tribe: 'Thông Linh', lv: 3, hp: 35, atk: 33, def: 30, role: 'def', c1: '#0284c7', c2: '#fde68a', art: 'beast', skill: { name: 'Thủy Pháo Cổ Đại', fx: 'WATER', val: 27 } },
    { id: 'steelix_pkmn', uni: 'pokemon', owner: 'brock', name: 'Cự Xà Thép Steelix', tribe: 'Rồng', lv: 3, hp: 40, atk: 35, def: 34, role: 'def', c1: '#64748b', c2: '#e2e8f0', art: 'dragon', skill: { name: 'Đuôi Thép Nghiền Nát', fx: 'FIRE', val: 28 } },
    { id: 'machamp_pkmn', uni: 'pokemon', owner: 'brock', name: 'Tứ Thủ Võ Thần Machamp', tribe: 'Chiến Binh', lv: 4, hp: 48, atk: 49, def: 34, c1: '#475569', c2: '#facc15', art: 'warrior', skill: { name: 'Liên Hoàn Tứ Quyền (Dynamic Punch)', fx: 'FIRE', val: 38, stun: true } },

    // ==================== NINTENDO UNIVERSE (3 LORDS × 15 EXCLUSIVE DICE = 45) ====================
    // --- MARIO (15 exclusive dice) ---
    { id: 'goomba_nint', uni: 'nintendo', owner: 'mario', name: 'Nấm Nâu Goomba', tribe: 'Thông Linh', lv: 1, hp: 14, atk: 15, def: 12, spd: 2, role: 'speed', c1: '#92400e', c2: '#fde68a', art: 'beast' },
    { id: 'koopa_troopa', uni: 'nintendo', owner: 'mario', name: 'Rùa Xanh Koopa Troopa', tribe: 'Chiến Binh', lv: 1, hp: 17, atk: 14, def: 17, role: 'def', c1: '#16a34a', c2: '#facc15', art: 'beast', trap: { name: 'Mai Rùa Phản Đòn', cost: 1, type: 'REFLECT', desc: 'Chặn đòn và phản lại sát thương từ mai rùa xanh!' } },
    { id: 'toad_captain', uni: 'nintendo', owner: 'mario', name: 'Đội Trưởng Nấm Toad', tribe: 'Thông Linh', lv: 1, hp: 15, atk: 15, def: 14, spd: 2, role: 'speed', c1: '#dc2626', c2: '#f8fafc', art: 'warrior' },
    { id: 'piranha_plant', uni: 'nintendo', owner: 'mario', name: 'Hoa Ăn Thịt Piranha', tribe: 'Ác Quỷ', lv: 1, hp: 15, atk: 16, def: 13, role: 'mage', c1: '#dc2626', c2: '#22c55e', art: 'fiend', skill: { name: 'Phun Cầu Lửa Ống Cống', fx: 'FIRE', val: 13, burn: 4 } },
    { id: 'luigi_green', uni: 'nintendo', owner: 'mario', name: 'Hiệp Sĩ Xanh Luigi', tribe: 'Chiến Binh', lv: 2, hp: 25, atk: 25, def: 19, spd: 2, c1: '#15803d', c2: '#4ade80', art: 'warrior', skill: { name: 'Quả Cầu Lửa Xanh & Hút Ma', fx: 'FIRE', val: 21 } },
    { id: 'yoshi_dino', uni: 'nintendo', owner: 'mario', name: 'Khủng Long Xanh Yoshi', tribe: 'Rồng', lv: 2, hp: 26, atk: 24, def: 19, spd: 2, c1: '#22c55e', c2: '#ef4444', art: 'dragon', skill: { name: 'Phóng Trứng Nổ Yoshi', fx: 'WIND_SPIRAL', val: 20, range: 3 } },
    { id: 'princess_peach', uni: 'nintendo', owner: 'mario', name: 'Công Chúa Peach', tribe: 'Phù Thủy', lv: 2, hp: 24, atk: 21, def: 20, fly: true, role: 'mage', c1: '#ec4899', c2: '#fde047', art: 'mage', skill: { name: 'Vương Trượng Trái Tim', fx: 'LIGHT_BEAM', val: 19, stun: true } },
    { id: 'king_boo_nint', uni: 'nintendo', owner: 'mario', name: 'Vua Bóng Ma King Boo', tribe: 'Ác Quỷ', lv: 2, hp: 23, atk: 24, def: 18, fly: true, role: 'mage', c1: '#e2e8f0', c2: '#a855f7', art: 'fiend', skill: { name: 'Bức Tranh Phong Ấn', fx: 'DARK_MAGIC', val: 20, stun: true } },
    { id: 'donkey_kong', uni: 'nintendo', owner: 'mario', name: 'Đại Tinh Tinh Donkey Kong', tribe: 'Chiến Binh', lv: 3, hp: 38, atk: 38, def: 26, c1: '#78350f', c2: '#ef4444', art: 'beast', skill: { name: 'Cú Đấm Thùng Gỗ Nghiền Nát', fx: 'FIRE', val: 29, stun: true } },
    { id: 'rosalina_luma', uni: 'nintendo', owner: 'mario', name: 'Nữ Thần Tinh Hà Rosalina', tribe: 'Phù Thủy', lv: 3, hp: 34, atk: 35, def: 25, fly: true, role: 'mage', c1: '#06b6d4', c2: '#fde047', art: 'mage', skill: { name: 'Mưa Sao Băng Luma', fx: 'LIGHT_BEAM', val: 28, splash: 10 } },
    { id: 'fire_mario', uni: 'nintendo', owner: 'mario', name: 'Siêu Mario Hỏa Cầu', tribe: 'Chiến Binh', lv: 3, hp: 35, atk: 37, def: 24, c1: '#f8fafc', c2: '#ef4444', art: 'warrior', skill: { name: 'Liên Hoàn Hỏa Cầu', fx: 'FIRE', val: 28, burn: 8 } },
    { id: 'bowser_jr', uni: 'nintendo', owner: 'mario', name: 'Hoàng Tử Rùa Bowser Jr.', tribe: 'Rồng', lv: 3, hp: 34, atk: 35, def: 24, fly: true, c1: '#16a34a', c2: '#f97316', art: 'dragon', skill: { name: 'Đại Bác Phi Thuyền Clown', fx: 'FIRE', val: 27, splash: 8 } },
    { id: 'bowser_king', uni: 'nintendo', owner: 'mario', name: 'Đại Ma Vương Rùa Bowser', tribe: 'Rồng', lv: 4, hp: 50, atk: 49, def: 36, role: 'def', c1: '#15803d', c2: '#f97316', art: 'dragon', skill: { name: 'Hơi Thở Dung Nham Hủy Diệt', fx: 'FIRE', val: 39, burn: 10, splash: 12 } },
    { id: 'dry_bowser', uni: 'nintendo', owner: 'mario', name: 'Cốt Long Ma Vương Dry Bowser', tribe: 'Ác Quỷ', lv: 4, hp: 48, atk: 47, def: 38, role: 'def', c1: '#334155', c2: '#38bdf8', art: 'fiend', skill: { name: 'Hắc Hỏa Xanh Địa Ngục', fx: 'DARK_MAGIC', val: 38, burn: 10 } },
    { id: 'star_mario', uni: 'nintendo', owner: 'mario', name: 'Mario Siêu Sao Bất Tử', tribe: 'Chiến Binh', lv: 4, hp: 48, atk: 50, def: 35, fly: true, spd: 2, c1: '#facc15', c2: '#ef4444', art: 'warrior', skill: { name: 'Cú Đấm Siêu Sao Cầu Vồng', fx: 'LIGHT_BEAM', val: 40, splash: 14 } },

    // --- LINK (15 exclusive dice) ---
    { id: 'korok_forest', uni: 'nintendo', owner: 'link', name: 'Tinh Linh Rừng Korok', tribe: 'Thông Linh', lv: 1, hp: 14, atk: 14, def: 13, fly: true, role: 'speed', c1: '#16a34a', c2: '#fde047', art: 'beast' },
    { id: 'bokoblin_scout', uni: 'nintendo', owner: 'link', name: 'Yêu Tinh Bokoblin', tribe: 'Ác Quỷ', lv: 1, hp: 16, atk: 16, def: 12, c1: '#b91c1c', c2: '#fb923c', art: 'fiend' },
    { id: 'deku_scrub', uni: 'nintendo', owner: 'link', name: 'Mầm Cây Deku Scrub', tribe: 'Thông Linh', lv: 1, hp: 17, atk: 13, def: 16, role: 'def', c1: '#15803d', c2: '#a16207', art: 'beast' },
    { id: 'cucco_swarm', uni: 'nintendo', owner: 'link', name: 'Gà Chiến Cucco Hyrule', tribe: 'Thông Linh', lv: 1, hp: 15, atk: 17, def: 12, fly: true, spd: 2, c1: '#f8fafc', c2: '#ef4444', art: 'beast', trap: { name: 'Bầy Cucco Báo Thù', cost: 1, type: 'REFLECT', desc: 'Khi bị đánh, bầy Cucco lao tới phản sát thương cực mạnh!' } },
    { id: 'epona_steed', uni: 'nintendo', owner: 'link', name: 'Chiến Mã Huyền Thoại Epona', tribe: 'Thông Linh', lv: 2, hp: 25, atk: 25, def: 18, spd: 2, c1: '#92400e', c2: '#fef3c7', art: 'beast' },
    { id: 'sheik_shadow', uni: 'nintendo', owner: 'link', name: 'Nhẫn Giả Bóng Đêm Sheik', tribe: 'Nhẫn Giả', lv: 2, hp: 23, atk: 26, def: 17, spd: 2, role: 'mage', c1: '#1e3a8a', c2: '#38bdf8', art: 'warrior', skill: { name: 'Đàn Hạc Bóng Tối Sheikah', fx: 'DARK_MAGIC', val: 20, stun: true } },
    { id: 'daruk_goron', uni: 'nintendo', owner: 'link', name: 'Dũng Sĩ Nham Thạch Daruk', tribe: 'Chiến Binh', lv: 2, hp: 30, atk: 24, def: 26, role: 'def', c1: '#b45309', c2: '#f97316', art: 'warrior', skill: { name: 'Khiên Bảo Hộ & Búa Đá Daruk', fx: 'FIRE', val: 21 } },
    { id: 'revali_rito', uni: 'nintendo', owner: 'link', name: 'Cung Thủ Bầu Trời Revali', tribe: 'Chiến Binh', lv: 2, hp: 23, atk: 26, def: 17, fly: true, c1: '#0369a1', c2: '#34d399', art: 'warrior', skill: { name: 'Cơn Lốc Mũi Tên Revali', fx: 'WIND_SPIRAL', val: 21, range: 3 } },
    { id: 'mipha_zora', uni: 'nintendo', owner: 'link', name: 'Công Chúa Thủy Tộc Mipha', tribe: 'Phù Thủy', lv: 3, hp: 35, atk: 33, def: 26, role: 'mage', c1: '#dc2626', c2: '#38bdf8', art: 'mage', skill: { name: 'Thánh Thương Thủy Quang', fx: 'WATER', val: 27 } },
    { id: 'urbosa_gerudo', uni: 'nintendo', owner: 'link', name: 'Nữ Vương Sa Mạc Urbosa', tribe: 'Chiến Binh', lv: 3, hp: 35, atk: 38, def: 25, c1: '#ca8a04', c2: '#38bdf8', art: 'warrior', skill: { name: 'Lôi Nộ Urbosa (Urbosa\'s Fury)', fx: 'LIGHTNING', val: 29, stun: true } },
    { id: 'princess_zelda', uni: 'nintendo', owner: 'link', name: 'Công Chúa Trí Tuệ Zelda', tribe: 'Phù Thủy', lv: 3, hp: 34, atk: 35, def: 26, role: 'mage', c1: '#7e22ce', c2: '#ffd166', art: 'mage', skill: { name: 'Mũi Tên Ánh Sáng Triforce', fx: 'LIGHT_BEAM', val: 29, range: 4 } },
    { id: 'lynel_silver', uni: 'nintendo', owner: 'link', name: 'Nhân Mã Chiến Thần Silver Lynel', tribe: 'Chiến Binh', lv: 3, hp: 38, atk: 39, def: 26, spd: 2, c1: '#475569', c2: '#f43f5e', art: 'beast', skill: { name: 'Liên Trảm Hỏa Lôi', fx: 'FIRE', val: 30, burn: 6 } },
    { id: 'ganondorf_king', uni: 'nintendo', owner: 'link', name: 'Ma Vương Bóng Tối Ganondorf', tribe: 'Ác Quỷ', lv: 4, hp: 49, atk: 50, def: 35, c1: '#312e81', c2: '#ef4444', art: 'fiend', skill: { name: 'Sức Mạnh Triforce Hủy Diệt', fx: 'DARK_MAGIC', val: 40, splash: 12 } },
    { id: 'fierce_deity_link', uni: 'nintendo', owner: 'link', name: 'Chiến Thần Mặt Nạ Fierce Deity', tribe: 'Chiến Binh', lv: 4, hp: 47, atk: 50, def: 34, c1: '#e2e8f0', c2: '#00e5ff', art: 'warrior', skill: { name: 'Kiếm Khí Trăng Máu Song Kiếm', fx: 'LIGHT_BEAM', val: 40, splash: 12 } },
    { id: 'light_dragon_zelda', uni: 'nintendo', owner: 'link', name: 'Thần Long Ánh Sáng Hyrule', tribe: 'Rồng', lv: 4, hp: 50, atk: 46, def: 36, fly: true, role: 'mage', c1: '#fef08a', c2: '#38bdf8', art: 'dragon', skill: { name: 'Thánh Quang Vĩnh Cửu Hyrule', fx: 'LIGHT_BEAM', val: 38, splash: 14 } },

    // --- KIRBY (15 exclusive dice) ---
    { id: 'waddle_dee', uni: 'nintendo', owner: 'kirby', name: 'Chiến Binh Waddle Dee', tribe: 'Thông Linh', lv: 1, hp: 15, atk: 15, def: 13, spd: 2, role: 'speed', c1: '#ea580c', c2: '#fde68a', art: 'beast' },
    { id: 'waddle_doo', uni: 'nintendo', owner: 'kirby', name: 'Pháp Sư Một Mắt Waddle Doo', tribe: 'Phù Thủy', lv: 1, hp: 14, atk: 15, def: 13, role: 'mage', c1: '#f97316', c2: '#facc15', art: 'mage', skill: { name: 'Tia Sáng Quét Ngang (Beam Whip)', fx: 'LIGHT_BEAM', val: 13 } },
    { id: 'bronto_burt', uni: 'nintendo', owner: 'kirby', name: 'Tiểu Long Bay Bronto Burt', tribe: 'Thông Linh', lv: 1, hp: 14, atk: 15, def: 12, fly: true, c1: '#f472b6', c2: '#fbcfe8', art: 'beast' },
    { id: 'gordo_spike', uni: 'nintendo', owner: 'kirby', name: 'Cầu Gai Bất Hoại Gordo', tribe: 'Ác Quỷ', lv: 1, hp: 18, atk: 14, def: 18, role: 'def', c1: '#1e293b', c2: '#94a3b8', art: 'fiend', trap: { name: 'Thân Gai Bất Hoại', cost: 1, type: 'REFLECT', desc: 'Chặn đòn tấn công và phản sát thương gai sắc nhọn!' } },
    { id: 'bandana_dee', uni: 'nintendo', owner: 'kirby', name: 'Đội Trưởng Thương Bandana Dee', tribe: 'Chiến Binh', lv: 2, hp: 25, atk: 26, def: 18, spd: 2, c1: '#ea580c', c2: '#2563eb', art: 'warrior', skill: { name: 'Thương Xoáy Trực Thăng', fx: 'WIND_SPIRAL', val: 21 } },
    { id: 'rick_hamster', uni: 'nintendo', owner: 'kirby', name: 'Chuột Khổng Lồ Rick', tribe: 'Thông Linh', lv: 2, hp: 27, atk: 24, def: 22, role: 'def', c1: '#d97706', c2: '#fef3c7', art: 'beast', skill: { name: 'Phun Lửa Nham Thạch', fx: 'FIRE', val: 20, burn: 6 } },
    { id: 'gooey_dark', uni: 'nintendo', owner: 'kirby', name: 'Chất Nhầy Thân Thiện Gooey', tribe: 'Ác Quỷ', lv: 2, hp: 24, atk: 24, def: 19, role: 'mage', c1: '#1d4ed8', c2: '#f97316', art: 'fiend', skill: { name: 'Tia Hắc Ám Vui Nhộn', fx: 'DARK_MAGIC', val: 20 } },
    { id: 'whispy_woods', uni: 'nintendo', owner: 'kirby', name: 'Cổ Thụ Khổng Lồ Whispy Woods', tribe: 'Thông Linh', lv: 2, hp: 30, atk: 22, def: 26, role: 'def', c1: '#78350f', c2: '#22c55e', art: 'beast', skill: { name: 'Mưa Táo Bão Gió', fx: 'WIND_SPIRAL', val: 20, stun: true } },
    { id: 'king_dedede', uni: 'nintendo', owner: 'kirby', name: 'Quốc Vương Búa Tạ King Dedede', tribe: 'Chiến Binh', lv: 3, hp: 38, atk: 38, def: 26, c1: '#dc2626', c2: '#facc15', art: 'warrior', skill: { name: 'Búa Phản Lực Siêu Nặng', fx: 'FIRE', val: 29, stun: true } },
    { id: 'meta_knight', uni: 'nintendo', owner: 'kirby', name: 'Hiệp Sĩ Mặt Nạ Meta Knight', tribe: 'Chiến Binh', lv: 3, hp: 34, atk: 38, def: 24, fly: true, spd: 2, c1: '#1e3a8a', c2: '#facc15', art: 'warrior', skill: { name: 'Lốc Kiếm Galaxia Mach Tornado', fx: 'WIND_SPIRAL', val: 29 } },
    { id: 'magolor_mage', uni: 'nintendo', owner: 'kirby', name: 'Pháp Sư Không Gian Magolor', tribe: 'Phù Thủy', lv: 3, hp: 33, atk: 36, def: 24, fly: true, role: 'mage', c1: '#2563eb', c2: '#facc15', art: 'mage', skill: { name: 'Hố Đen Thứ Nguyên', fx: 'TELEPORT', val: 28, splash: 10 } },
    { id: 'susie_mech', uni: 'nintendo', owner: 'kirby', name: 'Nữ Tướng Cơ Giới Susie', tribe: 'Phù Thủy', lv: 3, hp: 34, atk: 35, def: 26, fly: true, c1: '#ec4899', c2: '#38bdf8', art: 'mage', skill: { name: 'Pháo Laser Haltmann', fx: 'LIGHT_BEAM', val: 28 } },
    { id: 'galacta_knight', uni: 'nintendo', owner: 'kirby', name: 'Chiến Thần Ngân Hà Galacta Knight', tribe: 'Chiến Binh', lv: 4, hp: 48, atk: 50, def: 34, fly: true, c1: '#db2777', c2: '#fde047', art: 'warrior', skill: { name: 'Kiếm Khí Xé Thời Không', fx: 'LIGHT_BEAM', val: 40, splash: 12 } },
    { id: 'morpho_knight', uni: 'nintendo', owner: 'kirby', name: 'Hiệp Sĩ Bướm Phán Xét Morpho Knight', tribe: 'Ác Quỷ', lv: 4, hp: 47, atk: 49, def: 34, fly: true, c1: '#ea580c', c2: '#facc15', art: 'fiend', skill: { name: 'Sóng Hỏa Bướm Địa Ngục', fx: 'FIRE', val: 39, burn: 10, splash: 12 } },
    { id: 'star_allies_kirby', uni: 'nintendo', owner: 'kirby', name: 'Kirby Siêu Sao Chiến Xa Warp Star', tribe: 'Phù Thủy', lv: 4, hp: 48, atk: 48, def: 36, fly: true, spd: 2, role: 'mage', c1: '#f472b6', c2: '#fde047', art: 'mage', skill: { name: 'Đại Pháo Siêu Sao Cầu Vồng', fx: 'LIGHT_BEAM', val: 39, splash: 14 } }
  ];

  EXCLUSIVE_ROSTER.forEach(addMon);

  // Rebuild EVERY Lord's 15-die deck using ONLY monsters exclusively owned by that Lord (0 cross-Lord overlap!)
  // Strictly sorted ascending by star level (⭐ -> ⭐⭐ -> ⭐⭐⭐ -> ⭐⭐⭐⭐)
  Object.values(CHARS).forEach(charObj => {
    const exclusive = Object.values(DB)
      .filter(m => m.ownerChar === charObj.id)
      .sort((a, b) => {
        if (a.level !== b.level) return a.level - b.level;
        return a.name.localeCompare(b.name, 'vi');
      });
    charObj.defaultDeck = exclusive.slice(0, DECK_SIZE).map(m => m.id);
  });

  // Set STARTER_BASIC_DECK to Yugi's exact 15 exclusive monsters sorted ⭐ -> ⭐⭐⭐⭐
  if (CHARS.yugi && CHARS.yugi.defaultDeck.length === DECK_SIZE) {
    window.DDM_DATA.STARTER_BASIC_DECK.length = 0;
    CHARS.yugi.defaultDeck.forEach(id => window.DDM_DATA.STARTER_BASIC_DECK.push(id));
  }
})();
