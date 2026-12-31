/**
 * Dungeon Dice Monsters v4.0 - Multiverse Database
 * 4 Universes: Yu-Gi-Oh! · Naruto · Dragon Ball · One Piece (Bleach removed)
 * 10 Monster Lords & 57 Iconic Monsters/Items with Character-Specific Signatures
 * Balanced 6-Face Dice Probabilities + Lucky Gacha Wheel Prizes
 */

const UNIVERSES = {
  yugioh: {
    id: 'yugioh',
    name: '🎴 Yu-Gi-Oh!',
    subtitle: 'Vương Quốc Xúc Xắc Ngàn Năm',
    lockedByDefault: false
  },
  naruto: {
    id: 'naruto',
    name: '🍥 Naruto',
    subtitle: 'Nhẫn Giới Thông Linh & Huyết Kế',
    lockedByDefault: true
  },
  dragonball: {
    id: 'dragonball',
    name: '🐉 Dragon Ball',
    subtitle: 'Siêu Chiến Binh Vũ Trụ Saiyan',
    lockedByDefault: true
  },
  onepiece: {
    id: 'onepiece',
    name: '🏴‍☠️ One Piece',
    subtitle: 'Tân Thế Giới Đại Hải Trình',
    lockedByDefault: true
  },
  pokemon: {
    id: 'pokemon',
    name: '⚡ Pokémon',
    subtitle: 'Thế Giới Kanto Gen 1 & Huyền Thoại',
    lockedByDefault: true
  },
  lol: {
    id: 'lol',
    name: '🏆 Liên Minh',
    subtitle: 'Đấu Trường Công Lý · Quỷ Vương Faker',
    lockedByDefault: true
  },
  nintendo: {
    id: 'nintendo',
    name: '🎮 Nintendo',
    subtitle: 'Vương Quốc Nấm · Hyrule · Dream Land',
    lockedByDefault: true
  },
  yaiba: {
    id: 'yaiba',
    name: '⚡ Yaiba',
    subtitle: 'Kiếm Thần Lôi Thần & Ma Kiếm Phong Thần',
    lockedByDefault: true
  },
  conan: {
    id: 'conan',
    name: '🔍 Conan',
    subtitle: 'Thám Tử Lừng Danh · Kaito Kid · Viên Đạn Bạc',
    lockedByDefault: true
  }
};

function formatLevelStars(level) {
  const n = Math.max(1, Math.min(4, Number(level) || 1));
  return '⭐'.repeat(n);
}

const MAX_CREST_CAP = 10;

// Rebalanced 6-face probabilities: prevents repetitive summon-only streaks while keeping authentic level tiers!
const DICE_LV_PROBABILITY = {
  1: { summonFaces: 3, crestFaces: 3, maxMult: 1, label: '⭐: 3 mặt Triệu Hồi (50.0%) · 3 mặt Ấn x1' },
  2: { summonFaces: 2, crestFaces: 4, maxMult: 2, label: '⭐⭐: 2 mặt Triệu Hồi (33.3%) · 4 mặt Ấn (x1–x2)' },
  3: { summonFaces: 2, crestFaces: 4, maxMult: 2, label: '⭐⭐⭐: 2 mặt Triệu Hồi (33.3%) · 4 mặt Ấn (x1–x2)' },
  4: { summonFaces: 1, crestFaces: 5, maxMult: 3, label: '⭐⭐⭐⭐: 1 mặt Triệu Hồi (16.7%) · 5 mặt Ấn khủng (x2–x3)' }
};

const CRESTS = {
  SUMMON: {
    id: 'SUMMON',
    name: 'Triệu Hồi',
    short: 'Sao',
    emoji: '⭐',
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.2)',
    desc: 'Quay ra từ 2 mặt Ngôi Sao cùng Cấp (Lv.1–4) trở lên trong 1 lượt để Khai Mở Xúc Xắc triệu hồi quái thú và lát 6 ô đường hầm!'
  },
  MOVE: {
    id: 'MOVE',
    name: 'Bước Chân',
    short: 'Đi',
    emoji: '👟',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.2)',
    desc: 'Dùng để di chuyển dọc đường hầm (1 ấn/ô, Bay vượt đầu tốn 2 ấn) và là nguyên liệu thi triển các chiêu Tốc Biến / Dịch Chuyển!'
  },
  ATK: {
    id: 'ATK',
    name: 'Thanh Kiếm',
    short: 'Công',
    emoji: '⚔️',
    color: '#f87171',
    bg: 'rgba(248, 113, 113, 0.2)',
    desc: 'Dùng 1 Ấn Kiếm để chọn Đánh Thường cận chiến, hoặc kết hợp với Ấn Phép để tung Tuyệt Kỹ sát thương cao!'
  },
  DEF: {
    id: 'DEF',
    name: 'Tấm Khiên',
    short: 'Thủ',
    emoji: '🛡️',
    color: '#4ade80',
    bg: 'rgba(74, 222, 128, 0.2)',
    desc: 'Dùng 1 Ấn Khiên khi bị đánh để giảm sát thương bằng chỉ số DEF. Nếu DEF > ATK địch, kẻ tấn công bị PHẢN ĐÒN mất máu!'
  },
  MAGIC: {
    id: 'MAGIC',
    name: 'Ma Pháp',
    short: 'Phép',
    emoji: '✨',
    color: '#c084fc',
    bg: 'rgba(192, 132, 252, 0.2)',
    desc: 'Năng lượng cốt lõi để kích hoạt Phép Thuật, Nhẫn Thuật tầm xa, Cường Hóa và Dịch Chuyển Không Gian.'
  },
  TRAP: {
    id: 'TRAP',
    name: 'Cạm Bẫy',
    short: 'Bẫy',
    emoji: '⚡',
    color: '#fb923c',
    bg: 'rgba(251, 146, 60, 0.2)',
    desc: 'Kích hoạt Bẫy Phản Kích khi bị đánh (Ẩn Thân, Thế Thân), vận hành Cổng Không Gian Warp hoặc Ảo Thuật Khóa Chân!'
  }
};

function getCrestSVG(type, mult = 1, level = 1) {
  let icon = '';
  switch (type) {
    case 'SUMMON':
      icon = `
        <polygon points="32,6 39.5,22 57,24.2 44,36.5 47.4,54 32,45.2 16.6,54 20,36.5 7,24.2 24.5,22"
          fill="#fbbf24" stroke="#fffbeb" stroke-width="2.5" stroke-linejoin="round"/>
        <text x="32" y="38" text-anchor="middle" fill="#451a03" font-weight="700" font-size="18" font-family="'Chakra Petch', sans-serif">${level}</text>
      `;
      break;
    case 'ATK':
      icon = `
        <g transform="translate(32,32) rotate(45) translate(-32,-32)">
          <path d="M32 6 L37 16 L35 42 L29 42 L27 16 Z" fill="#f87171" stroke="#fee2e2" stroke-width="2"/>
          <rect x="20" y="41" width="24" height="5" rx="2.5" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.5"/>
          <rect x="29" y="46" width="6" height="10" rx="2" fill="#991b1b" stroke="#fecaca" stroke-width="1.5"/>
          <circle cx="32" cy="57" r="3.5" fill="#fbbf24"/>
        </g>
      `;
      break;
    case 'DEF':
      icon = `
        <path d="M32 7 L52 15 V31 C52 44 42.5 53 32 58 C21.5 53 12 44 12 31 V15 Z"
          fill="#22c55e" stroke="#dcfce7" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M32 13 L45 19 V30.5 C45 40 38.5 47 32 51 C25.5 47 19 40 19 30.5 V19 Z"
          fill="#15803d" stroke="#86efac" stroke-width="1.5"/>
        <path d="M32 18 V46 M22 28 H42" stroke="#dcfce7" stroke-width="2.5" stroke-linecap="round"/>
      `;
      break;
    case 'MOVE':
      icon = `
        <path d="M18 44 L24 22 L35 24 L33 36 L48 39 C51 40 52 44 50 47 L16 47 Z"
          fill="#0ea5e9" stroke="#e0f2fe" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M22 24 C13 21 10 14 16 12 C20 11 23 15 26 19 C22 14 25 8 31 9 C34 10 34 16 31 22 Z"
          fill="#7dd3fc" stroke="#f0f9ff" stroke-width="1.6"/>
        <line x1="14" y1="51" x2="51" y2="51" stroke="#bae6fd" stroke-width="3" stroke-linecap="round"/>
      `;
      break;
    case 'MAGIC':
      icon = `
        <circle cx="32" cy="32" r="21" fill="none" stroke="#d8b4fe" stroke-width="2" stroke-dasharray="4 3"/>
        <polygon points="32,8 38,26 56,32 38,38 32,56 26,38 8,32 26,26"
          fill="#a855f7" stroke="#f3e8ff" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="32" cy="32" r="6" fill="#fae8ff"/>
      `;
      break;
    case 'TRAP':
      icon = `
        <polygon points="36,6 14,34 30,34 25,58 50,27 34,27"
          fill="#f97316" stroke="#ffedd5" stroke-width="2.2" stroke-linejoin="round"/>
      `;
      break;
  }

  const badge = mult > 1
    ? `<g>
        <rect x="37" y="4" width="24" height="17" rx="6" fill="#0f172a" stroke="#fbbf24" stroke-width="1.8"/>
        <text x="49" y="16.5" text-anchor="middle" fill="#fde047" font-size="12" font-weight="700" font-family="'Chakra Petch', sans-serif">x${mult}</text>
       </g>`
    : '';

  return `<svg viewBox="0 0 64 64" class="crest-svg crest-${type.toLowerCase()}">${icon}${badge}</svg>`;
}

function formatSkillCostsText(costsObj) {
  if (!costsObj) return '';
  return Object.entries(costsObj)
    .map(([k, v]) => `${v}${CRESTS[k].emoji}`)
    .join(' + ');
}

function formatSkillCostsHTML(costsObj, haveCrests = null) {
  if (!costsObj) return '';
  return Object.entries(costsObj)
    .map(([k, v]) => {
      const lacking = haveCrests ? ((haveCrests[k] || 0) < v) : false;
      return `<span class="cost-crest-pill ${lacking ? 'lacking' : ''}" title="Cần ${v} Ấn ${CRESTS[k].name}">${getCrestSVG(k, 1, 1)}<b>×${v}</b></span>`;
    })
    .join('');
}

const TRIBE_GROUPS = {
  'Chiến Binh': 'MARTIAL',
  'Nhẫn Giả': 'MARTIAL',
  'Phù Thủy': 'ARCANE',
  'Huyết Kế': 'ARCANE',
  'Rồng': 'BEAST',
  'Bò Sát': 'BEAST',
  'Vĩ Thú': 'BEAST',
  'Thông Linh': 'SPIRIT',
  'Ác Quỷ': 'FIEND',
  'Vật Phẩm': 'NEUTRAL'
};

// 5-Way Pentagon Tribe Counter Cycle (+10 ATK)
const GROUP_BEATS = {
  MARTIAL: 'ARCANE',
  ARCANE: 'BEAST',
  BEAST: 'SPIRIT',
  SPIRIT: 'FIEND',
  FIEND: 'MARTIAL'
};

function getTribeAdvantageBonus(attackerTribe, defenderTribe) {
  const gA = TRIBE_GROUPS[attackerTribe] || 'NEUTRAL';
  const gD = TRIBE_GROUPS[defenderTribe] || 'NEUTRAL';
  if (gA !== 'NEUTRAL' && gD !== 'NEUTRAL' && GROUP_BEATS[gA] === gD) {
    return 10;
  }
  return 0;
}

const CUBE_NETS = [
  { id: 'cross', name: 'Chữ Thập', cells: [[0, 0], [0, -1], [0, 1], [0, 2], [-1, 0], [1, 0]] },
  { id: 't_shape', name: 'Chữ T', cells: [[0, 0], [-1, -1], [0, -1], [1, -1], [0, 1], [0, 2]] },
  { id: 'stairs', name: 'Bậc Thang Z', cells: [[0, 0], [-1, -1], [-1, 0], [0, 1], [1, 1], [1, 2]] },
  { id: 'knight', name: 'Mũi Giáo', cells: [[0, 0], [0, -1], [0, 1], [0, 2], [-1, -1], [1, 2]] },
  { id: 'banner', name: 'Cánh Chim', cells: [[0, 0], [0, -1], [0, 1], [0, 2], [-1, 0], [1, 1]] },
  { id: 'offset_bar', name: 'Song Kiếm', cells: [[0, 0], [-1, -2], [-1, -1], [-1, 0], [0, 1], [0, 2]] },
  { id: 'hook', name: 'Lưỡi Hái', cells: [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 1], [1, 2]] },
  { id: 'step_fork', name: 'Ngã Rẽ', cells: [[0, 0], [0, -1], [0, 1], [-1, -1], [-1, -2], [1, 1]] }
];

/**
 * 10 Monster Lords across 4 Story Universes (Yu-Gi-Oh! · Naruto · Dragon Ball · One Piece)
 */
const CHARACTERS = {
  yugi: {
    id: 'yugi',
    universe: 'yugioh',
    name: 'Yami Yugi',
    title: 'Vua Trò Chơi',
    quote: 'Trái tim của những viên xúc xắc sẽ dẫn lối chiến thắng! Dimension the Dice!',
    themeColor: '#38bdf8',
    masterSkill: {
      id: 'millennium_destiny',
      name: 'Trái Tim Ngàn Năm',
      fxStyle: 'DARK_MAGIC',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Ban phước +2✨ Phép, +2🛡️ Khiên, +1⚔️ Kiếm và hồi +10 HP cho toàn bộ quái thú phe ta!'
    },
    defaultDeck: [
      'kuriboh', 'imp', 'warp_vortex',
      'celtic', 'dark_magician_girl', 'dark_magician_girl', 'blast_orb',
      'gaia', 'buster_blader', 'skull',
      'dark_magician', 'slifer_dragon'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <defs>
          <radialGradient id="yugiGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#a855f7" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#yugiGlow)"/>
        <path d="M18 92 L28 64 L50 72 L72 64 L82 92 Z" fill="#1e1b4b" stroke="#fbbf24" stroke-width="2"/>
        <polygon points="50,6 34,26 10,16 24,42 8,52 28,56 72,56 92,52 76,42 90,16 66,26"
          fill="#111827" stroke="#be123c" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M33 40 Q33 66 50 70 Q67 66 67 40 Z" fill="#fde68a" stroke="#ca8a04" stroke-width="1.5"/>
        <polygon points="37,48 46,50 45,54 38,53" fill="#7e22ce"/>
        <polygon points="63,48 54,50 55,54 62,53" fill="#7e22ce"/>
        <circle cx="42" cy="51.5" r="1.5" fill="#fff"/>
        <circle cx="58" cy="51.5" r="1.5" fill="#fff"/>
        <polygon points="50,20 42,46 47,36 50,49 53,36 58,46" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/>
        <polygon points="34,26 26,48 36,41" fill="#facc15"/>
        <polygon points="66,26 74,48 64,41" fill="#facc15"/>
        <polygon points="41,73 59,73 50,90" fill="#fbbf24" stroke="#fef08a" stroke-width="1.8"/>
        <circle cx="50" cy="79" r="2.5" fill="#451a03"/>
      </svg>
    `
  },

  joey: {
    id: 'joey',
    universe: 'yugioh',
    name: 'Joey Wheeler',
    title: 'Chiến Binh Nhiệt Huyết',
    quote: 'Linh hồn chiến binh không bao giờ bỏ cuộc! Bùng cháy lên đi Rồng Đen Mắt Đỏ!',
    themeColor: '#f59e0b',
    unlockedByDefault: true,
    masterSkill: {
      id: 'joey_lucky_gamble',
      name: 'Vòng Quay May Mắn Của Joey',
      fxStyle: 'FIRE',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Nhận +2⚔️ +2👟 +1⚡ và tăng +10 ATK trong lượt cho toàn đội!'
    },
    defaultDeck: [
      'baby_dragon', 'time_wizard', 'karbonala',
      'flame_swordsman', 'flame_swordsman', 'croco', 'twin_swords',
      'jinzo_psycho', 'jinzo_psycho', 'gaia',
      'red_eyes', 'red_eyes'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(245,158,11,0.25)"/>
        <path d="M18 92 L28 60 L50 72 L72 60 L82 92 Z" fill="#15803d" stroke="#fde047" stroke-width="2"/>
        <path d="M33 38 Q33 65 50 70 Q67 65 67 38 Z" fill="#fed7aa" stroke="#b45309" stroke-width="1.5"/>
        <polygon points="22,44 24,18 38,24 50,10 64,22 78,18 76,44 64,34 50,38 36,34" fill="#facc15" stroke="#b45309" stroke-width="1.6"/>
        <circle cx="41" cy="49" r="3" fill="#78350f"/>
        <circle cx="59" cy="49" r="3" fill="#78350f"/>
        <path d="M42 60 Q50 65 58 60" fill="none" stroke="#9a3412" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `
  },

  mai: {
    id: 'mai',
    universe: 'yugioh',
    name: 'Mai Valentine',
    title: 'Nữ Hoàng Chiến Điểu Harpie',
    quote: 'Trên bầu trời ngục tối này, đôi cánh Harpie của ta là bất khả chiến bại!',
    themeColor: '#ec4899',
    unlockedByDefault: false,
    masterSkill: {
      id: 'mai_harpie_tempest',
      name: 'Vũ Điệu Lốc Xoáy Harpie',
      fxStyle: 'WIND_SPIRAL',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Nhận +3👟 Bước Chân, +2✨ Phép và hồi +10 HP toàn quân!'
    },
    defaultDeck: [
      'harpie_lady', 'harpie_lady', 'kuriboh',
      'amazoness_sword', 'amazoness_sword', 'strike_ninja', 'thunderball',
      'harpie_sisters', 'harpie_sisters', 'mighty_mage',
      'harpie_pet_dragon', 'harpie_pet_dragon'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(236,72,153,0.28)"/>
        <path d="M16 90 Q10 42 32 22 Q50 8 68 22 Q90 42 84 90 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.8"/>
        <path d="M22 92 L32 62 L50 72 L68 62 L78 92 Z" fill="#7e22ce" stroke="#f472b6" stroke-width="2"/>
        <path d="M34 38 Q34 64 50 69 Q66 64 66 38 Z" fill="#ffedd5" stroke="#c2410c" stroke-width="1.4"/>
        <ellipse cx="41" cy="49" rx="3.5" ry="2.8" fill="#9333ea"/>
        <ellipse cx="59" cy="49" rx="3.5" ry="2.8" fill="#9333ea"/>
      </svg>
    `
  },

  duke: {
    id: 'duke',
    universe: 'yugioh',
    name: 'Duke Devlin',
    title: 'Cha Đẻ Cờ Xúc Xắc',
    quote: 'Cổng Không Gian Warp Vortex đã mở! Quỳ gối trước Orgoth đi!',
    themeColor: '#f43f5e',
    masterSkill: {
      id: 'dice_dimension_overdrive',
      name: 'Không Gian Xúc Xắc Bạo Phát',
      fxStyle: 'TELEPORT',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Nhận +2👟 Bước Chân, +2⚔️ Kiếm, +2⚡ Bẫy và tăng vĩnh viễn +10 ATK cho toàn quân trên sân!'
    },
    defaultDeck: [
      'warp_vortex', 'crass_clown', 'crass_clown',
      'strike_ninja', 'twin_swords', 'thunderball', 'blast_orb',
      'orgoth', 'dark_assailant', 'mighty_mage',
      'red_eyes', 'dark_magician'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <defs>
          <radialGradient id="dukeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#dukeGlow)"/>
        <path d="M20 92 L30 64 L50 74 L70 64 L80 92 Z" fill="#1f2937" stroke="#f43f5e" stroke-width="2"/>
        <path d="M33 38 Q33 65 50 70 Q67 65 67 38 Z" fill="#fed7aa" stroke="#9a3412" stroke-width="1.5"/>
        <path d="M31 30 Q50 24 69 30 L68 38 Q50 33 32 38 Z" fill="#dc2626" stroke="#fecaca" stroke-width="1.2"/>
        <polygon points="26,34 50,10 76,28 72,50 64,36 52,58 46,37 32,52"
          fill="#0f172a" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="37,48 45,49 44,53 38,52" fill="#10b981"/>
        <circle cx="41.5" cy="50.5" r="1.4" fill="#fff"/>
        <rect x="66" y="54" width="8" height="8" rx="1.5" fill="#f8fafc" stroke="#0f172a" stroke-width="1.2" transform="rotate(18 70 58)"/>
        <circle cx="70" cy="58" r="1.3" fill="#dc2626"/>
      </svg>
    `
  },

  kaiba: {
    id: 'kaiba',
    universe: 'yugioh',
    name: 'Seto Kaiba',
    title: 'Chủ Tịch KaibaCorp',
    quote: 'Nghiền nát tất cả! Khai hỏa Bạch Quang Hủy Diệt, Rồng Trắng Mắt Xanh!',
    themeColor: '#60a5fa',
    masterSkill: {
      id: 'kaiba_imperial_roar',
      name: 'Bá Khí Chủ Tịch KaibaCorp',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Nhận +3⚔️ Kiếm, +2✨ Phép và phóng sóng xung kích gây 15 sát thương lên toàn bộ quái địch!'
    },
    defaultDeck: [
      'lord_of_d', 'lord_of_d', 'baby_dragon',
      'vorse_raider', 'vorse_raider', 'thunderball', 'croco',
      'gaia', 'buster_blader', 'skull',
      'blue_eyes', 'obelisk_tormentor'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <defs>
          <radialGradient id="kaibaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#kaibaGlow)"/>
        <path d="M16 92 L26 56 L38 52 L50 75 L62 52 L74 56 L84 92 Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="2.2"/>
        <path d="M38 66 L50 92 L62 66 Z" fill="#1e293b"/>
        <path d="M34 37 Q34 64 50 69 Q66 64 66 37 Z" fill="#ffedd5" stroke="#9a3412" stroke-width="1.5"/>
        <polygon points="37,47 46,49 45,52 38,51" fill="#0284c7"/>
        <polygon points="63,47 54,49 55,52 62,51" fill="#0284c7"/>
        <polygon points="28,44 31,20 50,14 69,20 72,44 65,33 56,43 50,31 44,43 35,33"
          fill="#78350f" stroke="#451a03" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>
    `
  },

  marik: {
    id: 'marik',
    universe: 'yugioh',
    name: 'Yami Marik',
    title: 'Chúa Tể Bóng Tối Ngàn Năm',
    quote: 'Bóng tối sẽ nuốt chửng linh hồn ngươi trong biển lửa của Thần Ra!',
    themeColor: '#eab308',
    unlockedByDefault: false,
    masterSkill: {
      id: 'marik_shadow_realm',
      name: 'Trò Chơi Trừng Phạt Bóng Tối',
      fxStyle: 'FIRE',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Thiêu đốt -10 HP lên mọi quái địch và nhận +2✨ +2⚡ +1⚔️!'
    },
    defaultDeck: [
      'viser_des', 'viser_des', 'imp',
      'blast_orb', 'blast_orb', 'thunderball', 'strike_ninja',
      'lava_golem', 'lava_golem', 'skull',
      'winged_dragon_ra', 'winged_dragon_ra'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(234,179,8,0.28)"/>
        <path d="M16 92 L26 58 L50 72 L74 58 L84 92 Z" fill="#3b0764" stroke="#facc15" stroke-width="2.2"/>
        <polygon points="18,46 12,22 28,28 34,8 48,22 54,6 64,24 78,10 74,30 88,24 82,46" fill="#fef08a" stroke="#a16207" stroke-width="1.6"/>
        <path d="M33 38 Q33 65 50 70 Q67 65 67 38 Z" fill="#d97706" stroke="#78350f" stroke-width="1.5"/>
        <circle cx="50" cy="36" r="3" fill="#fde047"/>
        <polygon points="36,48 45,50 44,53 37,52" fill="#fef08a"/>
        <polygon points="64,48 55,50 56,53 63,52" fill="#fef08a"/>
      </svg>
    `
  },

  naruto: {
    id: 'naruto',
    universe: 'naruto',
    name: 'Uzumaki Naruto',
    title: 'Hokage Đệ Thất · Tiên Nhân',
    quote: 'Ta không bao giờ rút lại lời mình đã nói! Đó là Nhẫn Đạo của ta! Lên nào Kurama!',
    themeColor: '#fb923c',
    masterSkill: {
      id: 'baryon_chakra_wave',
      name: 'Chakra Cửu Vĩ Baryon',
      fxStyle: 'FIRE',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Hồi đầy 100% HP, tăng +10 ATK trong lượt cho toàn quân và nhận +2👟 +2✨!'
    },
    defaultDeck: [
      'shadow_clone', 'shadow_clone', 'gamakichi',
      'flying_raijin', 'flying_raijin', 'kakashi_ninja', 'kakashi_ninja',
      'gamabunta', 'sage_naruto', 'jiraiya_sage',
      'kurama', 'might_guy'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <defs>
          <radialGradient id="naruGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f97316" stop-opacity="0.6"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#naruGlow)"/>
        <path d="M16 92 L26 62 L50 72 L74 62 L84 92 Z" fill="#f8fafc" stroke="#ef4444" stroke-width="2.4"/>
        <path d="M32 65 L50 90 L68 65 Z" fill="#ea580c"/>
        <polygon points="22,42 18,24 32,26 30,10 44,22 50,8 56,22 70,10 68,26 82,24 78,42"
          fill="#facc15" stroke="#ca8a04" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M33 38 Q33 65 50 70 Q67 65 67 38 Z" fill="#fed7aa" stroke="#c2410c" stroke-width="1.5"/>
        <rect x="30" y="30" width="40" height="10" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
        <rect x="38" y="32" width="24" height="6" rx="1.5" fill="#cbd5e1"/>
        <circle cx="50" cy="35" r="2" fill="#0f172a"/>
        <ellipse cx="41" cy="49" rx="4.5" ry="3" fill="#fb923c"/>
        <ellipse cx="59" cy="49" rx="4.5" ry="3" fill="#fb923c"/>
        <rect x="39" y="48.2" width="4" height="1.6" fill="#0f172a"/>
        <rect x="57" y="48.2" width="4" height="1.6" fill="#0f172a"/>
        <path d="M34 55 L40 56 M34 59 L40 59 M66 55 L60 56 M66 59 L60 59" stroke="#7c2d12" stroke-width="1.4" stroke-linecap="round"/>
      </svg>
    `
  },

  sasuke: {
    id: 'sasuke',
    universe: 'naruto',
    name: 'Uchiha Sasuke',
    title: 'Luân Hồi Nhãn Rinnegan',
    quote: 'Dưới đôi mắt Rinnegan và ngọn lửa đen Amaterasu, không kẻ nào thoát khỏi tầm ngắm!',
    themeColor: '#a855f7',
    masterSkill: {
      id: 'kirin_heaven_judgment',
      name: 'Lôi Kỳ Lân Kirin Giáng Thế',
      fxStyle: 'LIGHTNING',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Giáng thiên lôi gây 15 sát thương + Trói Chân quái địch gần Chúa Tể nhất và nhận +2✨ +2⚡!'
    },
    defaultDeck: [
      'uchiha_crow', 'uchiha_crow', 'white_snake',
      'chidori_sasuke', 'chidori_sasuke', 'garuda_hawk', 'rinne_portal',
      'manda_snake', 'itachi_uchiha', 'itachi_uchiha',
      'susanoo', 'madara_uchiha'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <defs>
          <radialGradient id="sasuGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#9333ea" stop-opacity="0.6"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#sasuGlow)"/>
        <path d="M16 92 L24 56 L36 52 L50 75 L64 52 L76 56 L84 92 Z" fill="#1e1b4b" stroke="#a855f7" stroke-width="2.2"/>
        <path d="M34 38 Q34 64 50 69 Q66 64 66 38 Z" fill="#ffedd5" stroke="#78350f" stroke-width="1.5"/>
        <circle cx="41" cy="49" r="3.6" fill="#ef4444"/>
        <circle cx="41" cy="49" r="1.3" fill="#000"/>
        <circle cx="59" cy="49" r="3.8" fill="#c084fc" stroke="#581c87" stroke-width="0.9"/>
        <circle cx="59" cy="49" r="1.4" fill="#3b0764"/>
        <polygon points="22,48 16,28 32,22 48,10 68,20 84,28 78,48 66,34 55,52 50,34 36,48"
          fill="#090d16" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>
    `
  },

  goku: {
    id: 'goku',
    universe: 'dragonball',
    name: 'Son Goku',
    title: 'Siêu Saiyan Huyền Thoại',
    quote: 'Cảm nhận Ki của ta đây! KAMEHAMEHA!!',
    themeColor: '#f97316',
    unlockedByDefault: false,
    masterSkill: {
      id: 'goku_ultra_instinct',
      name: 'Bản Năng Vô Cực Bộc Phát',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Nhận +2👟 +2⚔️ +2✨ và tăng +12 ATK toàn đội trong lượt!'
    },
    defaultDeck: [
      'saibaman', 'krillin_ki', 'krillin_ki',
      'piccolo_namek', 'vegeta_prince', 'trunks_sword', 'trunks_sword',
      'gohan_ssj2', 'gohan_ssj2', 'frieza_emperor',
      'ssj_goku', 'broly_legendary'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(249,115,22,0.32)"/>
        <path d="M18 92 L28 60 L50 74 L72 60 L82 92 Z" fill="#ea580c" stroke="#1d4ed8" stroke-width="2.4"/>
        <polygon points="16,44 8,24 28,26 24,8 44,20 52,4 62,20 80,8 74,26 92,24 84,44" fill="#fde047" stroke="#ca8a04" stroke-width="1.8"/>
        <path d="M34 38 Q34 64 50 69 Q66 64 66 38 Z" fill="#fed7aa" stroke="#9a3412" stroke-width="1.5"/>
        <polygon points="37,48 45,49 44,53 38,52" fill="#14b8a6"/>
        <polygon points="63,48 55,49 56,53 62,52" fill="#14b8a6"/>
      </svg>
    `
  },

  luffy: {
    id: 'luffy',
    universe: 'onepiece',
    name: 'Monkey D. Luffy',
    title: 'Tứ Hoàng Mũ Rơm · Gear 5',
    quote: 'Ta sẽ trở thành Vua Hải Tặc! Giương buồm ra khơi nào anh em!',
    themeColor: '#ef4444',
    unlockedByDefault: false,
    masterSkill: {
      id: 'luffy_nika_drums',
      name: 'Nhịp Trống Giải Phóng Gear 5',
      fxStyle: 'LIGHTNING',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Hồi +15 HP toàn quân và nhận +2👟 +2⚔️ +2🛡️!'
    },
    defaultDeck: [
      'chopper_guard', 'nami_zeus', 'nami_zeus',
      'sanji_skywalk', 'sanji_skywalk', 'law_room', 'law_room',
      'zoro_enma', 'ace_firefist', 'ace_firefist',
      'gear5_luffy', 'shanks_redhair'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(239,68,68,0.28)"/>
        <path d="M18 92 L28 60 L50 74 L72 60 L82 92 Z" fill="#dc2626" stroke="#fde047" stroke-width="2.2"/>
        <ellipse cx="50" cy="28" rx="38" ry="10" fill="#facc15" stroke="#a16207" stroke-width="2"/>
        <path d="M26 28 Q50 6 74 28 Z" fill="#fde047" stroke="#a16207" stroke-width="2"/>
        <rect x="27" y="23" width="46" height="5" fill="#dc2626"/>
        <path d="M34 38 Q34 64 50 69 Q66 64 66 38 Z" fill="#fed7aa" stroke="#9a3412" stroke-width="1.5"/>
        <circle cx="41" cy="49" r="3" fill="#0f172a"/>
        <circle cx="59" cy="49" r="3" fill="#0f172a"/>
        <path d="M40 58 Q50 65 60 58" fill="none" stroke="#7c2d12" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `
  },

  ash: {
    id: 'ash',
    universe: 'pokemon',
    name: 'Ash Ketchum',
    title: 'Bậc Thầy Pokémon Kanto',
    quote: 'Tớ chọn cậu đấy, Pikachu! Tiến lên chinh phục đấu trường xúc xắc nào!',
    themeColor: '#facc15',
    unlockedByDefault: false,
    masterSkill: {
      id: 'ash_kanto_thunder',
      name: 'Sấm Sét 10 Triệu Vôn Đồng Điệu',
      fxStyle: 'LIGHTNING',
      desc: 'Kích hoạt 1 lần khi Chúa Tể mất máu (còn ≤2 ❤️): Nhận +2✨ +2👟 +2⚔️ và giáng sét -15 HP + Trói Chân quái địch mạnh nhất!'
    },
    defaultDeck: [
      'pikachu', 'bulbasaur', 'squirtle',
      'gengar', 'snorlax', 'gyarados', 'charmander',
      'charizard', 'dragonite', 'zapdos',
      'articuno', 'mewtwo'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(250,204,21,0.26)"/>
        <path d="M18 92 L28 60 L50 74 L72 60 L82 92 Z" fill="#1d4ed8" stroke="#f8fafc" stroke-width="2.2"/>
        <path d="M42 66 L50 86 L58 66 Z" fill="#f8fafc"/>
        <path d="M33 39 Q33 65 50 70 Q67 65 67 39 Z" fill="#fed7aa" stroke="#9a3412" stroke-width="1.5"/>
        <path d="M24 38 L76 38 Q74 14 50 14 Q26 14 24 38 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.8"/>
        <path d="M36 37 Q50 20 64 37 Z" fill="#f8fafc"/>
        <path d="M44 33 L50 25 L56 33" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M22 38 L82 40 L78 44 L22 42 Z" fill="#b91c1c"/>
        <path d="M26 42 L34 46 L31 53 Z M74 42 L66 46 L69 53 Z" fill="#0f172a"/>
        <circle cx="41" cy="50" r="3" fill="#0f172a"/>
        <circle cx="59" cy="50" r="3" fill="#0f172a"/>
        <path d="M34 55 L39 57 M66 55 L61 57" stroke="#9a3412" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M43 60 Q50 65 57 60" fill="none" stroke="#7c2d12" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `
  },

  kakashi: {
    id: 'kakashi',
    universe: 'naruto',
    name: 'Hatake Kakashi',
    title: 'Ninja Sao Chép · Hokage Đệ Lục',
    quote: 'Kẻ phá luật bị coi là rác rưởi, nhưng kẻ bỏ rơi đồng đội còn tệ hơn cả rác rưởi!',
    themeColor: '#38bdf8',
    unlockedByDefault: false,
    masterSkill: {
      id: 'kakashi_kamui_raikiri',
      name: 'Thần Uy Kamui & Lôi Thiết',
      fxStyle: 'LIGHTNING',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +2✨ +2⚡ +2👟 và giáng Kamui Lôi Thiết -15 HP + Trói Chân kẻ địch mạnh nhất!'
    },
    defaultDeck: [
      'pakkun_dogs', 'pakkun_dogs', 'shadow_clone',
      'kamui_shuriken', 'kamui_shuriken', 'kakashi_ninja', 'flying_raijin',
      'raikiri_clone', 'raikiri_clone', 'gamabunta',
      'dms_kakashi', 'dms_kakashi'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(56,189,248,0.24)"/>
        <path d="M18 92 L28 60 L50 72 L72 60 L82 92 Z" fill="#15803d" stroke="#1e293b" stroke-width="2"/>
        <polygon points="22,42 18,16 38,24 54,8 68,20 84,14 78,42" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.8"/>
        <path d="M33 38 Q33 66 50 70 Q67 66 67 38 Z" fill="#fed7aa"/>
        <path d="M33 52 Q50 56 67 52 L65 69 Q50 73 35 69 Z" fill="#0f172a"/>
        <path d="M30 34 L68 42 L66 49 L30 41 Z" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="42" cy="48" r="3" fill="#0f172a"/>
        <circle cx="58" cy="49" r="3.2" fill="#ef4444"/>
      </svg>
    `
  },

  vegeta: {
    id: 'vegeta',
    universe: 'dragonball',
    name: 'Hoàng Tử Vegeta',
    title: 'Kiêu Hãnh Tộc Chiến Binh Saiyan',
    quote: 'Ta là Hoàng Tử của mọi chiến binh Saiyan! Hứng lấy Final Flash của ta đi!',
    themeColor: '#3b82f6',
    unlockedByDefault: false,
    masterSkill: {
      id: 'vegeta_final_flash',
      name: 'Final Flash Kiêu Hãnh',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3⚔️ +2✨ và phóng Final Flash gây -15 HP lên toàn bộ quái địch!'
    },
    defaultDeck: [
      'saibaman', 'raditz_scouter', 'nappa_saiyan',
      'vegeta_prince', 'vegeta_prince', 'trunks_sword', 'piccolo_namek',
      'majin_vegeta', 'majin_vegeta', 'frieza_emperor',
      'ssbe_vegeta', 'broly_legendary'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(59,130,246,0.28)"/>
        <path d="M18 92 L26 58 L74 58 L82 92 Z" fill="#1d4ed8" stroke="#f8fafc" stroke-width="2.2"/>
        <path d="M26 58 L38 72 L62 72 L74 58 Z" fill="#f8fafc" stroke="#facc15" stroke-width="2"/>
        <polygon points="24,42 28,6 42,24 50,4 58,24 72,6 76,42" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
        <path d="M34 40 Q34 65 50 70 Q66 65 66 40 Z" fill="#fed7aa"/>
        <polygon points="37,48 46,50 45,53 38,52" fill="#0f172a"/>
        <polygon points="63,48 54,50 55,53 62,52" fill="#0f172a"/>
      </svg>
    `
  },

  gohan: {
    id: 'gohan',
    universe: 'dragonball',
    name: 'Son Gohan',
    title: 'Chiến Binh Tiềm Năng · Beast',
    quote: 'Sức mạnh tiềm ẩn bên trong ta đã thức tỉnh! Hãy xem Beast Gohan đây!',
    themeColor: '#a855f7',
    unlockedByDefault: false,
    masterSkill: {
      id: 'gohan_beast_awakening',
      name: 'Thức Tỉnh Quái Thú Beast',
      fxStyle: 'DARK_MAGIC',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Hồi +15 HP, tăng +12 ATK trong lượt cho toàn đội và nhận +2✨ +2⚔️!'
    },
    defaultDeck: [
      'videl_fighter', 'videl_fighter', 'krillin_ki',
      'goten_trunks', 'goten_trunks', 'piccolo_namek', 'trunks_sword',
      'gohan_ssj2', 'ultimate_gohan', 'ultimate_gohan',
      'beast_gohan', 'shenron_dragon'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(168,85,247,0.28)"/>
        <path d="M18 92 L28 60 L50 74 L72 60 L82 92 Z" fill="#6b21a8" stroke="#ef4444" stroke-width="2.2"/>
        <polygon points="20,42 16,12 36,22 48,4 62,20 82,10 78,42" fill="#e2e8f0" stroke="#c084fc" stroke-width="1.8"/>
        <path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#fed7aa"/>
        <circle cx="41" cy="49" r="3" fill="#ef4444"/>
        <circle cx="59" cy="49" r="3" fill="#ef4444"/>
      </svg>
    `
  },

  zoro: {
    id: 'zoro',
    universe: 'onepiece',
    name: 'Roronoa Zoro',
    title: 'Đại Kiếm Sĩ · Tam Kiếm Phái',
    quote: 'Ta sẽ trở thành kiếm sĩ mạnh nhất thế giới! Tam Kiếm Phái — A Tu La!',
    themeColor: '#22c55e',
    unlockedByDefault: false,
    masterSkill: {
      id: 'zoro_king_of_hell',
      name: 'Diêm Vương Tam Kiếm Phái',
      fxStyle: 'WIND_SPIRAL',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3⚔️ +2👟 và tăng vĩnh viễn +10 ATK cho toàn quân trên sân!'
    },
    defaultDeck: [
      'chopper_guard', 'nami_zeus', 'lucky_roux',
      'brook_soul', 'brook_soul', 'sanji_skywalk', 'law_room',
      'zoro_enma', 'zoro_enma', 'king_lunarian',
      'ashura_zoro', 'mihawk_hawk'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(34,197,94,0.25)"/>
        <path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#14532d" stroke="#dc2626" stroke-width="2.2"/>
        <polygon points="24,42 26,16 50,10 74,16 76,42" fill="#22c55e" stroke="#15803d" stroke-width="1.8"/>
        <path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#fed7aa"/>
        <line x1="37" y1="44" x2="45" y2="54" stroke="#991b1b" stroke-width="2"/>
        <circle cx="59" cy="49" r="3" fill="#0f172a"/>
        <line x1="12" y1="80" x2="88" y2="26" stroke="#c084fc" stroke-width="3.2"/>
      </svg>
    `
  },

  shanks: {
    id: 'shanks',
    universe: 'onepiece',
    name: 'Tứ Hoàng Shanks',
    title: 'Thuyền Trưởng Băng Tóc Đỏ',
    quote: 'Hãy nể mặt ta và kết thúc trận chiến này bằng Haki Bá Vương!',
    themeColor: '#dc2626',
    unlockedByDefault: false,
    masterSkill: {
      id: 'shanks_haki_conqueror',
      name: 'Bá Vương Khí Trấn Áp',
      fxStyle: 'DARK_MAGIC',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +2⚔️ +2✨ +2⚡, gây -12 HP & Trói Chân kẻ địch gần Chúa Tể nhất!'
    },
    defaultDeck: [
      'lucky_roux', 'lucky_roux', 'nami_zeus',
      'yasopp_sniper', 'yasopp_sniper', 'law_room', 'brook_soul',
      'benn_beckman', 'benn_beckman', 'ace_firefist',
      'shanks_redhair', 'mihawk_hawk'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(220,38,38,0.28)"/>
        <path d="M16 92 L26 58 L74 58 L84 92 Z" fill="#0f172a" stroke="#ef4444" stroke-width="2.2"/>
        <path d="M24 44 Q24 12 50 12 Q76 12 76 44 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.8"/>
        <path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#fed7aa"/>
        <path d="M37 42 L43 56 M40 42 L46 56 M43 42 L49 56" stroke="#991b1b" stroke-width="1.6"/>
        <circle cx="59" cy="49" r="3" fill="#0f172a"/>
      </svg>
    `
  },

  misty: {
    id: 'misty',
    universe: 'pokemon',
    name: 'Misty (Kasumi)',
    title: 'Thủ Lĩnh Hệ Nước Cerulean',
    quote: 'Sức mạnh của các Pokémon hệ Nước sẽ cuốn phăng mọi đối thủ!',
    themeColor: '#06b6d4',
    unlockedByDefault: false,
    masterSkill: {
      id: 'misty_tidal_surge',
      name: 'Đại Hồng Thủy Cerulean',
      fxStyle: 'WATER',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Hồi +15 HP cho toàn quân, nhận +2✨ +2🛡️ +2👟!'
    },
    defaultDeck: [
      'staryu', 'psyduck', 'squirtle',
      'starmie', 'vaporeon', 'gyarados', 'staryu',
      'lapras', 'lapras', 'articuno',
      'blastoise', 'blastoise'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(6,182,212,0.26)"/>
        <path d="M20 92 L30 60 L70 60 L80 92 Z" fill="#facc15" stroke="#ef4444" stroke-width="2.2"/>
        <path d="M24 42 Q26 14 50 14 Q74 14 76 42 Z" fill="#f97316" stroke="#c2410c" stroke-width="1.8"/>
        <circle cx="76" cy="24" r="10" fill="#f97316" stroke="#c2410c" stroke-width="1.6"/>
        <path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#ffedd5"/>
        <circle cx="41" cy="49" r="3" fill="#0d9488"/>
        <circle cx="59" cy="49" r="3" fill="#0d9488"/>
        <path d="M43 60 Q50 65 57 60" fill="none" stroke="#c2410c" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `
  },

  brock: {
    id: 'brock',
    universe: 'pokemon',
    name: 'Brock (Takeshi)',
    title: 'Thủ Lĩnh Hệ Đá Pewter',
    quote: 'Ý chí kiên định như đá tảng! Hãy thử phá vỡ phòng tuyến của ta xem!',
    themeColor: '#d97706',
    unlockedByDefault: false,
    masterSkill: {
      id: 'brock_iron_fortress',
      name: 'Pháo Đài Đá Tảng Pewter',
      fxStyle: 'FIRE',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3🛡️ +2⚔️ +1✨ và tăng +10 ATK cùng +10 HP cho toàn quân!'
    },
    defaultDeck: [
      'geodude', 'vulpix', 'bulbasaur',
      'onix', 'onix', 'rhydon', 'snorlax',
      'golem_rock', 'aerodactyl', 'moltres',
      'venusaur', 'venusaur'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(217,119,6,0.26)"/>
        <path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#15803d" stroke="#f97316" stroke-width="2.2"/>
        <polygon points="22,42 18,18 36,22 50,10 64,22 82,18 78,42" fill="#451a03" stroke="#1e293b" stroke-width="1.8"/>
        <path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#d97706"/>
        <line x1="36" y1="49" x2="46" y2="49" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="54" y1="49" x2="64" y2="49" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M43 60 Q50 65 57 60" fill="none" stroke="#451a03" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `
  },

  faker: {
    id: 'faker',
    universe: 'lol',
    name: 'Faker (T1)',
    title: 'Quỷ Vương Bất Tử · 5x CKTG',
    quote: 'Mọi con đường đều dẫn về ta! Tốc Biến Outplay — Quỷ Vương nhập cuộc!',
    themeColor: '#ff2a5f',
    unlockedByDefault: false,
    masterSkill: {
      id: 'faker_unkillable_king',
      name: 'Quỷ Vương Tốc Biến Outplay',
      fxStyle: 'DARK_MAGIC',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +2✨ +2👟 +2⚔️ +1⚡, gây -15 HP lên quái địch mạnh nhất & tăng +10 ATK toàn đội!'
    },
    defaultDeck: [
      'ori_ball', 'galio_shield', 'karma_mantra',
      'leblanc_faker', 'ahri_faker', 'ryze_faker', 'leblanc_faker',
      'zed_faker', 'azir_faker', 'sylas_faker',
      't1_faker_ahri', 'skt_zed_shadow'
    ],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(255,42,95,0.28)"/>
        <path d="M16 92 L26 58 L50 72 L74 58 L84 92 Z" fill="#0f172a" stroke="#ff2a5f" stroke-width="2.4"/>
        <path d="M42 66 L50 86 L58 66 Z" fill="#ff2a5f"/>
        <path d="M33 38 Q33 65 50 70 Q67 65 67 38 Z" fill="#ffedd5" stroke="#9a3412" stroke-width="1.4"/>
        <path d="M26 42 Q26 16 50 14 Q74 16 74 42 Q64 28 50 30 Q36 28 26 42 Z" fill="#090d16"/>
        <rect x="35" y="45" width="12" height="8" rx="3" fill="none" stroke="#ffd166" stroke-width="2"/>
        <rect x="53" y="45" width="12" height="8" rx="3" fill="none" stroke="#ffd166" stroke-width="2"/>
        <line x1="47" y1="49" x2="53" y2="49" stroke="#ffd166" stroke-width="2"/>
        <circle cx="41" cy="49" r="2.2" fill="#0f172a"/>
        <circle cx="59" cy="49" r="2.2" fill="#0f172a"/>
        <path d="M44 60 Q50 63 56 60" fill="none" stroke="#9a3412" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    `
  },

  levi: {
    id: 'levi',
    universe: 'lol',
    name: 'Levi (GAM)',
    title: 'Thần Rừng VCS · Đội Trưởng Huyền Thoại',
    quote: 'Khu rừng này thuộc về GAM! Cú Đá Nộ Long Cước — Không lối thoát!',
    themeColor: '#facc15',
    unlockedByDefault: false,
    masterSkill: {
      id: 'levi_jungle_king',
      name: 'Nộ Long Cước Khai Rừng',
      fxStyle: 'WIND_SPIRAL',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3👟 +2⚔️ +1⚡, đẩy choáng & gây -14 HP lên quái địch mạnh nhất!'
    },
    defaultDeck: [],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(250,204,21,0.28)"/>
        <path d="M16 92 L26 58 L50 72 L74 58 L84 92 Z" fill="#0f172a" stroke="#facc15" stroke-width="2.4"/>
        <path d="M40 66 L50 86 L60 66 Z" fill="#facc15"/>
        <path d="M33 38 Q33 65 50 70 Q67 65 67 38 Z" fill="#ffedd5" stroke="#92400e" stroke-width="1.4"/>
        <path d="M26 42 Q26 16 50 14 Q74 16 74 42 Q64 26 50 28 Q36 26 26 42 Z" fill="#1e293b"/>
        <rect x="35" y="45" width="12" height="7" rx="2.5" fill="none" stroke="#facc15" stroke-width="2"/>
        <rect x="53" y="45" width="12" height="7" rx="2.5" fill="none" stroke="#facc15" stroke-width="2"/>
        <circle cx="41" cy="48.5" r="2.1" fill="#0f172a"/>
        <circle cx="59" cy="48.5" r="2.1" fill="#0f172a"/>
      </svg>
    `
  },

  uzi: {
    id: 'uzi',
    universe: 'lol',
    name: 'Uzi (RNG)',
    title: 'Thần Xạ Thủ · Hall of Legends',
    quote: 'Bảo kê ta đi — Vayne trong tay ta sẽ quét sạch cả đội hình địch!',
    themeColor: '#f59e0b',
    unlockedByDefault: false,
    masterSkill: {
      id: 'uzi_hall_of_legends',
      name: 'Thời Khắc Huyền Thoại (Hypercarry)',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3⚔️ +2✨ +1👟 +1🛡️, hồi +12 HP cho quái đồng minh yếu nhất & tăng +10 ATK toàn đội!'
    },
    defaultDeck: [],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(245,158,11,0.28)"/>
        <path d="M16 92 L26 58 L50 72 L74 58 L84 92 Z" fill="#451a03" stroke="#fbbf24" stroke-width="2.4"/>
        <path d="M40 66 L50 86 L60 66 Z" fill="#f59e0b"/>
        <path d="M32 39 Q32 66 50 71 Q68 66 68 39 Z" fill="#ffedd5" stroke="#92400e" stroke-width="1.4"/>
        <path d="M26 42 Q26 17 50 15 Q74 17 74 42 Q63 29 50 30 Q37 29 26 42 Z" fill="#1c1917"/>
        <circle cx="41" cy="49" r="2.6" fill="#0f172a"/>
        <circle cx="59" cy="49" r="2.6" fill="#0f172a"/>
        <path d="M43 60 Q50 64 57 60" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `
  },

  mario: {
    id: 'mario',
    universe: 'nintendo',
    name: 'Mario',
    title: 'Anh Hùng Vương Quốc Nấm',
    quote: 'It\'s-a me, Mario! Nhảy lên nào — sức mạnh Ngôi Sao Bất Tử sẽ mở đường chiến thắng!',
    themeColor: '#ef4444',
    unlockedByDefault: false,
    masterSkill: {
      id: 'mario_super_star',
      name: 'Siêu Sao Bất Tử (Super Star)',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +2👟 +2⚔️ +2🛡️, Hồi +15 HP & Tăng +10 ATK toàn quân trong lượt!'
    },
    defaultDeck: [],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(239,68,68,0.26)"/>
        <path d="M18 92 L28 60 L72 60 L82 92 Z" fill="#1d4ed8" stroke="#facc15" stroke-width="2.2"/>
        <circle cx="38" cy="72" r="4" fill="#facc15"/>
        <circle cx="62" cy="72" r="4" fill="#facc15"/>
        <path d="M32 42 Q32 68 50 72 Q68 68 68 42 Z" fill="#fed7aa" stroke="#9a3412" stroke-width="1.4"/>
        <path d="M22 40 Q24 14 50 14 Q76 14 78 40 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <path d="M20 40 Q50 32 80 40 L76 45 Q50 38 24 45 Z" fill="#dc2626"/>
        <circle cx="50" cy="27" r="8" fill="#ffffff"/>
        <text x="50" y="31" text-anchor="middle" fill="#ef4444" font-size="11" font-weight="800">M</text>
        <circle cx="41" cy="50" r="3" fill="#1d4ed8"/>
        <circle cx="59" cy="50" r="3" fill="#1d4ed8"/>
        <ellipse cx="50" cy="56" rx="5.5" ry="4" fill="#fdba74"/>
        <path d="M36 60 Q43 65 50 61 Q57 65 64 60 Q58 67 50 64 Q42 67 36 60 Z" fill="#451a03"/>
      </svg>
    `
  },

  link: {
    id: 'link',
    universe: 'nintendo',
    name: 'Link',
    title: 'Dũng Sĩ Kiếm Thánh Hyrule',
    quote: 'Thanh Master Sword và Tam Giác Triforce sẽ thanh tẩy mọi bóng tối trong ngục tối!',
    themeColor: '#10b981',
    unlockedByDefault: false,
    masterSkill: {
      id: 'link_triforce_courage',
      name: 'Thánh Quang Triforce Dũng Cảm',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3⚔️ +2✨ +1🛡️, Tăng vĩnh viễn +10 ATK toàn quân & -12 HP quái địch mạnh nhất!'
    },
    defaultDeck: [],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(16,185,129,0.26)"/>
        <path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#059669" stroke="#ffd166" stroke-width="2.2"/>
        <polygon points="50,65 42,79 58,79" fill="none" stroke="#ffd166" stroke-width="2"/>
        <path d="M33 40 Q33 66 50 70 Q67 66 67 40 Z" fill="#ffedd5" stroke="#92400e" stroke-width="1.3"/>
        <polygon points="24,44 33,44 33,52" fill="#ffedd5"/>
        <polygon points="76,44 67,44 67,52" fill="#ffedd5"/>
        <path d="M24 38 L50 10 L76 38 Z" fill="#10b981" stroke="#047857" stroke-width="2"/>
        <path d="M28 40 Q40 26 50 34 Q60 26 72 40 L68 48 Q50 38 32 48 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>
        <circle cx="41" cy="50" r="3" fill="#0284c7"/>
        <circle cx="59" cy="50" r="3" fill="#0284c7"/>
        <path d="M44 61 Q50 64 56 61" fill="none" stroke="#92400e" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    `
  },

  kirby: {
    id: 'kirby',
    universe: 'nintendo',
    name: 'Kirby',
    title: 'Chiến Binh Ngôi Sao Dream Land',
    quote: 'Poyo! Hãy cẩn thận — ta sẽ nuốt chửng mọi kỹ năng và biến chúng thành sức mạnh vô hạn!',
    themeColor: '#f472b6',
    unlockedByDefault: false,
    masterSkill: {
      id: 'kirby_hypernova',
      name: 'Siêu Tân Tinh Hypernova',
      fxStyle: 'WIND_SPIRAL',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +2✨ +2👟 +2⚡, Giáng -15 HP toàn bộ quái địch & Hồi +10 HP toàn quân!'
    },
    defaultDeck: [],
    svg: `
      <svg viewBox="0 0 100 100" class="lord-svg">
        <circle cx="50" cy="50" r="46" fill="rgba(244,114,182,0.26)"/>
        <polygon points="50,10 56,24 72,24 59,33 64,48 50,39 36,48 41,33 28,24 44,24" fill="#fde047" opacity="0.35"/>
        <ellipse cx="36" cy="80" rx="13" ry="7" fill="#dc2626" stroke="#991b1b" stroke-width="1.8"/>
        <ellipse cx="64" cy="80" rx="13" ry="7" fill="#dc2626" stroke="#991b1b" stroke-width="1.8"/>
        <ellipse cx="22" cy="54" rx="10" ry="7" fill="#f9a8d4" stroke="#ec4899" stroke-width="1.8"/>
        <ellipse cx="78" cy="54" rx="10" ry="7" fill="#f9a8d4" stroke="#ec4899" stroke-width="1.8"/>
        <circle cx="50" cy="54" r="27" fill="#f9a8d4" stroke="#ec4899" stroke-width="2.4"/>
        <ellipse cx="41" cy="48" rx="3.4" ry="7" fill="#1e3a8a"/>
        <ellipse cx="59" cy="48" rx="3.4" ry="7" fill="#1e3a8a"/>
        <circle cx="41" cy="44" r="2" fill="#ffffff"/>
        <circle cx="59" cy="44" r="2" fill="#ffffff"/>
        <ellipse cx="32" cy="56" rx="5" ry="2.8" fill="#f43f5e" opacity="0.65"/>
        <ellipse cx="68" cy="56" rx="5" ry="2.8" fill="#f43f5e" opacity="0.65"/>
        <path d="M46 58 Q50 64 54 58" fill="#be123c" stroke="#9f1239" stroke-width="1.4"/>
      </svg>
    `
  },

  yaiba: {
    id: 'yaiba',
    universe: 'yaiba',
    name: 'Kurogane Yaiba',
    title: 'Kiếm Thần Lôi Thần',
    quote: 'Ta là võ sĩ samurai Kurogane Yaiba! Lôi Thần Kiếm — Bộc Lôi Trảm!',
    themeColor: '#38bdf8',
    unlockedByDefault: false,
    masterSkill: {
      id: 'yaiba_thunder_god',
      name: 'Lôi Thần Kiếm Bạo Liệt',
      fxStyle: 'LIGHTNING',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3👟 +2⚔️ +2✨, Tăng +10 ATK toàn quân & giáng -15 HP quái địch mạnh nhất!'
    },
    defaultDeck: [],
    svg: `<svg viewBox="0 0 100 100" class="lord-svg"><circle cx="50" cy="50" r="46" fill="rgba(56,189,248,0.28)"/><path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#1e3a8a" stroke="#facc15" stroke-width="2.4"/><path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#ffedd5"/><polygon points="22,42 16,18 36,24 50,8 64,24 84,18 78,42" fill="#0f172a"/><circle cx="42" cy="50" r="3" fill="#0f172a"/><circle cx="58" cy="50" r="3" fill="#0f172a"/></svg>`
  },

  onimaru: {
    id: 'onimaru',
    universe: 'yaiba',
    name: 'Onimaru Takeshi',
    title: 'Quỷ Vương · Ma Kiếm Phong Thần',
    quote: 'Kẻ thống trị thế giới này phải là ta! Phong Thần Ma Kiếm — Cuồng Phong Diệt Thế!',
    themeColor: '#a855f7',
    unlockedByDefault: false,
    masterSkill: {
      id: 'onimaru_wind_god',
      name: 'Phong Thần Ma Kiếm Bão Tố',
      fxStyle: 'WIND_SPIRAL',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +2⚔️ +2✨ +2⚡, Chấn động gió lốc -15 HP toàn bộ quái địch & Trói Chân địch áp sát nhất!'
    },
    defaultDeck: [],
    svg: `<svg viewBox="0 0 100 100" class="lord-svg"><circle cx="50" cy="50" r="46" fill="rgba(168,85,247,0.3)"/><path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#312e81" stroke="#34d399" stroke-width="2.4"/><path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#e2e8f0"/><polygon points="30,28 18,6 42,20 M70,28 82,6 58,20" fill="#fde047"/><circle cx="42" cy="50" r="3" fill="#ef4444"/><circle cx="58" cy="50" r="3" fill="#ef4444"/></svg>`
  },

  kojiro: {
    id: 'kojiro',
    universe: 'yaiba',
    name: 'Sasaki Kojiro',
    title: 'Kiếm Hào Trường Vĩ',
    quote: 'Lưỡi kiếm Monohoshizao của ta dài vô tận! Yên Vẫn (Tsubame Gaeshi)!',
    themeColor: '#f43f5e',
    unlockedByDefault: false,
    masterSkill: {
      id: 'kojiro_monohoshizao',
      name: 'Ma Kiếm Trường Vĩ',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3⚔️ +2👟 +1🛡️, Tăng vĩnh viễn +10 ATK toàn quân & Hồi +10 HP!'
    },
    defaultDeck: [],
    svg: `<svg viewBox="0 0 100 100" class="lord-svg"><circle cx="50" cy="50" r="46" fill="rgba(244,63,94,0.28)"/><path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#9f1239" stroke="#fde047" stroke-width="2.4"/><path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#ffedd5"/><path d="M26 44 Q26 16 50 14 Q74 16 74 44 Z" fill="#1e293b"/><circle cx="42" cy="50" r="3" fill="#0f172a"/><circle cx="58" cy="50" r="3" fill="#0f172a"/></svg>`
  },

  conan: {
    id: 'conan',
    universe: 'conan',
    name: 'Edogawa Conan',
    title: 'Thám Tử Lừng Danh',
    quote: 'Sự thật luôn chỉ có một! Với trí tuệ này, mọi cạm bẫy đều bị phá giải!',
    themeColor: '#2563eb',
    unlockedByDefault: false,
    masterSkill: {
      id: 'conan_power_kick',
      name: 'Cú Sút Giày Tăng Lực',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +2✨ +2👟 +2⚔️, Sút bóng định vị -15 HP & Trói Chân quái địch mạnh nhất!'
    },
    defaultDeck: [],
    svg: `<svg viewBox="0 0 100 100" class="lord-svg"><circle cx="50" cy="50" r="46" fill="rgba(37,99,235,0.28)"/><path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#1d4ed8" stroke="#ef4444" stroke-width="2.4"/><path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#ffedd5"/><circle cx="42" cy="50" r="7" fill="none" stroke="#1e293b" stroke-width="2"/><circle cx="58" cy="50" r="7" fill="none" stroke="#1e293b" stroke-width="2"/></svg>`
  },

  kaito_kid: {
    id: 'kaito_kid',
    universe: 'conan',
    name: 'Kaito Kid (1412)',
    title: 'Siêu Đạo Chích Ánh Trăng',
    quote: 'Ladies and Gentlemen! Đêm nay dưới ánh trăng, ta sẽ lấy đi chiến thắng của ngươi!',
    themeColor: '#e2e8f0',
    unlockedByDefault: false,
    masterSkill: {
      id: 'kid_moonlight_miracle',
      name: 'Ảo Thuật Ánh Trăng Trắng',
      fxStyle: 'TELEPORT',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3👟 +2⚡ +2✨, Hồi +15 HP toàn quân & Tăng +10 ATK trong lượt!'
    },
    defaultDeck: [],
    svg: `<svg viewBox="0 0 100 100" class="lord-svg"><circle cx="50" cy="50" r="46" fill="rgba(226,232,240,0.26)"/><path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="2.4"/><rect x="30" y="10" width="40" height="26" fill="#f8fafc" stroke="#2563eb" stroke-width="2"/><path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#ffedd5"/></svg>`
  },

  akai: {
    id: 'akai',
    universe: 'conan',
    name: 'Akai Shuichi',
    title: 'Viên Đạn Bạc FBI',
    quote: 'Sợ hãi là điều vô nghĩa trước viên đạn bạc bắn xuyên bóng tối!',
    themeColor: '#f43f5e',
    unlockedByDefault: false,
    masterSkill: {
      id: 'akai_silver_bullet',
      name: 'Phát Bắn Xuyên Tâm 700 Yard',
      fxStyle: 'LIGHT_BEAM',
      desc: 'Kích hoạt 1 lần khi còn ≤2 ❤️: Nhận +3⚔️ +2✨ +1⚡, Bắn tỉa -18 HP & Bỏng lên quái địch mạnh nhất!'
    },
    defaultDeck: [],
    svg: `<svg viewBox="0 0 100 100" class="lord-svg"><circle cx="50" cy="50" r="46" fill="rgba(244,63,94,0.28)"/><path d="M18 92 L28 58 L72 58 L82 92 Z" fill="#0f172a" stroke="#ef4444" stroke-width="2.4"/><path d="M26 36 Q26 14 50 14 Q74 14 74 36 Z" fill="#1e293b"/><path d="M34 38 Q34 65 50 70 Q66 65 66 38 Z" fill="#ffedd5"/></svg>`
  }
};

/**
 * 57 Iconic Monsters, Ninjas & Items across 4 Universes (Yu-Gi-Oh!, Naruto, Dragon Ball, One Piece)
 * Rebalanced 6-face ratios:
 * - Lv.1: 3x SUMMON (50%) + 3x Crest (x1)
 * - Lv.2: 2x SUMMON (33.3%) + 4x Crest (x1-x2)
 * - Lv.3: 2x SUMMON (33.3%) + 4x Crest (x1-x2)
 * - Lv.4: 1x SUMMON (16.7%) + 5x Crest (x2-x3)
 */
const MONSTER_DB = {
  // ======================= YU-GI-OH! UNIVERSE (Yugi, Joey, Mai, Duke, Kaiba, Marik) =======================
  kuriboh: {
    id: 'kuriboh', universe: 'yugioh', ownerChar: 'yugi', name: 'Kuriboh Có Cánh', tribe: 'Ác Quỷ', level: 1,
    hp: 10, atk: 10, def: 10, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Mở đường hầm sớm, bảo hộ tốt.',
    trap: { name: 'Lá Chắn Lông Xù', cost: 1, type: 'ABSORB', value: 20, desc: 'Tốn 1⚡ khi bị đánh: Hấp thụ giảm 20 sát thương nhận vào!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 38 Q4 24 16 18 Q24 24 24 34 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><path d="M64 38 Q76 24 64 18 Q56 24 56 34 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><circle cx="40" cy="44" r="21" fill="#92400e" stroke="#f59e0b" stroke-width="2.5"/><ellipse cx="33" cy="40" rx="4" ry="6" fill="#fef08a"/><ellipse cx="47" cy="40" rx="4" ry="6" fill="#fef08a"/><circle cx="33" cy="41" r="2" fill="#1e1b4b"/><circle cx="47" cy="41" r="2" fill="#1e1b4b"/><path d="M30 62 L26 70 M35 63 L34 71 M45 63 L46 71 M50 62 L54 70" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/></svg>`
  },
  imp: {
    id: 'imp', universe: 'yugioh', ownerChar: 'yugi', name: 'Tiểu Quỷ Sừng Đỏ', tribe: 'Ác Quỷ', level: 1,
    hp: 15, atk: 15, def: 10, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }, { type: 'MAGIC', mult: 1 }
    ],
    onSummonCrest: { type: 'MOVE', amount: 1 },
    passiveDesc: 'Xuất hiện tặng ngay +1👟 Bước Chân.',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 46 L8 32 L24 36 Z" fill="#4c1d95" stroke="#a78bfa" stroke-width="1.8"/><path d="M62 46 L72 32 L56 36 Z" fill="#4c1d95" stroke="#a78bfa" stroke-width="1.8"/><circle cx="40" cy="46" r="19" fill="#581c87" stroke="#c084fc" stroke-width="2.4"/><polygon points="35,29 40,10 45,29" fill="#ef4444" stroke="#fecaca" stroke-width="1.8"/><polygon points="28,42 36,45 30,49" fill="#fde047"/><polygon points="52,42 44,45 50,49" fill="#fde047"/><path d="M32 55 Q40 60 48 55" fill="none" stroke="#fca5a5" stroke-width="2.5" stroke-linecap="round"/></svg>`
  },
  warp_vortex: {
    id: 'warp_vortex', universe: 'yugioh', ownerChar: 'duke', name: 'Cổng Xoáy Warp Vortex', tribe: 'Vật Phẩm', level: 1,
    hp: 15, atk: 0, def: 15, flying: false, speed: 0, isItem: true,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Cổng không gian chuẩn truyện Duke Devlin: Kéo đồng minh dịch chuyển xuyên bản đồ!',
    magic: { name: 'Triệu Tập Xuyên Không', costs: { TRAP: 1, MOVE: 1 }, cooldown: 1, shape: 'DIAMOND', range: 5, targetType: 'ALLY_WARP', fxStyle: 'TELEPORT', desc: 'Cần 1⚡ + 1👟: Chọn 1 đồng minh trong tầm 5 ô, dịch chuyển tức thời họ tới sát cạnh Cổng Warp này!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="30" fill="#0f172a" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4"/><circle cx="40" cy="40" r="21" fill="none" stroke="#a855f7" stroke-width="3.5" stroke-dasharray="10 5"/><circle cx="40" cy="40" r="12" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/><circle cx="40" cy="40" r="5" fill="#fff"/></svg>`
  },
  baby_dragon: {
    id: 'baby_dragon', universe: 'yugioh', ownerChar: 'joey', name: 'Rồng Con Lửa Nhỏ', tribe: 'Rồng', level: 1,
    hp: 15, atk: 15, def: 10, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Bay vượt qua đầu quái thú khác (tốn 2👟).',
    magic: { name: 'Đốm Lửa Nhỏ', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 10, fxStyle: 'FIRE', desc: 'Cần 1✨: Phun cầu lửa gây 10 sát thương trong bán kính 2 ô.' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 42 L6 24 L27 32 Z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.8"/><path d="M64 42 L74 24 L53 32 Z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.8"/><ellipse cx="40" cy="48" rx="18" ry="17" fill="#f59e0b" stroke="#fef08a" stroke-width="2.2"/><circle cx="40" cy="30" r="14" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/><polygon points="32,18 28,9 37,16" fill="#dc2626"/><polygon points="48,18 52,9 43,16" fill="#dc2626"/><circle cx="35" cy="29" r="3" fill="#0f172a"/><circle cx="45" cy="29" r="3" fill="#0f172a"/><ellipse cx="40" cy="50" rx="10" ry="9" fill="#fef3c7"/></svg>`
  },
  karbonala: {
    id: 'karbonala', universe: 'yugioh', ownerChar: 'joey', name: 'Chiến Binh Giáp Sắt', tribe: 'Chiến Binh', level: 1,
    hp: 15, atk: 15, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Chiến binh tiên phong giữ tuyến đầu ổn định.',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 64 L26 42 L54 42 L58 64 Z" fill="#334155" stroke="#94a3b8" stroke-width="2"/><path d="M26 38 C26 20 54 20 54 38 L52 46 L28 46 Z" fill="#64748b" stroke="#e2e8f0" stroke-width="2.2"/><rect x="31" y="32" width="18" height="6" rx="2" fill="#0f172a"/><circle cx="36" cy="35" r="2" fill="#38bdf8"/><circle cx="44" cy="35" r="2" fill="#38bdf8"/><polygon points="40,10 35,23 45,23" fill="#ef4444"/><line x1="62" y1="58" x2="68" y2="18" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/></svg>`
  },
  time_wizard: {
    id: 'time_wizard', universe: 'yugioh', ownerChar: 'joey', name: 'Phù Thủy Thời Gian', tribe: 'Phù Thủy', level: 1,
    hp: 15, atk: 12, def: 12, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Quân bài tủ của Joey: Đóng băng dòng thời gian kẻ địch!',
    magic: { name: 'Vòng Quay Thời Không', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 10, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚡ (Hồi 1 lượt): Gây 10 sát thương tầm 2 ô và Trói Chân khóa di chuyển 1 lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="42" r="22" fill="#facc15" stroke="#92400e" stroke-width="3"/><circle cx="40" cy="42" r="16" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.5"/><line x1="40" y1="42" x2="40" y2="30" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/><line x1="40" y1="42" x2="50" y2="45" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/><path d="M22 24 L40 8 L58 24 Z" fill="#2563eb" stroke="#93c5fd" stroke-width="1.8"/></svg>`
  },
  harpie_lady: {
    id: 'harpie_lady', universe: 'yugioh', ownerChar: 'mai', name: 'Nữ Chiến Điểu Harpie', tribe: 'Chiến Binh', level: 1,
    hp: 15, atk: 16, def: 10, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }, { type: 'MAGIC', mult: 1 }
    ],
    passiveDesc: 'Chiến điểu đặc trưng của Mai Valentine: Bay vượt đầu đối thủ!',
    magic: { name: 'Móng Vuốt Phong Bạo', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 10, fxStyle: 'WIND_SPIRAL', desc: 'Cần 1✨: Xoáy lốc gây 10 sát thương tầm 2 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="36,42 6,16 14,50" fill="#a855f7" stroke="#f0abfc" stroke-width="2"/><polygon points="44,42 74,16 66,50" fill="#a855f7" stroke="#f0abfc" stroke-width="2"/><path d="M26 66 L32 40 L48 40 L54 66 Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/><circle cx="40" cy="30" r="11" fill="#fed7aa"/><path d="M28 24 Q40 10 52 24" fill="#d946ef"/></svg>`
  },
  crass_clown: {
    id: 'crass_clown', universe: 'yugioh', ownerChar: 'duke', name: 'Hề Ma Quái Crass Clown', tribe: 'Ác Quỷ', level: 1,
    hp: 15, atk: 14, def: 14, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'TRAP', mult: 1 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Quái thú đặc trưng manga DDM của Duke Devlin!',
    magic: { name: 'Ảo Thuật Xúc Xắc Khóa Chân', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 9, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚡ (Hồi 1 lượt): Tung bài hề gây 9 sát thương và Trói Chân kẻ địch 1 lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 66 L28 42 L52 42 L60 66 Z" fill="#7e22ce" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="34" r="13" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/><polygon points="24,26 12,12 34,20" fill="#ef4444"/><polygon points="56,26 68,12 46,20" fill="#3b82f6"/><circle cx="35" cy="33" r="2.2" fill="#0f172a"/><circle cx="45" cy="33" r="2.2" fill="#0f172a"/><circle cx="40" cy="38" r="2.5" fill="#ef4444"/></svg>`
  },
  lord_of_d: {
    id: 'lord_of_d', universe: 'yugioh', ownerChar: 'kaiba', name: 'Chúa Tể Rồng Lord of D.', tribe: 'Phù Thủy', level: 1,
    hp: 15, atk: 15, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    onSummonCrest: { type: 'MAGIC', amount: 1 },
    passiveDesc: 'Tiên phong của Kaiba: Khi xuất hiện tặng ngay +1✨ Ma Pháp!',
    trap: { name: 'Sáo Triệu Long Hộ Thân', cost: 1, type: 'ABSORB', value: 20, desc: 'Tốn 1⚡ khi bị đánh: Triệu hồi khiên rồng giảm 20 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2.2"/><polygon points="24,34 40,8 56,34" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/><circle cx="40" cy="36" r="10" fill="#ffedd5"/><line x1="62" y1="64" x2="66" y2="18" stroke="#fde047" stroke-width="3.2" stroke-linecap="round"/></svg>`
  },
  viser_des: {
    id: 'viser_des', universe: 'yugioh', ownerChar: 'marik', name: 'Ác Ma Xiềng Xích Viser Des', tribe: 'Ác Quỷ', level: 1,
    hp: 16, atk: 14, def: 14, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'TRAP', mult: 1 }, { type: 'MAGIC', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Cận vệ bóng tối của Yami Marik.',
    magic: { name: 'Xiềng Xích Bóng Tối', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 9, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚡ (Hồi 1 lượt): Trói xích gây 9 sát thương và khóa chân mục tiêu 1 lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="21" fill="#312e81" stroke="#facc15" stroke-width="2.5"/><path d="M18 28 L62 52 M62 28 L18 52" stroke="#94a3b8" stroke-width="3.5"/><circle cx="34" cy="38" r="3" fill="#ef4444"/><circle cx="46" cy="38" r="3" fill="#ef4444"/></svg>`
  },
  celtic: {
    id: 'celtic', universe: 'yugioh', ownerChar: 'yugi', name: 'Kiếm Sĩ Tinh Linh', tribe: 'Chiến Binh', level: 2,
    hp: 20, atk: 20, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Thánh Kiếm Tinh Linh', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'SELF', range: 0, targetType: 'SELF', type: 'BUFF_ATK', value: 15, fxStyle: 'BUFF', desc: 'Cần 1✨ + 1⚔️ (Hồi 1 lượt): Cường hóa Thánh Kiếm tăng +15 ATK trong lượt này!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 66 L28 44 L52 44 L60 66 Z" fill="#15803d" stroke="#86efac" stroke-width="2"/><polygon points="16,36 28,34 26,42" fill="#fde68a"/><polygon points="64,36 52,34 54,42" fill="#fde68a"/><circle cx="40" cy="37" r="13" fill="#fde68a" stroke="#ca8a04" stroke-width="1.6"/><path d="M26 33 L40 12 L54 33 Z" fill="#16a34a" stroke="#bbf7d0" stroke-width="2"/><circle cx="40" cy="27" r="3" fill="#ef4444"/><line x1="64" y1="62" x2="70" y2="16" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/><line x1="59" y1="48" x2="71" y2="50" stroke="#fbbf24" stroke-width="3"/></svg>`
  },
  dark_magician_girl: {
    id: 'dark_magician_girl', universe: 'yugioh', ownerChar: 'yugi', name: 'Nữ Phù Thủy Áo Đen', tribe: 'Phù Thủy', level: 2,
    hp: 22, atk: 22, def: 16, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Đệ tử chân truyền của Yami Yugi với sức mạnh Ma Pháp linh hoạt!',
    magic: { name: 'Hắc Ma Đạo Bùng Nổ', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 18, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚔️ (Hồi 1 lượt): Phóng cầu ma pháp hồng gây 18 sát thương tầm 2 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 42 L52 42 L60 68 Z" fill="#2563eb" stroke="#f472b6" stroke-width="2.2"/><circle cx="40" cy="36" r="11" fill="#ffedd5"/><polygon points="20,30 40,6 60,30" fill="#ec4899" stroke="#fde047" stroke-width="2"/><line x1="62" y1="66" x2="68" y2="16" stroke="#fde047" stroke-width="3"/><circle cx="68" cy="16" r="5" fill="#f472b6"/></svg>`
  },
  flame_swordsman: {
    id: 'flame_swordsman', universe: 'yugioh', ownerChar: 'joey', name: 'Kiếm Sĩ Lửa Flame Swordsman', tribe: 'Chiến Binh', level: 2,
    hp: 22, atk: 24, def: 16, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Chiến binh lửa biểu tượng của Joey Wheeler!',
    magic: { name: 'Hỏa Kiếm Liên Trảm', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 18, burn: 5, fxStyle: 'FIRE', desc: 'Cần 1✨ + 1⚔️ (Hồi 1 lượt): Chém sóng lửa gây 18 sát thương tầm 2 ô + Bỏng -5 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 42 L52 42 L60 68 Z" fill="#b91c1c" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="34" r="12" fill="#fed7aa"/><path d="M26 26 Q40 10 54 26" fill="#dc2626" stroke="#fb923c" stroke-width="2"/><line x1="62" y1="64" x2="68" y2="14" stroke="#f97316" stroke-width="4.5" stroke-linecap="round"/></svg>`
  },
  amazoness_sword: {
    id: 'amazoness_sword', universe: 'yugioh', ownerChar: 'mai', name: 'Nữ Chiến Binh Amazoness', tribe: 'Chiến Binh', level: 2,
    hp: 22, atk: 22, def: 18, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    trap: { name: 'Phản Kích Amazoness', cost: 1, type: 'ABSORB', value: 20, desc: 'Tốn 1⚡ khi bị đánh: Đỡ đòn giảm 20 sát thương!' },
    magic: { name: 'Đột Kích Hoàng Gia', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'SELF', range: 0, targetType: 'SELF', type: 'BUFF_ATK', value: 14, fxStyle: 'BUFF', desc: 'Cần 1✨ + 1⚔️: Tăng +14 ATK trong lượt này!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 68 L28 42 L52 42 L58 68 Z" fill="#b45309" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="34" r="11" fill="#d97706"/><path d="M26 28 Q40 12 54 28" fill="#7c2d12"/><line x1="62" y1="62" x2="68" y2="18" stroke="#e2e8f0" stroke-width="3.6"/></svg>`
  },
  vorse_raider: {
    id: 'vorse_raider', universe: 'yugioh', ownerChar: 'kaiba', name: 'Ngưu Ma Vương Vorse Raider', tribe: 'Chiến Binh', level: 2,
    hp: 24, atk: 26, def: 16, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Quân bài tiên phong ATK siêu mạnh của Seto Kaiba!',
    magic: { name: 'Rìu Cuồng Bạo', costs: { ATK: 1, MAGIC: 1 }, cooldown: 1, shape: 'SELF', range: 0, targetType: 'SELF', type: 'BUFF_ATK', value: 12, fxStyle: 'BUFF', desc: 'Cần 1⚔️ + 1✨: Cường hóa sức mạnh +12 ATK trong lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 42 L54 42 L62 68 Z" fill="#1e293b" stroke="#60a5fa" stroke-width="2.2"/><circle cx="40" cy="34" r="13" fill="#475569" stroke="#cbd5e1" stroke-width="2"/><polygon points="24,26 14,10 32,22" fill="#f8fafc"/><polygon points="56,26 66,10 48,22" fill="#f8fafc"/><circle cx="35" cy="33" r="2.2" fill="#ef4444"/><circle cx="45" cy="33" r="2.2" fill="#ef4444"/></svg>`
  },
  twin_swords: {
    id: 'twin_swords', universe: 'yugioh', ownerChar: 'duke', name: 'Kỵ Sĩ Song Kiếm', tribe: 'Chiến Binh', level: 2,
    hp: 20, atk: 20, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Quân bài tủ của Duke Devlin: Chém liên hoàn 2 nhát!',
    magic: { name: 'Song Kiếm Liên Hoàn', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'SELF', range: 0, targetType: 'SELF', type: 'EXTRA_ATK', value: 5, fxStyle: 'BUFF', desc: 'Cần 1✨ + 1⚔️: Tăng +5 ATK và làm mới lượt chém (có thể chém 2 lần trong lượt)!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 66 L28 42 L52 42 L58 66 Z" fill="#1d4ed8" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="34" r="12" fill="#e2e8f0" stroke="#60a5fa" stroke-width="2"/><rect x="33" y="31" width="14" height="5" rx="2" fill="#0f172a"/><line x1="14" y1="60" x2="8" y2="16" stroke="#f8fafc" stroke-width="3.8" stroke-linecap="round"/><line x1="66" y1="60" x2="72" y2="16" stroke="#f8fafc" stroke-width="3.8" stroke-linecap="round"/></svg>`
  },
  thunderball: {
    id: 'thunderball', universe: 'yugioh', ownerChar: 'duke', name: 'Cầu Lôi Điện Thunderball', tribe: 'Ác Quỷ', level: 2,
    hp: 20, atk: 20, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Quái chuẩn manga DDM: Lăn sấm sét xuyên đường hầm!',
    magic: { name: 'Lăn Cầu Phóng Sét', costs: { MAGIC: 1, MOVE: 1 }, cooldown: 1, shape: 'LINE', range: 3, targetType: 'EMPTY_TILE', type: 'TELEPORT_SHOCK', landingShock: 15, fxStyle: 'LIGHTNING', desc: 'Cần 1✨ + 1👟 (Trục thẳng 3 ô): Lăn tức thời tới ô đường hầm trống và giật 15 sát thương lên mọi kẻ địch đứng cạnh điểm đáp!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="22" fill="#1e293b" stroke="#fde047" stroke-width="3"/><polygon points="42,14 28,40 40,40 36,66 54,36 42,36" fill="#facc15"/><circle cx="31" cy="34" r="3" fill="#38bdf8"/><circle cx="49" cy="34" r="3" fill="#38bdf8"/></svg>`
  },
  strike_ninja: {
    id: 'strike_ninja', universe: 'yugioh', ownerChar: 'duke', name: 'Ninja Ám Sát', tribe: 'Chiến Binh', level: 2,
    hp: 20, atk: 25, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'TRAP', mult: 2 }, { type: 'ATK', mult: 1 }
    ],
    magic: { name: 'Thuật Tốc Biến Ám Ảnh', costs: { MAGIC: 1, MOVE: 1 }, cooldown: 1, shape: 'DIAMOND', range: 3, targetType: 'EMPTY_TILE', type: 'TELEPORT', fxStyle: 'TELEPORT', desc: 'Cần 1✨ + 1👟 (Hồi 1 lượt): Dịch chuyển tức thời vượt mọi chướng ngại tới ô đường hầm trống trong tầm 3 ô!' },
    trap: { name: 'Thuật Ẩn Thân', cost: 1, type: 'DODGE', value: 999, desc: 'Tốn 1⚡ khi bị đánh: Hóa khói né hoàn toàn mọi sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M52 28 Q72 22 74 36 Q62 34 54 36 Z" fill="#dc2626"/><path d="M22 66 L28 44 L52 44 L58 66 Z" fill="#1e1b4b" stroke="#818cf8" stroke-width="2"/><circle cx="40" cy="34" r="14" fill="#312e81" stroke="#a5b4fc" stroke-width="2"/><rect x="29" y="29" width="22" height="7" rx="3" fill="#fde68a"/><polygon points="32,31 38,33 33,35" fill="#dc2626"/><polygon points="48,31 42,33 47,35" fill="#dc2626"/><line x1="14" y1="58" x2="66" y2="16" stroke="#e2e8f0" stroke-width="3.2" stroke-linecap="round"/></svg>`
  },
  croco: {
    id: 'croco', universe: 'yugioh', ownerChar: 'joey', name: 'Vệ Binh Thằn Lằn Giáp', tribe: 'Bò Sát', level: 2,
    hp: 25, atk: 20, def: 22, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Giáp siêu dày (22 DEF), khắc tinh phản đòn cận chiến!',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 66 L26 42 L54 42 L60 66 Z" fill="#065f46" stroke="#fbbf24" stroke-width="2.2"/><path d="M27 36 L40 16 L53 36 L48 45 L32 45 Z" fill="#10b981" stroke="#a7f3d0" stroke-width="2"/><circle cx="35" cy="32" r="2.5" fill="#fef08a"/><circle cx="45" cy="32" r="2.5" fill="#fef08a"/><path d="M12 34 L28 40 L28 56 C18 53 12 46 12 34 Z" fill="#fbbf24" stroke="#fef3c7" stroke-width="2"/></svg>`
  },
  blast_orb: {
    id: 'blast_orb', universe: 'yugioh', ownerChar: 'marik', name: 'Quả Cầu Bẫy Nổ', tribe: 'Vật Phẩm', level: 2,
    hp: 10, atk: 0, def: 20, flying: false, speed: 0, isItem: true,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'TRAP', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Bị phá hủy sẽ tự phát nổ 25 sát thương ra 8 ô xung quanh!',
    magic: { name: 'Kích Nổ Địa Ngục', costs: { TRAP: 1, MAGIC: 1 }, cooldown: 0, shape: 'AROUND_8', range: 1, targetType: 'SELF', type: 'SELF_EXPLODE', value: 25, fxStyle: 'FIRE', desc: 'Cần 1⚡ + 1✨: Phát nổ ngay lập tức, gây 25 sát thương lên toàn bộ kẻ địch trong 8 ô xung quanh!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,8 47,24 65,17 55,34 72,42 54,48 63,65 46,56 40,72 34,56 17,65 26,48 8,42 25,34 15,17 33,24" fill="#ea580c" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="40" r="16" fill="#1e293b" stroke="#fb923c" stroke-width="2.5"/><circle cx="40" cy="40" r="7" fill="#ef4444"/><circle cx="38" cy="38" r="2.5" fill="#fff"/></svg>`
  },
  gaia: {
    id: 'gaia', universe: 'yugioh', ownerChar: 'yugi', name: 'Kỵ Sĩ Ám Hắc Gaia', tribe: 'Chiến Binh', level: 3,
    hp: 30, atk: 30, def: 20, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Chiến Mã Thần Tốc: Mỗi 1👟 Bước Chân đi được tới 2 ô liên tiếp!',
    magic: { name: 'Xoắn Ốc Thương Kích', costs: { ATK: 2, MOVE: 1 }, cooldown: 2, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 25, fxStyle: 'WIND_SPIRAL', desc: 'Cần 2⚔️ + 1👟 (Trục thẳng 2 ô, Hồi 2 lượt): Đâm xuyên giáp gây 25 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 66 L26 42 L54 42 L62 66 Z" fill="#312e81" stroke="#fbbf24" stroke-width="2.2"/><polygon points="24,34 14,14 32,26" fill="#fbbf24"/><polygon points="56,34 66,14 48,26" fill="#fbbf24"/><path d="M26 38 C26 18 54 18 54 38 L50 47 L30 47 Z" fill="#1e3a8a" stroke="#93c5fd" stroke-width="2"/><polygon points="32,34 39,36 33,39" fill="#fde047"/><polygon points="48,34 41,36 47,39" fill="#fde047"/><polygon points="10,58 24,22 28,58" fill="#c084fc" stroke="#f3e8ff" stroke-width="1.6"/><polygon points="70,58 56,22 52,58" fill="#c084fc" stroke="#f3e8ff" stroke-width="1.6"/></svg>`
  },
  buster_blader: {
    id: 'buster_blader', universe: 'yugioh', ownerChar: 'yugi', name: 'Kiếm Sĩ Diệt Rồng Buster Blader', tribe: 'Chiến Binh', level: 3,
    hp: 34, atk: 34, def: 24, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 1 }
    ],
    passiveDesc: 'Chiến binh sát long huyền thoại của Yami Yugi!',
    magic: { name: 'Long Trảm Phá Giáp', costs: { ATK: 2, MAGIC: 1 }, cooldown: 2, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 26, fxStyle: 'WIND_SPIRAL', desc: 'Cần 2⚔️ + 1✨ (Trục thẳng 2 ô, Hồi 2 lượt): Nhát chém phá giáp gây 26 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 40 L54 40 L62 68 Z" fill="#1e3a8a" stroke="#cbd5e1" stroke-width="2.2"/><circle cx="40" cy="32" r="12" fill="#334155" stroke="#93c5fd" stroke-width="2"/><polygon points="34,31 46,31 40,36" fill="#fde047"/><path d="M62 66 L72 10 L58 24 Z" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1.8"/></svg>`
  },
  jinzo_psycho: {
    id: 'jinzo_psycho', universe: 'yugioh', ownerChar: 'joey', name: 'Người Máy Tâm Linh Jinzo', tribe: 'Ác Quỷ', level: 3,
    hp: 32, atk: 32, def: 22, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Chủ lực tâm linh của Joey Wheeler!',
    magic: { name: 'Sóng Sốc Tâm Linh', costs: { MAGIC: 2, TRAP: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 24, fxStyle: 'LIGHTNING', desc: 'Cần 2✨ + 1⚡ (Hồi 2 lượt): Phát sóng điện từ gây 24 sát thương tầm 3 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#1e293b" stroke="#22c55e" stroke-width="2"/><rect x="28" y="18" width="24" height="24" rx="8" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/><rect x="31" y="25" width="18" height="6" rx="2" fill="#ef4444"/><line x1="22" y1="26" x2="28" y2="26" stroke="#fde047" stroke-width="2.5"/><line x1="52" y1="26" x2="58" y2="26" stroke="#fde047" stroke-width="2.5"/></svg>`
  },
  harpie_sisters: {
    id: 'harpie_sisters', universe: 'yugioh', ownerChar: 'mai', name: 'Tam Tỷ Muội Harpie', tribe: 'Chiến Binh', level: 3,
    hp: 30, atk: 32, def: 20, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Bay vượt địa hình + Thần tốc (1👟 đi 2 ô)!',
    magic: { name: 'Tam Giác Cuồng Phong', costs: { MAGIC: 2, MOVE: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 24, fxStyle: 'WIND_SPIRAL', desc: 'Cần 2✨ + 1👟 (Hồi 2 lượt): Bão lốc 3 chiều gây 24 sát thương tầm 3 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="36,42 4,10 14,54" fill="#c026d3" stroke="#f5d0fe" stroke-width="2.2"/><polygon points="44,42 76,10 66,54" fill="#c026d3" stroke="#f5d0fe" stroke-width="2.2"/><path d="M22 68 L28 38 L52 38 L58 68 Z" fill="#db2777" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="28" r="11" fill="#ffedd5"/><polygon points="30,18 40,8 50,18" fill="#fde047"/></svg>`
  },
  dark_assailant: {
    id: 'dark_assailant', universe: 'yugioh', ownerChar: 'duke', name: 'Thích Khách Xúc Xắc Đen', tribe: 'Ác Quỷ', level: 3,
    hp: 30, atk: 33, def: 20, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'TRAP', mult: 1 }
    ],
    magic: { name: 'Ám Sát Xuyên Không', costs: { MAGIC: 2, MOVE: 1 }, cooldown: 1, shape: 'DIAMOND', range: 4, targetType: 'EMPTY_TILE', type: 'TELEPORT_SHOCK', landingShock: 16, fxStyle: 'TELEPORT', desc: 'Cần 2✨ + 1👟 (Hồi 1 lượt): Tốc biến tầm 4 ô và chém xung kích 16 sát thương quanh điểm đáp!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L28 40 L52 40 L62 68 Z" fill="#090d16" stroke="#f43f5e" stroke-width="2.2"/><circle cx="40" cy="32" r="12" fill="#1e1b4b" stroke="#fb7185" stroke-width="2"/><polygon points="33,31 39,33 34,35" fill="#fde047"/><polygon points="47,31 41,33 46,35" fill="#fde047"/></svg>`
  },
  lava_golem: {
    id: 'lava_golem', universe: 'yugioh', ownerChar: 'marik', name: 'Khổng Lồ Dung Nham Lava Golem', tribe: 'Ác Quỷ', level: 3,
    hp: 38, atk: 32, def: 26, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 1 }
    ],
    passiveDesc: 'Quái thú dung nham siêu trâu của Yami Marik!',
    magic: { name: 'Núi Lửa Phun Trào', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 22, burn: 8, fxStyle: 'FIRE', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Gây 22 sát thương tầm 2 ô + Thiêu đốt Bỏng -8 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 68 L22 36 L58 36 L64 68 Z" fill="#7c2d12" stroke="#f97316" stroke-width="2.5"/><rect x="26" y="16" width="28" height="24" rx="5" fill="#9a3412" stroke="#fde047" stroke-width="2"/><circle cx="34" cy="27" r="3" fill="#fde047"/><circle cx="46" cy="27" r="3" fill="#fde047"/><path d="M30 48 L50 48 M34 56 L46 56" stroke="#fb923c" stroke-width="3"/></svg>`
  },
  mighty_mage: {
    id: 'mighty_mage', universe: 'yugioh', ownerChar: 'duke', name: 'Đại Pháp Sư Mighty Mage', tribe: 'Phù Thủy', level: 3,
    hp: 25, atk: 25, def: 20, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Pháp sư dịch chuyển chiến thuật từ manga DDM!',
    magic: { name: 'Bước Nhảy Không Gian Ma Đạo', costs: { MAGIC: 2, MOVE: 1 }, cooldown: 1, shape: 'DIAMOND', range: 4, targetType: 'EMPTY_TILE', type: 'TELEPORT_SHOCK', landingShock: 15, fxStyle: 'TELEPORT', desc: 'Cần 2✨ + 1👟 (Hồi 1 lượt): Dịch chuyển tới ô trống trong tầm 4 ô và nổ sóng ma pháp 15 sát thương quanh điểm đáp!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L28 40 L52 40 L62 68 Z" fill="#0f766e" stroke="#fde047" stroke-width="2.2"/><polygon points="16,32 40,6 64,32" fill="#115e59" stroke="#5eead4" stroke-width="2"/><circle cx="40" cy="36" r="10" fill="#0f172a"/><circle cx="36" cy="36" r="2.5" fill="#fde047"/><circle cx="44" cy="36" r="2.5" fill="#fde047"/><circle cx="67" cy="22" r="6" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.8"/><line x1="63" y1="66" x2="67" y2="28" stroke="#fde047" stroke-width="3"/></svg>`
  },
  orgoth: {
    id: 'orgoth', universe: 'yugioh', ownerChar: 'duke', name: 'Chúa Tể Chiến Trận Orgoth', tribe: 'Chiến Binh', level: 3,
    hp: 35, atk: 30, def: 25, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }
    ],
    magic: { name: 'Xúc Xắc Cuồng Nộ Orgoth', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'SELF', range: 0, targetType: 'SELF', type: 'ORGOTH_ROLL', value: 15, fxStyle: 'BUFF', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Tung xúc xắc ma thần tăng vĩnh viễn +10 đến +20 ATK và hồi 10 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 68 L24 40 L56 40 L64 68 Z" fill="#7f1d1d" stroke="#fbbf24" stroke-width="2.4"/><polygon points="25,30 10,10 32,22" fill="#fde047" stroke="#b45309" stroke-width="1.5"/><polygon points="55,30 70,10 48,22" fill="#fde047" stroke="#b45309" stroke-width="1.5"/><circle cx="40" cy="34" r="14" fill="#dc2626" stroke="#fecaca" stroke-width="2"/><polygon points="31,32 38,35 32,37" fill="#fef08a"/><polygon points="49,32 42,35 48,37" fill="#fef08a"/><path d="M64 66 L70 10 L76 28 L68 44 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.8"/></svg>`
  },
  skull: {
    id: 'skull', universe: 'yugioh', ownerChar: 'yugi', name: 'Triệu Hồi Demon', tribe: 'Ác Quỷ', level: 3,
    hp: 30, atk: 35, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    magic: { name: 'Ma Lôi Kích', costs: { MAGIC: 2, ATK: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 22, fxStyle: 'LIGHTNING', desc: 'Cần 2✨ + 1⚔️ (Hồi 1 lượt): Giáng sét ma giới gây 22 sát thương xuyên giáp trong tầm 2 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 66 L24 40 L56 40 L64 66 Z" fill="#3b0764" stroke="#cbd5e1" stroke-width="2.2"/><path d="M24 30 Q8 14 20 8 Q28 16 30 24 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.8"/><path d="M56 30 Q72 14 60 8 Q52 16 50 24 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.8"/><path d="M27 28 C27 15 53 15 53 28 L49 46 L31 46 Z" fill="#f1f5f9" stroke="#475569" stroke-width="2"/><polygon points="31,31 38,34 32,37" fill="#ef4444"/><polygon points="49,31 42,34 48,37" fill="#ef4444"/></svg>`
  },
  dark_magician: {
    id: 'dark_magician', universe: 'yugioh', ownerChar: 'yugi', name: 'Phù Thủy Áo Đen', tribe: 'Phù Thủy', level: 4,
    hp: 40, atk: 40, def: 30, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 2 }, { type: 'MAGIC', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    magic: { name: 'Hắc Ma Đạo Tối Thượng', costs: { MAGIC: 3, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 30, splash: 10, fxStyle: 'DARK_MAGIC', desc: 'Cần 3✨ + 1⚔️ (Hồi 2 lượt): Đại chưởng Hắc Ma Đạo gây 30 sát thương mục tiêu chính & 10 sát thương lan cạnh bên!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="34" fill="none" stroke="#a855f7" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M18 68 L28 42 L52 42 L62 68 Z" fill="#4c1d95" stroke="#fbbf24" stroke-width="2.4"/><circle cx="40" cy="37" r="11" fill="#fde68a" stroke="#ca8a04" stroke-width="1.5"/><polygon points="22,32 40,4 58,32 48,29 40,14 32,29" fill="#581c87" stroke="#fbbf24" stroke-width="2.2"/><line x1="65" y1="66" x2="71" y2="14" stroke="#10b981" stroke-width="3.8" stroke-linecap="round"/><circle cx="71" cy="14" r="5.5" fill="#34d399" stroke="#fef08a" stroke-width="1.8"/></svg>`
  },
  slifer_dragon: {
    id: 'slifer_dragon', universe: 'yugioh', ownerChar: 'yugi', name: 'Thần Rồng Trời Osiris (Slifer)', tribe: 'Rồng', level: 4,
    hp: 46, atk: 44, def: 32, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }
    ],
    passiveDesc: 'Thần Ai Cập tối thượng của Yami Yugi: Bay vượt mọi địa hình!',
    magic: { name: 'Siêu Lôi Pháo Thiên Không', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 36, splash: 12, fxStyle: 'LIGHTNING', desc: 'Cần 3✨ + 2⚔️ (Hồi 2 lượt): Giáng thiên lôi gây 36 sát thương tầm 3 ô + 12 sát thương lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,10 14,52" fill="#dc2626" stroke="#fde047" stroke-width="2.2"/><polygon points="40,42 76,10 66,52" fill="#dc2626" stroke="#fde047" stroke-width="2.2"/><path d="M24 68 Q18 40 40 36 Q62 40 56 68" fill="#b91c1c" stroke="#fca5a5" stroke-width="2"/><polygon points="28,28 40,6 52,28 46,42 34,42" fill="#ef4444" stroke="#fde047" stroke-width="2"/><circle cx="35" cy="26" r="2.5" fill="#fde047"/><circle cx="45" cy="26" r="2.5" fill="#fde047"/></svg>`
  },
  red_eyes: {
    id: 'red_eyes', universe: 'yugioh', ownerChar: 'joey', name: 'Rồng Đen Mắt Đỏ', tribe: 'Rồng', level: 4,
    hp: 40, atk: 40, def: 25, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 2 }, { type: 'ATK', mult: 2 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }
    ],
    passiveDesc: 'Bay vượt địa hình quái thú (2👟).',
    magic: { name: 'Hắc Viêm Đạn Địa Ngục', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 25, burn: 5, fxStyle: 'FIRE', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Bắn Hắc Viêm gây 25 sát thương tầm 3 ô và thiêu đốt -5 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 6,12 14,48" fill="#1e293b" stroke="#ef4444" stroke-width="2"/><polygon points="40,42 74,12 66,48" fill="#1e293b" stroke="#ef4444" stroke-width="2"/><path d="M24 66 L30 40 L50 40 L56 66 Z" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/><polygon points="27,32 22,10 36,24 40,12 44,24 58,10 53,32 46,44 34,44" fill="#111827" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round"/><polygon points="32,31 38,34 33,36" fill="#ef4444"/><polygon points="48,31 42,34 47,36" fill="#ef4444"/></svg>`
  },
  harpie_pet_dragon: {
    id: 'harpie_pet_dragon', universe: 'yugioh', ownerChar: 'mai', name: 'Thần Long Hộ Mệnh Harpie', tribe: 'Rồng', level: 4,
    hp: 44, atk: 42, def: 30, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 },
      { type: 'MAGIC', mult: 3 }, { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 2 }
    ],
    passiveDesc: 'Át chủ bài của Mai Valentine: Bay vượt địa hình!',
    magic: { name: 'Long Tức Bão Tố', costs: { MAGIC: 3, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 32, splash: 10, fxStyle: 'WIND_SPIRAL', desc: 'Cần 3✨ + 1⚔️ (Hồi 2 lượt): Bão lửa rồng gây 32 sát thương + 10 sát thương lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,10 14,52" fill="#0d9488" stroke="#fde047" stroke-width="2.2"/><polygon points="40,42 76,10 66,52" fill="#0d9488" stroke="#fde047" stroke-width="2.2"/><path d="M24 66 L30 40 L50 40 L56 66 Z" fill="#115e59" stroke="#5eead4" stroke-width="2"/><polygon points="28,32 40,8 52,32 46,44 34,44" fill="#14b8a6" stroke="#f0abfc" stroke-width="2"/><circle cx="35" cy="28" r="2.5" fill="#fde047"/><circle cx="45" cy="28" r="2.5" fill="#fde047"/></svg>`
  },
  blue_eyes: {
    id: 'blue_eyes', universe: 'yugioh', ownerChar: 'kaiba', name: 'Rồng Trắng Mắt Xanh', tribe: 'Rồng', level: 4,
    hp: 45, atk: 45, def: 30, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Rồng Huyền Thoại Bay vượt chướng ngại (2👟).',
    magic: { name: 'Bạch Quang Hủy Diệt', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, mustNotMoved: true, mustNotAttacked: true, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 35, splash: 15, fxStyle: 'LIGHT_BEAM', desc: 'Cần 3✨ + 2⚔️ & Chưa di chuyển/tấn công (Hồi 2 lượt): Tụ lực phóng đại pháo gây 35 sát thương + 15 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 5,10 14,50" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.2"/><polygon points="40,42 75,10 66,50" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.2"/><path d="M24 68 L30 40 L50 40 L56 68 Z" fill="#f8fafc" stroke="#60a5fa" stroke-width="2.2"/><polygon points="27,32 22,9 36,23 40,10 44,23 58,9 53,32 46,45 34,45" fill="#f8fafc" stroke="#38bdf8" stroke-width="2.2" stroke-linejoin="round"/><polygon points="32,31 38,34 33,36" fill="#0284c7"/><polygon points="48,31 42,34 47,36" fill="#0284c7"/></svg>`
  },
  obelisk_tormentor: {
    id: 'obelisk_tormentor', universe: 'yugioh', ownerChar: 'kaiba', name: 'Cự Thần Binh Obelisk', tribe: 'Ác Quỷ', level: 4,
    hp: 50, atk: 46, def: 35, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'DEF', mult: 3 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Thần Ai Cập của Seto Kaiba: Giáp và HP tối thượng!',
    magic: { name: 'Thần Quyền Hủy Diệt', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 38, fxStyle: 'LIGHT_BEAM', desc: 'Cần 3✨ + 2⚔️ (Trục thẳng 3 ô, Hồi 2 lượt): Cú đấm thần lực nghiền nát gây 38 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M12 68 L20 34 L60 34 L68 68 Z" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2.4"/><polygon points="24,34 14,12 36,24 40,8 44,24 66,12 56,34" fill="#2563eb" stroke="#bfdbfe" stroke-width="2"/><circle cx="35" cy="28" r="2.6" fill="#ef4444"/><circle cx="45" cy="28" r="2.6" fill="#ef4444"/></svg>`
  },
  winged_dragon_ra: {
    id: 'winged_dragon_ra', universe: 'yugioh', ownerChar: 'marik', name: 'Thần Mặt Trời Có Cánh Ra', tribe: 'Rồng', level: 4,
    hp: 46, atk: 46, def: 32, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'ATK', mult: 3 },
      { type: 'TRAP', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Thần Ai Cập tối thượng của Yami Marik: Bay & Thiêu đốt!',
    magic: { name: 'Phượng Hoàng Lửa Bất Tử', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 36, burn: 8, splash: 10, fxStyle: 'FIRE', desc: 'Cần 3✨ + 2⚔️ (Hồi 2 lượt): Biển lửa Thần Ra gây 36 sát thương + Bỏng -8 HP + 10 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,8 14,54" fill="#facc15" stroke="#fef08a" stroke-width="2.2"/><polygon points="40,42 76,8 66,54" fill="#facc15" stroke="#fef08a" stroke-width="2.2"/><path d="M24 68 L30 38 L50 38 L56 68 Z" fill="#ca8a04" stroke="#fef08a" stroke-width="2"/><polygon points="28,30 40,6 52,30 44,44 36,44" fill="#fde047" stroke="#b45309" stroke-width="2"/><circle cx="35" cy="27" r="2.5" fill="#dc2626"/><circle cx="45" cy="27" r="2.5" fill="#dc2626"/></svg>`
  },

  // ======================= NARUTO SHIPPUDEN UNIVERSE (Naruto, Sasuke) =======================
  shadow_clone: {
    id: 'shadow_clone', universe: 'naruto', ownerChar: 'naruto', name: 'Ảnh Phân Thân Naruto', tribe: 'Nhẫn Giả', level: 1,
    hp: 15, atk: 15, def: 10, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Tiên phong mở đường tốc độ cao của Làng Lá.',
    trap: { name: 'Thuật Thế Thân Khói', cost: 1, type: 'DODGE', value: 999, desc: 'Tốn 1⚡ khi bị đánh: Hóa khúc gỗ bốc khói né sạch hoàn toàn đòn đánh!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 66 L28 42 L52 42 L58 66 Z" fill="#ea580c" stroke="#0f172a" stroke-width="2"/><polygon points="22,32 20,16 32,24 40,10 48,24 60,16 58,32" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/><circle cx="40" cy="36" r="12" fill="#fed7aa"/><rect x="29" y="27" width="22" height="5" fill="#1e293b"/><circle cx="36" cy="37" r="2" fill="#0284c7"/><circle cx="44" cy="37" r="2" fill="#0284c7"/></svg>`
  },
  gamakichi: {
    id: 'gamakichi', universe: 'naruto', ownerChar: 'naruto', name: 'Cóc Nhỏ Gamakichi', tribe: 'Thông Linh', level: 1,
    hp: 15, atk: 15, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Thủy Độn: Thiết Pháo Thủy', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 10, fxStyle: 'WATER', desc: 'Cần 1✨: Phun đạn nước gây 10 sát thương trong tầm 2 ô.' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="48" rx="22" ry="16" fill="#f97316" stroke="#7c2d12" stroke-width="2.2"/><circle cx="30" cy="31" r="8" fill="#fb923c" stroke="#7c2d12" stroke-width="1.8"/><circle cx="50" cy="31" r="8" fill="#fb923c" stroke="#7c2d12" stroke-width="1.8"/><circle cx="30" cy="31" r="3" fill="#fde047"/><circle cx="50" cy="31" r="3" fill="#fde047"/><path d="M26 48 Q40 55 54 48" fill="none" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/></svg>`
  },
  uchiha_crow: {
    id: 'uchiha_crow', universe: 'naruto', ownerChar: 'sasuke', name: 'Quạ Ảo Thuật Sharingan', tribe: 'Thông Linh', level: 1,
    hp: 15, atk: 15, def: 10, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Bay vượt đầu quái khác (2👟).',
    magic: { name: 'Ảo Thuật Sharingan Trói Chân', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 8, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚡ (Hồi 1 lượt): Gây 8 sát thương và khóa chặt di chuyển của kẻ địch 1 lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,40 6,20 18,48" fill="#0f172a" stroke="#64748b" stroke-width="1.8"/><polygon points="40,40 74,20 62,48" fill="#0f172a" stroke="#64748b" stroke-width="1.8"/><ellipse cx="40" cy="44" rx="14" ry="18" fill="#1e293b" stroke="#94a3b8" stroke-width="1.8"/><polygon points="40,34 34,42 46,42" fill="#facc15"/><circle cx="36" cy="30" r="3" fill="#ef4444"/><circle cx="44" cy="30" r="3" fill="#ef4444"/></svg>`
  },
  white_snake: {
    id: 'white_snake', universe: 'naruto', ownerChar: 'sasuke', name: 'Bạch Xà Tiềm Ảnh', tribe: 'Thông Linh', level: 1,
    hp: 15, atk: 20, def: 10, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    passiveDesc: 'Sức tấn công cao nhất nhóm Cấp 1 (20 ATK).',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M24 62 Q14 46 34 42 Q58 38 42 22" fill="none" stroke="#f8fafc" stroke-width="11" stroke-linecap="round"/><circle cx="42" cy="22" r="9" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/><circle cx="39" cy="20" r="2" fill="#eab308"/><circle cx="45" cy="20" r="2" fill="#eab308"/><path d="M42 28 L40 35 M42 28 L44 35" stroke="#ef4444" stroke-width="1.6"/></svg>`
  },
  flying_raijin: {
    id: 'flying_raijin', universe: 'naruto', ownerChar: 'naruto', name: 'Minato Tia Chớp Vàng', tribe: 'Nhẫn Giả', level: 2,
    hp: 20, atk: 25, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Bậc thầy không-thời gian thuật tốc biến xa nhất game!',
    magic: { name: 'Phi Lôi Thần Thuật (Flying Raijin)', costs: { MAGIC: 1, MOVE: 1 }, cooldown: 1, shape: 'DIAMOND', range: 5, targetType: 'EMPTY_TILE', type: 'TELEPORT', buffAtk: 5, fxStyle: 'TELEPORT', desc: 'Cần 1✨ + 1👟 (Hồi 1 lượt): Phóng Kunai dịch chuyển tức thời tới ô trống trong tầm 5 ô và nhận +5 ATK!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L28 40 L52 40 L62 68 Z" fill="#f8fafc" stroke="#ef4444" stroke-width="2.2"/><polygon points="20,38 22,14 34,24 40,10 46,24 58,14 60,38" fill="#fde047" stroke="#ca8a04" stroke-width="1.6"/><circle cx="40" cy="36" r="11" fill="#ffedd5"/><rect x="30" y="28" width="20" height="4.5" fill="#1e3a8a"/><circle cx="36" cy="37" r="2" fill="#0284c7"/><circle cx="44" cy="37" r="2" fill="#0284c7"/></svg>`
  },
  kakashi_ninja: {
    id: 'kakashi_ninja', universe: 'naruto', ownerChar: 'naruto', name: 'Kakashi Lôi Cắt', tribe: 'Nhẫn Giả', level: 2,
    hp: 25, atk: 25, def: 20, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Lôi Độn: Raikiri', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 20, fxStyle: 'LIGHTNING', desc: 'Cần 1✨ + 1⚔️ (Trục thẳng 2 ô, Hồi 1 lượt): Chưởng Lôi Cắt xuyên giáp gây 20 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 66 L28 42 L52 42 L60 66 Z" fill="#166534" stroke="#94a3b8" stroke-width="2"/><polygon points="26,32 22,12 38,20 46,8 56,22 54,34" fill="#e2e8f0" stroke="#64748b" stroke-width="1.6"/><circle cx="40" cy="36" r="11" fill="#1e293b"/><rect x="29" y="29" width="22" height="6" fill="#fed7aa"/><circle cx="35" cy="32" r="2.2" fill="#ef4444"/><circle cx="45" cy="32" r="2" fill="#0f172a"/></svg>`
  },
  chidori_sasuke: {
    id: 'chidori_sasuke', universe: 'naruto', ownerChar: 'sasuke', name: 'Sasuke Lôi Kiếm Chidori', tribe: 'Nhẫn Giả', level: 2,
    hp: 24, atk: 26, def: 18, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 1 }
    ],
    magic: { name: 'Thiên Điểu Lưu Xung (Chidori)', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 21, fxStyle: 'LIGHTNING', desc: 'Cần 1✨ + 1⚔️ (Trục thẳng 2 ô, Hồi 1 lượt): Phóng sét Chidori xuyên thẳng 2 ô gây 21 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#1e1b4b" stroke="#38bdf8" stroke-width="2.2"/><circle cx="40" cy="34" r="11" fill="#ffedd5"/><polygon points="22,36 18,16 36,22 44,10 56,22 62,36" fill="#090d16"/><line x1="60" y1="62" x2="72" y2="14" stroke="#38bdf8" stroke-width="3.6"/></svg>`
  },
  garuda_hawk: {
    id: 'garuda_hawk', universe: 'naruto', ownerChar: 'sasuke', name: 'Đại Bàng Chiến Garuda', tribe: 'Thông Linh', level: 2,
    hp: 20, atk: 25, def: 15, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Vừa Bay vượt đầu vừa Thần Tốc (1👟 đi 2 ô)!',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,14 18,52" fill="#78350f" stroke="#fde68a" stroke-width="2"/><polygon points="40,42 76,14 62,52" fill="#78350f" stroke="#fde68a" stroke-width="2"/><ellipse cx="40" cy="44" rx="14" ry="18" fill="#92400e" stroke="#f59e0b" stroke-width="2"/><polygon points="40,34 34,43 46,43" fill="#facc15"/><circle cx="35" cy="29" r="2.5" fill="#fef08a"/><circle cx="45" cy="29" r="2.5" fill="#fef08a"/></svg>`
  },
  rinne_portal: {
    id: 'rinne_portal', universe: 'naruto', ownerChar: 'sasuke', name: 'Hộ Vệ Rinnegan Hoán Vị', tribe: 'Nhẫn Giả', level: 2,
    hp: 25, atk: 20, def: 20, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Huyết kế Rinnegan: Hoán đổi vị trí chiến thuật đỉnh cao!',
    magic: { name: 'Thiên Thủ Lực (Amenotejikara)', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 4, targetType: 'ANY_UNIT', type: 'SWAP_POS', fxStyle: 'TELEPORT', desc: 'Cần 1✨ + 1⚡ (Hồi 1 lượt): Hoán đổi tức thời vị trí đứng giữa bản thân với BẤT KỲ quái thú đồng minh hoặc địch nào trong tầm 4 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="28" fill="#3b0764" stroke="#c084fc" stroke-width="2.5"/><circle cx="40" cy="40" r="20" fill="none" stroke="#d8b4fe" stroke-width="2"/><circle cx="40" cy="40" r="12" fill="none" stroke="#e9d5ff" stroke-width="2"/><circle cx="40" cy="40" r="5" fill="#090d16"/></svg>`
  },
  gamabunta: {
    id: 'gamabunta', universe: 'naruto', ownerChar: 'naruto', name: 'Tiên Nhân Cóc Gamabunta', tribe: 'Thông Linh', level: 3,
    hp: 35, atk: 30, def: 25, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Hỏa Độn: Hà Mô Du Viêm Đạn', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 20, burn: 8, fxStyle: 'FIRE', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Phun biển lửa dầu cóc gây 20 sát thương tầm 2 ô + Bỏng -8 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="50" rx="26" ry="18" fill="#9a3412" stroke="#fdba74" stroke-width="2.4"/><path d="M22 44 L58 44 L54 64 L26 64 Z" fill="#1e3a8a"/><circle cx="28" cy="30" r="9" fill="#c2410c" stroke="#fed7aa" stroke-width="1.8"/><circle cx="52" cy="30" r="9" fill="#c2410c" stroke="#fed7aa" stroke-width="1.8"/><circle cx="28" cy="30" r="3.5" fill="#fde047"/><circle cx="52" cy="30" r="3.5" fill="#fde047"/><line x1="66" y1="62" x2="72" y2="14" stroke="#e2e8f0" stroke-width="4"/></svg>`
  },
  sage_naruto: {
    id: 'sage_naruto', universe: 'naruto', ownerChar: 'naruto', name: 'Naruto Tiên Nhân Thuật', tribe: 'Nhẫn Giả', level: 3,
    hp: 30, atk: 35, def: 20, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Phong Độn: Rasenshuriken', costs: { MAGIC: 2, MOVE: 1, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 25, splash: 10, fxStyle: 'WIND_SPIRAL', desc: 'Cần 2✨ + 1👟 + 1⚔️ (Hồi 2 lượt): Phóng đại phi tiêu gió tầm 3 ô gây 25 sát thương chính & 10 sát thương lan xung quanh!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 42 L54 42 L62 68 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.2"/><polygon points="20,34 18,16 32,24 40,8 48,24 62,16 60,34" fill="#facc15" stroke="#ca8a04" stroke-width="1.6"/><circle cx="40" cy="36" r="12" fill="#fed7aa"/><circle cx="35" cy="36" r="3" fill="#fb923c"/><circle cx="45" cy="36" r="3" fill="#fb923c"/><circle cx="66" cy="44" r="9" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/></svg>`
  },
  jiraiya_sage: {
    id: 'jiraiya_sage', universe: 'naruto', ownerChar: 'naruto', name: 'Tiên Nhân Cóc Jiraiya', tribe: 'Nhẫn Giả', level: 3,
    hp: 34, atk: 33, def: 24, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Đại Ngọc Rasengan', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 26, fxStyle: 'WATER', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Giáng cầu Rasengan khổng lồ gây 26 sát thương tầm 2 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 40 L54 40 L62 68 Z" fill="#b91c1c" stroke="#16a34a" stroke-width="2.2"/><polygon points="18,38 22,10 40,6 58,10 62,38" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8"/><circle cx="40" cy="34" r="11" fill="#fed7aa"/><rect x="31" y="24" width="18" height="5" fill="#dc2626"/></svg>`
  },
  manda_snake: {
    id: 'manda_snake', universe: 'naruto', ownerChar: 'sasuke', name: 'Vạn Xà Vương Manda', tribe: 'Thông Linh', level: 3,
    hp: 35, atk: 35, def: 20, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Cuộn Siết Tử Thần', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 20, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Quấn siết gây 20 sát thương tầm 2 ô và khóa cứng di chuyển 1 lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 64 Q12 44 38 44 Q64 44 42 22" fill="none" stroke="#6b21a8" stroke-width="14" stroke-linecap="round"/><polygon points="30,18 42,8 54,18 48,30 36,30" fill="#581c87" stroke="#d8b4fe" stroke-width="2"/><circle cx="38" cy="19" r="2.5" fill="#4ade80"/><circle cx="46" cy="19" r="2.5" fill="#4ade80"/></svg>`
  },
  itachi_uchiha: {
    id: 'itachi_uchiha', universe: 'naruto', ownerChar: 'sasuke', name: 'Uchiha Itachi Mangekyou', tribe: 'Nhẫn Giả', level: 3,
    hp: 30, atk: 30, def: 25, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    trap: { name: 'Ảo Ảnh Đàn Quạ', cost: 1, type: 'DODGE', value: 999, desc: 'Tốn 1⚡ khi bị đánh: Hóa bầy quạ đen né hoàn toàn sát thương!' },
    magic: { name: 'Amaterasu Hắc Hỏa', costs: { MAGIC: 2, TRAP: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 22, burn: 8, fxStyle: 'FIRE', desc: 'Cần 2✨ + 1⚡ (Hồi 2 lượt): Ngọn lửa đen bất diệt gây 22 sát thương tầm 3 ô & thiêu đốt -8 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 40 L54 40 L62 68 Z" fill="#090d16" stroke="#ef4444" stroke-width="2.2"/><circle cx="36" cy="54" r="4" fill="#dc2626"/><circle cx="46" cy="58" r="4" fill="#dc2626"/><circle cx="40" cy="34" r="11" fill="#ffedd5"/><path d="M26 24 L40 14 L54 24 L56 44 L50 34 L30 34 L24 44 Z" fill="#0f172a"/><circle cx="36" cy="34" r="2.3" fill="#ef4444"/><circle cx="44" cy="34" r="2.3" fill="#ef4444"/></svg>`
  },
  kurama: {
    id: 'kurama', universe: 'naruto', ownerChar: 'naruto', name: 'Cửu Vĩ Hồ Kurama', tribe: 'Vĩ Thú', level: 4,
    hp: 45, atk: 45, def: 30, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 3 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Vua của các Vĩ Thú mang nguồn Chakra vô tận!',
    magic: { name: 'Vĩ Thú Ngọc (Bijuu Dama)', costs: { MAGIC: 3, ATK: 1, DEF: 1 }, cooldown: 2, mustNotMoved: true, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 35, splash: 15, fxStyle: 'LIGHT_BEAM', desc: 'Cần 3✨ + 1⚔️ + 1🛡️ & Đứng yên tụ khí (Hồi 2 lượt): Bắn cầu hủy diệt tầm 3 ô gây 35 sát thương + 15 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M12 56 Q4 20 24 26 M68 56 Q76 20 56 26 M18 62 Q10 10 34 22 M62 62 Q70 10 46 22" fill="none" stroke="#f97316" stroke-width="5" stroke-linecap="round"/><polygon points="24,28 18,8 34,22 40,18 46,22 62,8 56,28 52,52 28,52" fill="#ea580c" stroke="#fde047" stroke-width="2.2"/><polygon points="31,34 38,37 32,40" fill="#ef4444"/><polygon points="49,34 42,37 48,40" fill="#ef4444"/><circle cx="40" cy="58" r="8" fill="#312e81" stroke="#c084fc" stroke-width="2"/></svg>`
  },
  might_guy: {
    id: 'might_guy', universe: 'naruto', ownerChar: 'naruto', name: 'Bát Môn Độn Giáp Might Guy', tribe: 'Nhẫn Giả', level: 4,
    hp: 44, atk: 48, def: 28, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'MOVE', mult: 3 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }
    ],
    passiveDesc: 'Tử Môn Thần Tốc: Mỗi 1👟 đi tới 2 ô!',
    magic: { name: 'Dạ Khải — Đêm Của Rồng', costs: { MAGIC: 2, ATK: 2, MOVE: 1 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 38, fxStyle: 'FIRE', desc: 'Cần 2✨ + 2⚔️ + 1👟 (Trục thẳng 3 ô, Hồi 2 lượt): Cú đá hóa rồng đỏ gây 38 sát thương hủy diệt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="32" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="5 3"/><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#991b1b" stroke="#fb923c" stroke-width="2.2"/><circle cx="40" cy="34" r="11" fill="#dc2626"/><path d="M28 24 Q40 12 52 24" fill="#090d16"/><circle cx="36" cy="33" r="2.2" fill="#fde047"/><circle cx="44" cy="33" r="2.2" fill="#fde047"/></svg>`
  },
  susanoo: {
    id: 'susanoo', universe: 'naruto', ownerChar: 'sasuke', name: 'Susanoo Toàn Chân Thể', tribe: 'Huyết Kế', level: 4,
    hp: 45, atk: 45, def: 35, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'TRAP', mult: 2 }
    ],
    passiveDesc: 'Đôi cánh Chakra Bay vượt địa hình & Giáp tối thượng (35 DEF)!',
    magic: { name: 'Mũi Tên Sấm Sét Indra', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 38, fxStyle: 'LIGHTNING', desc: 'Cần 3✨ + 2⚔️ (Trục thẳng 4 ô, Hồi 2 lượt): Bắn tiễn lôi hủy diệt tầm xa 4 ô gây 38 sát thương xuyên giáp!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,10 14,54" fill="#581c87" stroke="#c084fc" stroke-width="2.2"/><polygon points="40,42 76,10 66,54" fill="#581c87" stroke="#c084fc" stroke-width="2.2"/><path d="M22 68 L28 38 L52 38 L58 68 Z" fill="#4c1d95" stroke="#e9d5ff" stroke-width="2.2"/><polygon points="26,32 32,12 40,6 48,12 54,32 46,42 34,42" fill="#7e22ce" stroke="#f3e8ff" stroke-width="2"/><circle cx="35" cy="28" r="2.8" fill="#fde047"/><circle cx="45" cy="28" r="2.8" fill="#fde047"/><line x1="12" y1="36" x2="68" y2="36" stroke="#38bdf8" stroke-width="3"/></svg>`
  },
  madara_uchiha: {
    id: 'madara_uchiha', universe: 'naruto', ownerChar: 'sasuke', name: 'Uchiha Madara Lục Đạo', tribe: 'Huyết Kế', level: 4,
    hp: 46, atk: 46, def: 32, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'TRAP', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Truyền thuyết tộc Uchiha: Bay & Gọi thiên thạch!',
    magic: { name: 'Thiên Ngại Chấn Tinh', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 35, splash: 15, fxStyle: 'FIRE', desc: 'Cần 3✨ + 2⚔️ (Hồi 2 lượt): Giáng thiên thạch gây 35 sát thương + 15 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 68 L26 38 L54 38 L64 68 Z" fill="#f8fafc" stroke="#a855f7" stroke-width="2.2"/><polygon points="20,42 16,14 40,8 64,14 60,42" fill="#e2e8f0"/><circle cx="40" cy="34" r="11" fill="#ffedd5"/><circle cx="36" cy="34" r="2.5" fill="#c084fc"/><circle cx="44" cy="34" r="2.5" fill="#c084fc"/><circle cx="40" cy="24" r="2.5" fill="#ef4444"/></svg>`
  },

  // ======================= DRAGON BALL UNIVERSE (Son Goku) =======================
  saibaman: {
    id: 'saibaman', universe: 'dragonball', ownerChar: 'goku', name: 'Chiến Binh Saibaman', tribe: 'Ác Quỷ', level: 1,
    hp: 15, atk: 15, def: 10, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Lính tiên phong Saiyan mở đường tốc chiến.',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="20" fill="#16a34a" stroke="#86efac" stroke-width="2.2"/><polygon points="30,36 38,39 32,42" fill="#ef4444"/><polygon points="50,36 42,39 48,42" fill="#ef4444"/><path d="M30 22 L40 12 L50 22" fill="none" stroke="#15803d" stroke-width="3"/></svg>`
  },
  krillin_ki: {
    id: 'krillin_ki', universe: 'dragonball', ownerChar: 'goku', name: 'Krillin Đĩa Hủy Diệt', tribe: 'Chiến Binh', level: 1,
    hp: 15, atk: 15, def: 15, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Kienzan Đĩa Khí', costs: { MAGIC: 1 }, cooldown: 0, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 12, fxStyle: 'LIGHT_BEAM', desc: 'Cần 1✨: Phóng đĩa Kienzan cắt thẳng 2 ô gây 12 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 66 L28 42 L52 42 L58 66 Z" fill="#f97316" stroke="#1d4ed8" stroke-width="2"/><circle cx="40" cy="34" r="13" fill="#fed7aa"/><ellipse cx="62" cy="22" rx="12" ry="4" fill="#fde047" stroke="#fff" stroke-width="1.5"/></svg>`
  },
  piccolo_namek: {
    id: 'piccolo_namek', universe: 'dragonball', ownerChar: 'goku', name: 'Đại Ma Vương Piccolo', tribe: 'Phù Thủy', level: 2,
    hp: 25, atk: 22, def: 20, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    magic: { name: 'Ma Quán Quang Sát Pháo', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 20, fxStyle: 'LIGHTNING', desc: 'Cần 1✨ + 1⚔️ (Trục thẳng 3 ô): Bắn tia khoan xuyên giáp gây 20 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 66 L26 40 L54 40 L62 66 Z" fill="#f8fafc" stroke="#7e22ce" stroke-width="2.2"/><circle cx="40" cy="34" r="13" fill="#22c55e"/><line x1="35" y1="22" x2="31" y2="12" stroke="#16a34a" stroke-width="2"/><line x1="45" y1="22" x2="49" y2="12" stroke="#16a34a" stroke-width="2"/></svg>`
  },
  vegeta_prince: {
    id: 'vegeta_prince', universe: 'dragonball', ownerChar: 'goku', name: 'Hoàng Tử Saiyan Vegeta', tribe: 'Chiến Binh', level: 2,
    hp: 25, atk: 25, def: 18, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Galick Gun Tím', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 20, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚔️: Phóng chưởng Galick Gun gây 20 sát thương tầm 2 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 66 L28 42 L52 42 L58 66 Z" fill="#1d4ed8" stroke="#facc15" stroke-width="2.2"/><polygon points="26,34 30,8 40,18 50,8 54,34" fill="#fde047"/><circle cx="40" cy="37" r="11" fill="#fed7aa"/></svg>`
  },
  trunks_sword: {
    id: 'trunks_sword', universe: 'dragonball', ownerChar: 'goku', name: 'Future Trunks Kiếm Khí', tribe: 'Chiến Binh', level: 2,
    hp: 24, atk: 25, def: 18, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Nhát Chém Đốt Cháy', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 21, fxStyle: 'LIGHT_BEAM', desc: 'Cần 1✨ + 1⚔️ (Trục thẳng 2 ô): Chém kiếm khí tương lai gây 21 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 66 L28 42 L52 42 L58 66 Z" fill="#3b82f6" stroke="#1e293b" stroke-width="2"/><polygon points="24,34 26,12 40,16 54,12 56,34" fill="#c084fc"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/><line x1="62" y1="62" x2="70" y2="14" stroke="#fde047" stroke-width="4"/></svg>`
  },
  gohan_ssj2: {
    id: 'gohan_ssj2', universe: 'dragonball', ownerChar: 'goku', name: 'Son Gohan SSJ2', tribe: 'Chiến Binh', level: 3,
    hp: 32, atk: 35, def: 22, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Kamehameha Phụ Tử', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 26, fxStyle: 'LIGHT_BEAM', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Bắn chưởng Kamehameha gây 26 sát thương tầm 3 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 66 L28 42 L52 42 L60 66 Z" fill="#6b21a8" stroke="#f87171" stroke-width="2"/><polygon points="22,34 26,10 40,6 54,10 58,34" fill="#fde047" stroke="#38bdf8" stroke-width="1.6"/><circle cx="40" cy="37" r="11" fill="#fed7aa"/></svg>`
  },
  frieza_emperor: {
    id: 'frieza_emperor', universe: 'dragonball', ownerChar: 'goku', name: 'Đại Đế Golden Frieza', tribe: 'Ác Quỷ', level: 3,
    hp: 30, atk: 35, def: 22, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Tia Chết Chóc Death Beam', costs: { MAGIC: 2, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 22, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 2✨ + 1⚡: Bắn tia tử thần tầm 3 ô gây 22 sát thương và Trói Chân 1 lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 66 L28 40 L52 40 L58 66 Z" fill="#facc15" stroke="#a855f7" stroke-width="2.2"/><circle cx="40" cy="32" r="13" fill="#fde047"/><ellipse cx="40" cy="27" rx="8" ry="5" fill="#9333ea"/></svg>`
  },
  ssj_goku: {
    id: 'ssj_goku', universe: 'dragonball', ownerChar: 'goku', name: 'Siêu Saiyan Blue Goku', tribe: 'Chiến Binh', level: 4,
    hp: 45, atk: 45, def: 30, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'MAGIC', mult: 2 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }
    ],
    magic: { name: 'Dịch Chuyển Tức Thời Kamehameha', costs: { MAGIC: 2, MOVE: 1, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 4, targetType: 'EMPTY_TILE', type: 'TELEPORT_SHOCK', landingShock: 22, fxStyle: 'TELEPORT', desc: 'Cần 2✨ + 1👟 + 1⚔️ (Hồi 2 lượt): Dịch chuyển tức thời tới ô trống tầm 4 ô và nổ Kamehameha 22 sát thương quanh điểm đáp!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L28 40 L52 40 L62 68 Z" fill="#ea580c" stroke="#38bdf8" stroke-width="2.4"/><polygon points="20,34 18,12 34,20 42,6 50,20 64,12 60,34" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.8"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/></svg>`
  },
  shenron_dragon: {
    id: 'shenron_dragon', universe: 'dragonball', ownerChar: 'goku', name: 'Rồng Thần Vũ Trụ Shenron', tribe: 'Rồng', level: 4,
    hp: 45, atk: 42, def: 35, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'MAGIC', mult: 2 },
      { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    magic: { name: 'Thần Long Đại Hỏa Pháo', costs: { MAGIC: 3, ATK: 1 }, cooldown: 2, mustNotMoved: true, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 35, splash: 15, fxStyle: 'FIRE', desc: 'Cần 3✨ + 1⚔️ & Đứng yên (Hồi 2 lượt): Gây 35 sát thương + 15 nổ lan tầm 3 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 64 Q10 40 40 42 Q68 44 44 18" fill="none" stroke="#16a34a" stroke-width="13" stroke-linecap="round"/><circle cx="44" cy="18" r="10" fill="#22c55e" stroke="#fde047" stroke-width="2"/><circle cx="41" cy="17" r="2.5" fill="#ef4444"/></svg>`
  },
  broly_legendary: {
    id: 'broly_legendary', universe: 'dragonball', ownerChar: 'goku', name: 'Siêu Saiyan Huyền Thoại Broly', tribe: 'Chiến Binh', level: 4,
    hp: 50, atk: 46, def: 32, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Chiến thần cuồng nộ của vũ trụ Dragon Ball!',
    magic: { name: 'Omega Blaster Hủy Diệt', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 36, splash: 12, fxStyle: 'WIND_SPIRAL', desc: 'Cần 3✨ + 2⚔️ (Hồi 2 lượt): Cầu năng lượng xanh lục gây 36 sát thương + 12 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 68 L24 38 L56 38 L64 68 Z" fill="#16a34a" stroke="#fde047" stroke-width="2.4"/><polygon points="18,34 16,10 34,20 40,4 46,20 64,10 62,34" fill="#4ade80" stroke="#bbf7d0" stroke-width="1.8"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/></svg>`
  },

  // ======================= ONE PIECE UNIVERSE (Monkey D. Luffy) =======================
  chopper_guard: {
    id: 'chopper_guard', universe: 'onepiece', ownerChar: 'luffy', name: 'Bác Sĩ Tuần Lộc Chopper', tribe: 'Thông Linh', level: 1,
    hp: 15, atk: 12, def: 18, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    trap: { name: 'Guard Point Lông Xù', cost: 1, type: 'ABSORB', value: 20, desc: 'Tốn 1⚡ khi bị đánh: Phồng lông hấp thụ giảm 20 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="46" r="18" fill="#b45309"/><path d="M22 32 L58 32 L54 14 L26 14 Z" fill="#ec4899" stroke="#f9a8d4" stroke-width="1.8"/><line x1="36" y1="23" x2="44" y2="23" stroke="#fff" stroke-width="2.5"/><line x1="40" y1="19" x2="40" y2="27" stroke="#fff" stroke-width="2.5"/></svg>`
  },
  nami_zeus: {
    id: 'nami_zeus', universe: 'onepiece', ownerChar: 'luffy', name: 'Hoa Tiêu Nami & Mây Zeus', tribe: 'Phù Thủy', level: 1,
    hp: 15, atk: 15, def: 10, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    magic: { name: 'Sét Đánh Tempo', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 12, fxStyle: 'LIGHTNING', desc: 'Cần 1✨: Gọi mây Zeus giật sét gây 12 sát thương tầm 2 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M24 66 L30 42 L50 42 L56 66 Z" fill="#0284c7"/><circle cx="40" cy="34" r="12" fill="#fed7aa"/><path d="M24 32 Q40 12 56 32" fill="#f97316"/><ellipse cx="64" cy="20" rx="10" ry="7" fill="#f8fafc"/></svg>`
  },
  sanji_skywalk: {
    id: 'sanji_skywalk', universe: 'onepiece', ownerChar: 'luffy', name: 'Hắc Cước Sanji Diable', tribe: 'Chiến Binh', level: 2,
    hp: 22, atk: 24, def: 16, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 1 }, { type: 'MAGIC', mult: 1 }
    ],
    passiveDesc: 'Nguyệt Bộ Sky Walk: Vừa Bay vượt đầu vừa Thần Tốc (1👟 đi 2 ô)!',
    magic: { name: 'Ác Ma Cước Hỏa Diễm', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'DIAMOND', range: 1, targetType: 'ENEMY', type: 'DAMAGE', value: 18, burn: 5, fxStyle: 'FIRE', desc: 'Cần 1✨ + 1⚔️: Đá lửa cận chiến gây 18 sát thương + Bỏng -5 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 66 L28 40 L52 40 L58 66 Z" fill="#0f172a" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="34" r="11" fill="#fed7aa"/><path d="M27 24 Q42 14 54 32 L38 36 Z" fill="#facc15"/></svg>`
  },
  law_room: {
    id: 'law_room', universe: 'onepiece', ownerChar: 'luffy', name: 'Bác Sĩ Tử Thần Trafalgar Law', tribe: 'Huyết Kế', level: 2,
    hp: 22, atk: 22, def: 18, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'ROOM — Shambles Hoán Vị', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 4, targetType: 'ANY_UNIT', type: 'SWAP_POS', fxStyle: 'TELEPORT', desc: 'Cần 1✨ + 1⚡: Mở lồng ROOM hoán đổi tức thời vị trí với bất kỳ quái thú nào trong tầm 4 ô!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="32" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="5 3"/><path d="M22 66 L28 42 L52 42 L58 66 Z" fill="#1e293b" stroke="#facc15" stroke-width="2"/><ellipse cx="40" cy="24" rx="16" ry="8" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/><circle cx="40" cy="36" r="10" fill="#fed7aa"/></svg>`
  },
  zoro_enma: {
    id: 'zoro_enma', universe: 'onepiece', ownerChar: 'luffy', name: 'Thợ Săn Hải Tặc Zoro Enma', tribe: 'Chiến Binh', level: 3,
    hp: 34, atk: 36, def: 22, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Tam Kiếm Phái: Luyện Ngục Quỷ Trảm', costs: { ATK: 2, MAGIC: 1 }, cooldown: 2, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 28, fxStyle: 'WIND_SPIRAL', desc: 'Cần 2⚔️ + 1✨ (Trục thẳng 2 ô, Hồi 2 lượt): Chém Bá Vương Enma gây 28 sát thương xuyên giáp!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 66 L26 40 L54 40 L60 66 Z" fill="#14532d" stroke="#dc2626" stroke-width="2.2"/><circle cx="40" cy="32" r="12" fill="#22c55e"/><line x1="10" y1="54" x2="70" y2="20" stroke="#a855f7" stroke-width="3.5"/></svg>`
  },
  ace_firefist: {
    id: 'ace_firefist', universe: 'onepiece', ownerChar: 'luffy', name: 'Hỏa Quyền Portgas D. Ace', tribe: 'Huyết Kế', level: 3,
    hp: 32, atk: 34, def: 20, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 1 }
    ],
    magic: { name: 'Đại Viêm Đế Hỏa Cầu', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 25, burn: 8, fxStyle: 'FIRE', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Mặt trời lửa Đại Viêm Đế gây 25 sát thương + Bỏng -8 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="24" rx="22" ry="7" fill="#f97316" stroke="#7c2d12" stroke-width="2"/><path d="M22 68 L28 42 L52 42 L58 68 Z" fill="#9a3412" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/><circle cx="64" cy="40" r="9" fill="#f97316" stroke="#fde047" stroke-width="2"/></svg>`
  },
  gear5_luffy: {
    id: 'gear5_luffy', universe: 'onepiece', ownerChar: 'luffy', name: 'Thần Mặt Trời Luffy Gear 5', tribe: 'Huyết Kế', level: 4,
    hp: 45, atk: 45, def: 30, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'MAGIC', mult: 2 },
      { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'TRAP', mult: 2 }
    ],
    magic: { name: 'Bajrang Gun Thần Quyền', costs: { MAGIC: 2, ATK: 2 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 34, splash: 12, fxStyle: 'LIGHTNING', desc: 'Cần 2✨ + 2⚔️ (Hồi 2 lượt): Nắm đấm khổng lồ quấn Haki Bá Vương gây 34 sát thương + 12 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="30" fill="none" stroke="#f8fafc" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M22 66 L28 40 L52 40 L58 66 Z" fill="#f8fafc" stroke="#c084fc" stroke-width="2.2"/><polygon points="22,32 24,10 40,6 56,10 58,32" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.8"/><circle cx="40" cy="35" r="11" fill="#fed7aa"/></svg>`
  },
  kaido_dragon: {
    id: 'kaido_dragon', universe: 'onepiece', ownerChar: 'luffy', name: 'Tứ Hoàng Bách Thú Kaido', tribe: 'Rồng', level: 4,
    hp: 50, atk: 44, def: 35, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'DEF', mult: 2 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    magic: { name: 'Nhiệt Tức Bolo Breath', costs: { MAGIC: 3, ATK: 1 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 34, burn: 8, fxStyle: 'FIRE', desc: 'Cần 3✨ + 1⚔️ (Trục thẳng 4 ô, Hồi 2 lượt): Khè cột lửa hủy diệt gây 34 sát thương + Bỏng -8 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 64 Q10 38 40 42 Q68 44 42 18" fill="none" stroke="#0284c7" stroke-width="14" stroke-linecap="round"/><polygon points="30,18 24,4 38,14 48,14 58,4 52,18" fill="#fde047"/><circle cx="42" cy="19" r="9" fill="#38bdf8"/></svg>`
  },
  shanks_redhair: {
    id: 'shanks_redhair', universe: 'onepiece', ownerChar: 'luffy', name: 'Tứ Hoàng Tóc Đỏ Shanks', tribe: 'Chiến Binh', level: 4,
    hp: 44, atk: 48, def: 30, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'MOVE', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }
    ],
    passiveDesc: 'Haki Bá Vương Tối Thượng: Đi 2 ô mỗi 1👟 Bước Chân!',
    magic: { name: 'Thần Tỵ — Kamusari', costs: { MAGIC: 2, ATK: 2 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 38, fxStyle: 'DARK_MAGIC', desc: 'Cần 2✨ + 2⚔️ (Trục thẳng 4 ô, Hồi 2 lượt): Nhát chém Haki Đỏ xuyên 4 ô gây 38 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 40 L54 40 L62 68 Z" fill="#090d16" stroke="#ef4444" stroke-width="2.2"/><circle cx="40" cy="34" r="11" fill="#fed7aa"/><path d="M26 28 Q40 10 54 28" fill="#dc2626"/><line x1="12" y1="62" x2="70" y2="16" stroke="#ef4444" stroke-width="4"/></svg>`
  },

  // ======================= POKEMON GEN 1 & LEGENDARY UNIVERSE (Ash Ketchum) =======================
  pikachu: {
    id: 'pikachu', universe: 'pokemon', ownerChar: 'ash', name: 'Pikachu Điện Quang', tribe: 'Thông Linh', level: 1,
    hp: 15, atk: 16, def: 12, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Tốc Độ Tia Chớp: Mỗi 1👟 Bước Chân chạy nhanh 2 ô!',
    magic: { name: 'Thập Vạn Vôn (Thunderbolt)', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 14, fxStyle: 'LIGHTNING', desc: 'Cần 1✨: Phóng tia sét vàng tầm 2 ô gây 14 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="24,30 14,8 34,24" fill="#facc15" stroke="#854d0e" stroke-width="2"/><polygon points="14,8 21,16 18,19" fill="#0f172a"/><polygon points="56,30 66,8 46,24" fill="#facc15" stroke="#854d0e" stroke-width="2"/><polygon points="66,8 59,16 62,19" fill="#0f172a"/><circle cx="40" cy="44" r="20" fill="#fde047" stroke="#ca8a04" stroke-width="2"/><circle cx="32" cy="42" r="2.8" fill="#0f172a"/><circle cx="48" cy="42" r="2.8" fill="#0f172a"/><circle cx="27" cy="49" r="4" fill="#ef4444"/><circle cx="53" cy="49" r="4" fill="#ef4444"/><polygon points="58,58 72,42 64,42 74,26 56,46 64,46" fill="#facc15" stroke="#854d0e" stroke-width="1.5"/></svg>`
  },
  bulbasaur: {
    id: 'bulbasaur', universe: 'pokemon', ownerChar: 'ash', name: 'Bulbasaur Hạt Giống', tribe: 'Thông Linh', level: 1,
    hp: 18, atk: 14, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 1 }, { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Roi Dây Leo (Vine Whip)', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 12, fxStyle: 'WIND_SPIRAL', desc: 'Cần 1✨: Quất roi dây leo tầm 2 ô gây 12 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M24 38 Q40 10 56 38 Z" fill="#16a34a" stroke="#14532d" stroke-width="2"/><ellipse cx="40" cy="52" rx="22" ry="15" fill="#2dd4bf" stroke="#0f766e" stroke-width="2"/><circle cx="32" cy="50" r="3" fill="#dc2626"/><circle cx="48" cy="50" r="3" fill="#dc2626"/><path d="M18 52 Q10 38 20 30 M62 52 Q70 38 60 30" fill="none" stroke="#22c55e" stroke-width="3" stroke-linecap="round"/></svg>`
  },
  squirtle: {
    id: 'squirtle', universe: 'pokemon', ownerChar: 'ash', name: 'Squirtle Giáp Mai', tribe: 'Thông Linh', level: 1,
    hp: 16, atk: 13, def: 18, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    trap: { name: 'Rút Vào Mai (Withdraw)', cost: 1, type: 'ABSORB', value: 18, desc: 'Tốn 1⚡ khi bị đánh: Thu mình vào mai rùa hấp thụ 18 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="44" cy="50" rx="18" ry="16" fill="#b45309" stroke="#fef08a" stroke-width="2.5"/><circle cx="34" cy="34" r="14" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/><circle cx="29" cy="32" r="2.6" fill="#0f172a"/><circle cx="39" cy="32" r="2.6" fill="#0f172a"/><path d="M58 56 Q72 52 66 40" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/></svg>`
  },
  charmander: {
    id: 'charmander', universe: 'pokemon', ownerChar: 'ash', name: 'Charmander Đuôi Lửa', tribe: 'Rồng', level: 1,
    hp: 15, atk: 17, def: 10, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 1 }, { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Phun Than Hồng (Ember)', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 11, burn: 5, fxStyle: 'FIRE', desc: 'Cần 1✨: Phun lửa tầm 2 ô gây 11 sát thương + Bỏng -5 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="38" cy="52" rx="16" ry="16" fill="#f97316" stroke="#c2410c" stroke-width="2"/><ellipse cx="38" cy="54" rx="9" ry="10" fill="#fde047"/><circle cx="38" cy="30" r="13" fill="#f97316" stroke="#c2410c" stroke-width="2"/><circle cx="33" cy="29" r="2.5" fill="#0f172a"/><circle cx="43" cy="29" r="2.5" fill="#0f172a"/><path d="M54 56 Q68 54 66 36" fill="none" stroke="#f97316" stroke-width="5" stroke-linecap="round"/><path d="M66 36 Q60 24 68 18 Q74 26 66 36 Z" fill="#fde047" stroke="#ef4444" stroke-width="1.5"/></svg>`
  },
  eevee: {
    id: 'eevee', universe: 'pokemon', ownerChar: 'ash', name: 'Eevee Tiến Hóa', tribe: 'Thông Linh', level: 1,
    hp: 15, atk: 15, def: 14, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Linh hoạt tiến hóa: Tốc độ 2 ô mỗi 1👟 Bước Chân!',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="26,30 16,10 36,24" fill="#a16207" stroke="#713f12" stroke-width="2"/><polygon points="54,30 64,10 44,24" fill="#a16207" stroke="#713f12" stroke-width="2"/><ellipse cx="40" cy="56" rx="18" ry="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><circle cx="40" cy="36" r="15" fill="#b45309" stroke="#78350f" stroke-width="2"/><circle cx="34" cy="35" r="2.6" fill="#0f172a"/><circle cx="46" cy="35" r="2.6" fill="#0f172a"/></svg>`
  },
  gengar: {
    id: 'gengar', universe: 'pokemon', ownerChar: 'ash', name: 'Bóng Ma Gengar', tribe: 'Ác Quỷ', level: 2,
    hp: 22, atk: 24, def: 16, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'U Linh Xuyên Tường: Bay vượt quái thú & Quả Cầu Bóng Tối!',
    magic: { name: 'Quả Cầu Bóng Tối (Shadow Ball)', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 18, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚡: Ném cầu ma thuật tầm 3 ô gây 18 sát thương + Trói Chân 1 lượt!' },
    trap: { name: 'Ẩn Bóng Đêm', cost: 1, type: 'EVADE', desc: 'Tốn 1⚡ khi bị đánh: Tan vào bóng tối né 100% sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="18,32 14,10 34,22 40,14 46,22 66,10 62,32 66,58 14,58" fill="#581c87" stroke="#c084fc" stroke-width="2.2"/><polygon points="24,38 36,42 26,46" fill="#ef4444"/><polygon points="56,38 44,42 54,46" fill="#ef4444"/><path d="M24 52 Q40 64 56 52 Z" fill="#f8fafc" stroke="#1e1b4b" stroke-width="1.5"/></svg>`
  },
  snorlax: {
    id: 'snorlax', universe: 'pokemon', ownerChar: 'ash', name: 'Snorlax Khổng Lồ', tribe: 'Thông Linh', level: 2,
    hp: 34, atk: 22, def: 24, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Bức Tường Thép Gen 1 với 34 HP & 24 DEF cực trâu!',
    magic: { name: 'Ngủ Say Hồi Phục (Rest)', costs: { MAGIC: 1, DEF: 1 }, cooldown: 2, shape: 'SELF', range: 0, targetType: 'SELF', type: 'BUFF_SELF', value: 10, fxStyle: 'LIGHT_BEAM', desc: 'Cần 1✨ + 1🛡️ (Hồi 2 lượt): Bùng sức mạnh tăng +10 ATK trong lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="48" r="24" fill="#0f4c5c" stroke="#38bdf8" stroke-width="2"/><circle cx="40" cy="52" r="16" fill="#fef3c7"/><circle cx="40" cy="24" r="14" fill="#0f4c5c" stroke="#38bdf8" stroke-width="2"/><polygon points="28,16 24,6 34,12 M52,16 56,6 46,12" fill="#0f4c5c"/><circle cx="40" cy="26" r="10" fill="#fef3c7"/><line x1="33" y1="24" x2="38" y2="24" stroke="#0f172a" stroke-width="2.2"/><line x1="42" y1="24" x2="47" y2="24" stroke="#0f172a" stroke-width="2.2"/></svg>`
  },
  gyarados: {
    id: 'gyarados', universe: 'pokemon', ownerChar: 'ash', name: 'Thủy Long Gyarados', tribe: 'Rồng', level: 2,
    hp: 26, atk: 27, def: 18, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Bạo Long Đại Dương: Bay vượt địa hình & Phun Thủy Pháo!',
    magic: { name: 'Thủy Pháo (Hydro Pump)', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 21, fxStyle: 'LIGHT_BEAM', desc: 'Cần 1✨ + 1⚔️ (Trục thẳng 3 ô): Phun cột nước áp lực cao gây 21 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 62 Q12 36 40 42 Q66 46 44 18" fill="none" stroke="#0284c7" stroke-width="13" stroke-linecap="round"/><polygon points="30,22 20,10 36,16 48,10 56,22" fill="#38bdf8" stroke="#fde047" stroke-width="1.8"/><circle cx="42" cy="22" r="9" fill="#0284c7"/><circle cx="39" cy="21" r="2.2" fill="#ef4444"/></svg>`
  },
  charizard: {
    id: 'charizard', universe: 'pokemon', ownerChar: 'ash', name: 'Hỏa Long Charizard', tribe: 'Rồng', level: 3,
    hp: 34, atk: 36, def: 22, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Át Chủ Bài Của Ash: Bay vượt mọi quái thú & Thiêu Đốt!',
    magic: { name: 'Phun Lửa Đại Hỏa (Fire Blast)', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 26, burn: 8, fxStyle: 'FIRE', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Bắn chữ Đại Hỏa tầm 3 ô gây 26 sát thương + Bỏng -8 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,14 14,54" fill="#0f766e" stroke="#f97316" stroke-width="2.2"/><polygon points="40,42 76,14 66,54" fill="#0f766e" stroke="#f97316" stroke-width="2.2"/><ellipse cx="40" cy="50" rx="15" ry="18" fill="#ea580c" stroke="#fde047" stroke-width="2"/><ellipse cx="40" cy="52" rx="9" ry="11" fill="#fde047"/><polygon points="28,32 26,14 36,22 44,22 54,14 52,32" fill="#f97316" stroke="#c2410c" stroke-width="1.8"/><circle cx="36" cy="28" r="2.2" fill="#38bdf8"/><circle cx="44" cy="28" r="2.2" fill="#38bdf8"/></svg>`
  },
  dragonite: {
    id: 'dragonite', universe: 'pokemon', ownerChar: 'ash', name: 'Thần Long Dragonite', tribe: 'Rồng', level: 3,
    hp: 36, atk: 34, def: 26, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }
    ],
    passiveDesc: 'Siêu Tốc Độ Kanto: Vừa Bay vừa đi 2 ô mỗi 1👟 Bước Chân!',
    magic: { name: 'Tia Hủy Diệt (Hyper Beam)', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 28, fxStyle: 'LIGHT_BEAM', desc: 'Cần 2✨ + 1⚔️ (Trục thẳng 3 ô, Hồi 2 lượt): Bắn tia Hyper Beam gây 28 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 8,18 18,52" fill="#0d9488" stroke="#f59e0b" stroke-width="2"/><polygon points="40,42 72,18 62,52" fill="#0d9488" stroke="#f59e0b" stroke-width="2"/><ellipse cx="40" cy="50" rx="16" ry="18" fill="#f59e0b" stroke="#b45309" stroke-width="2"/><ellipse cx="40" cy="52" rx="10" ry="12" fill="#fef3c7"/><circle cx="40" cy="26" r="12" fill="#f59e0b" stroke="#b45309" stroke-width="2"/><path d="M35 16 Q32 6 26 10 M45 16 Q48 6 54 10" fill="none" stroke="#fde047" stroke-width="2.2"/></svg>`
  },
  articuno: {
    id: 'articuno', universe: 'pokemon', ownerChar: 'ash', name: 'Băng Điểu Articuno', tribe: 'Phù Thủy', level: 3,
    hp: 32, atk: 32, def: 28, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Huyền Thoại Băng Giá: Bay & Đóng Băng trói chân kẻ địch!',
    magic: { name: 'Bão Tuyết (Blizzard)', costs: { MAGIC: 2, DEF: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 24, stun: true, fxStyle: 'WIND_SPIRAL', desc: 'Cần 2✨ + 1🛡️ (Hồi 2 lượt): Bão tuyết tầm 3 ô gây 24 sát thương + Đóng Băng Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,40 4,14 14,54" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2.2"/><polygon points="40,40 76,14 66,54" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2.2"/><ellipse cx="40" cy="48" rx="13" ry="18" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/><polygon points="32,26 40,8 48,26" fill="#0369a1" stroke="#e0f2fe" stroke-width="1.6"/><circle cx="40" cy="28" r="9" fill="#38bdf8"/></svg>`
  },
  zapdos: {
    id: 'zapdos', universe: 'pokemon', ownerChar: 'ash', name: 'Lôi Điểu Zapdos', tribe: 'Phù Thủy', level: 3,
    hp: 32, atk: 36, def: 22, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 1 }
    ],
    passiveDesc: 'Huyền Thoại Sấm Sét: Bay & Siêu Tốc Độ 2 ô mỗi 1👟!',
    magic: { name: 'Lôi Đình (Thunder)', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 26, splash: 10, fxStyle: 'LIGHTNING', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Giáng sét tầm 3 ô gây 26 sát thương + 10 lan xung quanh!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 2,16 16,38 6,52 28,48" fill="#facc15" stroke="#0f172a" stroke-width="2"/><polygon points="40,42 78,16 64,38 74,52 52,48" fill="#facc15" stroke="#0f172a" stroke-width="2"/><polygon points="28,28 40,8 52,28 48,58 32,58" fill="#fde047" stroke="#854d0e" stroke-width="2"/><polygon points="37,32 43,32 40,42" fill="#f97316"/></svg>`
  },
  moltres: {
    id: 'moltres', universe: 'pokemon', ownerChar: 'ash', name: 'Hỏa Điểu Moltres', tribe: 'Rồng', level: 3,
    hp: 34, atk: 36, def: 22, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Phượng Hoàng Lửa Kanto: Bay & Thiêu cháy toàn chiến trường!',
    magic: { name: 'Hỏa Diệm Thiên Đường (Sky Attack)', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 27, burn: 8, fxStyle: 'FIRE', desc: 'Cần 2✨ + 1⚔️ (Trục thẳng 3 ô, Hồi 2 lượt): Lao rực lửa gây 27 sát thương + Bỏng -8 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,10 14,52" fill="#ef4444" stroke="#fde047" stroke-width="2.2"/><polygon points="40,42 76,10 66,52" fill="#ef4444" stroke="#fde047" stroke-width="2.2"/><ellipse cx="40" cy="48" rx="13" ry="18" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/><polygon points="32,24 40,6 48,24" fill="#ef4444"/><circle cx="40" cy="28" r="9" fill="#fde047"/></svg>`
  },
  mewtwo: {
    id: 'mewtwo', universe: 'pokemon', ownerChar: 'ash', name: 'Huyền Thoại Mewtwo', tribe: 'Phù Thủy', level: 4,
    hp: 46, atk: 46, def: 34, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Pokémon Huyền Thoại Tối Thượng Gen 1: Bay & Sóng Tâm Linh hủy diệt!',
    magic: { name: 'Tâm Linh Hủy Diệt (Psystrike)', costs: { MAGIC: 3, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 36, splash: 14, fxStyle: 'DARK_MAGIC', desc: 'Cần 3✨ + 1⚔️ (Hồi 2 lượt): Sóng siêu năng lực tầm 3 ô gây 36 sát thương + 14 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="32" fill="none" stroke="#c084fc" stroke-width="2" stroke-dasharray="5 3"/><path d="M50 62 Q72 58 68 34" fill="none" stroke="#a855f7" stroke-width="7" stroke-linecap="round"/><ellipse cx="40" cy="52" rx="14" ry="16" fill="#e2e8f0" stroke="#9333ea" stroke-width="2"/><ellipse cx="40" cy="56" rx="10" ry="10" fill="#a855f7"/><polygon points="30,24 26,10 36,18 44,18 54,10 50,24" fill="#e2e8f0" stroke="#9333ea" stroke-width="1.8"/><circle cx="40" cy="28" r="11" fill="#e2e8f0" stroke="#9333ea" stroke-width="1.8"/><polygon points="33,27 38,29 34,31" fill="#9333ea"/><polygon points="47,27 42,29 46,31" fill="#9333ea"/></svg>`
  },

  // ======================= POKEMON GEN 1 — MISTY & BROCK =======================
  staryu: {
    id: 'staryu', universe: 'pokemon', ownerChar: 'misty', name: 'Staryu Sao Biển', tribe: 'Thông Linh', level: 1,
    hp: 15, atk: 15, def: 14, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Xoay Tốc Độ Nước: Đi 2 ô mỗi 1👟 Bước Chân!',
    magic: { name: 'Súng Nước (Water Gun)', costs: { MAGIC: 1 }, cooldown: 0, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 12, fxStyle: 'WATER', desc: 'Cần 1✨ (Trục thẳng 2 ô): Phun tia nước gây 12 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,8 49,30 72,32 54,48 60,70 40,57 20,70 26,48 8,32 31,30" fill="#b45309" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="42" r="9" fill="#ef4444" stroke="#fde047" stroke-width="2.2"/></svg>`
  },
  psyduck: {
    id: 'psyduck', universe: 'pokemon', ownerChar: 'misty', name: 'Psyduck Đau Đầu', tribe: 'Phù Thủy', level: 1,
    hp: 16, atk: 14, def: 13, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Hỗn Loạn Tâm Linh (Confusion)', costs: { MAGIC: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 13, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨: Sóng tâm linh tầm 2 ô gây 13 sát thương + Trói Chân 1 lượt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="48" rx="20" ry="20" fill="#facc15" stroke="#a16207" stroke-width="2"/><ellipse cx="40" cy="46" rx="12" ry="7" fill="#fef3c7" stroke="#ca8a04" stroke-width="1.6"/><circle cx="32" cy="36" r="4" fill="#fff"/><circle cx="32" cy="36" r="1.5" fill="#0f172a"/><circle cx="48" cy="36" r="4" fill="#fff"/><circle cx="48" cy="36" r="1.5" fill="#0f172a"/></svg>`
  },
  starmie: {
    id: 'starmie', universe: 'pokemon', ownerChar: 'misty', name: 'Starmie Ngọc Bích', tribe: 'Phù Thủy', level: 2,
    hp: 24, atk: 24, def: 18, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Át chủ bài của Misty: Bay lượn & Tốc độ 2 ô mỗi 1👟!',
    magic: { name: 'Tia Bong Bóng (Bubble Beam)', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 20, fxStyle: 'WATER', desc: 'Cần 1✨ + 1⚔️: Bắn chùm bong bóng áp suất tầm 3 ô gây 20 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,6 48,28 72,30 52,46 60,70 40,56 20,70 28,46 8,30 32,28" fill="#7e22ce" stroke="#e9d5ff" stroke-width="2"/><circle cx="40" cy="40" r="10" fill="#ef4444" stroke="#fde047" stroke-width="2.5"/></svg>`
  },
  vaporeon: {
    id: 'vaporeon', universe: 'pokemon', ownerChar: 'misty', name: 'Vaporeon Thủy Tinh', tribe: 'Thông Linh', level: 2,
    hp: 28, atk: 20, def: 22, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    trap: { name: 'Giáp Axit Hòa Tan', cost: 1, type: 'ABSORB', value: 22, desc: 'Tốn 1⚡ khi bị đánh: Hóa lỏng thành nước hấp thụ 22 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="52" rx="18" ry="15" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/><polygon points="22,36 10,20 30,28 M58,36 70,20 50,28" fill="#fef08a" stroke="#0284c7" stroke-width="1.5"/><circle cx="40" cy="34" r="13" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/><circle cx="35" cy="33" r="2.4" fill="#0f172a"/><circle cx="45" cy="33" r="2.4" fill="#0f172a"/></svg>`
  },
  lapras: {
    id: 'lapras', universe: 'pokemon', ownerChar: 'misty', name: 'Lapras Khúc Ca Băng', tribe: 'Thông Linh', level: 3,
    hp: 38, atk: 30, def: 28, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 1 }
    ],
    magic: { name: 'Tia Băng Giá (Ice Beam)', costs: { MAGIC: 2, DEF: 1 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 25, stun: true, fxStyle: 'WATER', desc: 'Cần 2✨ + 1🛡️ (Trục thẳng 3 ô, Hồi 2 lượt): Bắn tia băng gây 25 sát thương + Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="44" cy="54" rx="22" ry="14" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/><path d="M26 54 Q20 26 32 18" fill="none" stroke="#38bdf8" stroke-width="10" stroke-linecap="round"/><circle cx="34" cy="18" r="9" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/><circle cx="31" cy="17" r="2.2" fill="#0f172a"/></svg>`
  },
  blastoise: {
    id: 'blastoise', universe: 'pokemon', ownerChar: 'misty', name: 'Pháo Đài Blastoise', tribe: 'Thông Linh', level: 4,
    hp: 48, atk: 42, def: 38, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'DEF', mult: 3 }, { type: 'MAGIC', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Song Pháo Thủy Lực Gen 1 với giáp 38 DEF bất khả xâm phạm!',
    magic: { name: 'Đại Thủy Pháo (Hydro Cannon)', costs: { MAGIC: 2, DEF: 2 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 36, splash: 12, fxStyle: 'WATER', desc: 'Cần 2✨ + 2🛡️ (Trục thẳng 4 ô, Hồi 2 lượt): Bắn song pháo gây 36 sát thương + 12 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="48" rx="24" ry="22" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2.2"/><ellipse cx="40" cy="50" rx="15" ry="15" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><rect x="14" y="14" width="10" height="20" rx="3" fill="#94a3b8" stroke="#f8fafc" stroke-width="1.6" transform="rotate(-22 19 24)"/><rect x="56" y="14" width="10" height="20" rx="3" fill="#94a3b8" stroke="#f8fafc" stroke-width="1.6" transform="rotate(22 61 24)"/><circle cx="40" cy="28" r="12" fill="#2563eb"/></svg>`
  },
  geodude: {
    id: 'geodude', universe: 'pokemon', ownerChar: 'brock', name: 'Geodude Nắm Đấm Đá', tribe: 'Chiến Binh', level: 1,
    hp: 16, atk: 16, def: 18, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 1 }, { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Chiến binh đá tảng tuyến đầu của Brock (18 DEF).',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="42" r="18" fill="#78716c" stroke="#d6d3d1" stroke-width="2.2"/><path d="M22 44 L8 34 M58 44 L72 34" stroke="#78716c" stroke-width="7" stroke-linecap="round"/><line x1="31" y1="38" x2="38" y2="41" stroke="#0f172a" stroke-width="2.5"/><line x1="49" y1="38" x2="42" y2="41" stroke="#0f172a" stroke-width="2.5"/></svg>`
  },
  vulpix: {
    id: 'vulpix', universe: 'pokemon', ownerChar: 'brock', name: 'Vulpix Lục Vĩ Hỏa', tribe: 'Thông Linh', level: 1,
    hp: 14, atk: 15, def: 12, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    magic: { name: 'Vòng Xoáy Lửa (Fire Spin)', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 11, burn: 5, fxStyle: 'FIRE', desc: 'Cần 1✨: Cuộn lửa tầm 2 ô gây 11 sát thương + Bỏng -5 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="48" r="16" fill="#c2410c" stroke="#fdba74" stroke-width="2"/><circle cx="40" cy="28" r="12" fill="#ea580c"/><circle cx="58" cy="40" r="8" fill="#f97316"/><circle cx="62" cy="52" r="8" fill="#f97316"/></svg>`
  },
  onix: {
    id: 'onix', universe: 'pokemon', ownerChar: 'brock', name: 'Mãng Xà Đá Onix', tribe: 'Rồng', level: 2,
    hp: 30, atk: 22, def: 26, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Át chủ bài của Brock: Cơ thể đá tảng 26 DEF cực cứng!',
    magic: { name: 'Lở Đá (Rock Slide)', costs: { ATK: 1, DEF: 1 }, cooldown: 1, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 20, stun: true, fxStyle: 'FIRE', desc: 'Cần 1⚔️ + 1🛡️: Đè đá tầm 2 ô gây 20 sát thương + Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="24" cy="60" r="9" fill="#57534e" stroke="#a8a29e" stroke-width="2"/><circle cx="38" cy="56" r="11" fill="#57534e" stroke="#a8a29e" stroke-width="2"/><circle cx="52" cy="44" r="12" fill="#78716c" stroke="#d6d3d1" stroke-width="2"/><polygon points="36,24 44,6 52,24" fill="#d6d3d1"/><circle cx="44" cy="26" r="13" fill="#78716c" stroke="#d6d3d1" stroke-width="2"/></svg>`
  },
  rhydon: {
    id: 'rhydon', universe: 'pokemon', ownerChar: 'brock', name: 'Tê Giác Thiết Giáp Rhydon', tribe: 'Chiến Binh', level: 2,
    hp: 28, atk: 26, def: 24, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }
    ],
    magic: { name: 'Sừng Khoan (Horn Drill)', costs: { ATK: 2 }, cooldown: 1, shape: 'LINE', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 22, fxStyle: 'WIND_SPIRAL', desc: 'Cần 2⚔️ (Trục thẳng 2 ô): Húc khoan xuyên giáp gây 22 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="50" rx="22" ry="18" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/><polygon points="34,26 40,6 46,26" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/><circle cx="40" cy="30" r="13" fill="#64748b"/></svg>`
  },
  golem_rock: {
    id: 'golem_rock', universe: 'pokemon', ownerChar: 'brock', name: 'Cự Thạch Golem', tribe: 'Chiến Binh', level: 3,
    hp: 36, atk: 34, def: 32, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Động Đất (Earthquake)', costs: { ATK: 2, DEF: 1 }, cooldown: 2, shape: 'AROUND_8', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 25, splash: 12, fxStyle: 'FIRE', desc: 'Cần 2⚔️ + 1🛡️ (Hồi 2 lượt): Rung chuyển mặt đất gây 25 sát thương + 12 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="42" r="26" fill="#57534e" stroke="#a8a29e" stroke-width="2.5"/><path d="M24 30 L56 30 M20 46 L60 46 M34 18 L46 66" stroke="#292524" stroke-width="2"/><circle cx="34" cy="38" r="3" fill="#ef4444"/><circle cx="46" cy="38" r="3" fill="#ef4444"/></svg>`
  },
  aerodactyl: {
    id: 'aerodactyl', universe: 'pokemon', ownerChar: 'brock', name: 'Cổ Long Aerodactyl', tribe: 'Rồng', level: 3,
    hp: 32, atk: 36, def: 22, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Khủng Long Hóa Thạch: Bay vượt địa hình & Siêu tốc độ 2 ô/1👟!',
    magic: { name: 'Sức Mạnh Cổ Đại (Ancient Power)', costs: { MAGIC: 1, ATK: 2 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 26, fxStyle: 'WIND_SPIRAL', desc: 'Cần 1✨ + 2⚔️ (Hồi 2 lượt): Bắn thiên thạch cổ đại gây 26 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,14 14,52" fill="#7c3aed" stroke="#c4b5fd" stroke-width="2"/><polygon points="40,42 76,14 66,52" fill="#7c3aed" stroke="#c4b5fd" stroke-width="2"/><polygon points="28,36 40,12 52,36 44,60 36,60" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/></svg>`
  },
  venusaur: {
    id: 'venusaur', universe: 'pokemon', ownerChar: 'brock', name: 'Diệu Hoa Venusaur', tribe: 'Thông Linh', level: 4,
    hp: 48, atk: 42, def: 36, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'DEF', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Vua Hệ Cỏ Gen 1: Hấp thụ ánh sáng mặt trời phóng Solar Beam!',
    magic: { name: 'Tia Mặt Trời (Solar Beam)', costs: { MAGIC: 3, DEF: 1 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 37, splash: 12, fxStyle: 'LIGHT_BEAM', desc: 'Cần 3✨ + 1🛡️ (Trục thẳng 4 ô, Hồi 2 lượt): Bắn tia Solar Beam gây 37 sát thương + 12 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="54" rx="24" ry="16" fill="#0d9488" stroke="#5eead4" stroke-width="2"/><polygon points="20,38 40,10 60,38" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/><circle cx="40" cy="28" r="7" fill="#fde047"/><circle cx="32" cy="52" r="3" fill="#ef4444"/><circle cx="48" cy="52" r="3" fill="#ef4444"/></svg>`
  },

  // ======================= NARUTO — KAKASHI EXPANSION =======================
  pakkun_dogs: {
    id: 'pakkun_dogs', universe: 'naruto', ownerChar: 'kakashi', name: 'Nhẫn Khuyển Pakkun', tribe: 'Thông Linh', level: 1,
    hp: 14, atk: 14, def: 13, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Truy vết thần tốc: Đi 2 ô mỗi 1👟 Bước Chân!',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="46" r="18" fill="#92400e" stroke="#fde68a" stroke-width="2"/><polygon points="22,36 16,18 32,28 M58,36 64,18 48,28" fill="#451a03"/><circle cx="34" cy="44" r="2.6" fill="#0f172a"/><circle cx="46" cy="44" r="2.6" fill="#0f172a"/></svg>`
  },
  kamui_shuriken: {
    id: 'kamui_shuriken', universe: 'naruto', ownerChar: 'kakashi', name: 'Phi Tiêu Kamui Không Gian', tribe: 'Huyết Kế', level: 2,
    hp: 22, atk: 24, def: 16, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    magic: { name: 'Lốc Xoáy Kamui', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 20, stun: true, fxStyle: 'TELEPORT', desc: 'Cần 1✨ + 1⚡: Xoáy không gian tầm 3 ô gây 20 sát thương + Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="24" fill="#1e1b4b" stroke="#38bdf8" stroke-width="2.5"/><polygon points="40,10 48,32 70,40 48,48 40,70 32,48 10,40 32,32" fill="#0f172a" stroke="#ef4444" stroke-width="2"/></svg>`
  },
  raikiri_clone: {
    id: 'raikiri_clone', universe: 'naruto', ownerChar: 'kakashi', name: 'Ảnh Phân Thân Lôi Thiết', tribe: 'Nhẫn Giả', level: 3,
    hp: 32, atk: 35, def: 22, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 1 }
    ],
    magic: { name: 'Lôi Thiết Cắt Sét (Raikiri)', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 28, fxStyle: 'LIGHTNING', desc: 'Cần 2✨ + 1⚔️ (Trục thẳng 3 ô, Hồi 2 lượt): Đâm sét Raikiri xuyên giáp gây 28 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 66 L28 40 L52 40 L58 66 Z" fill="#15803d" stroke="#38bdf8" stroke-width="2.2"/><circle cx="40" cy="32" r="12" fill="#e2e8f0"/><circle cx="62" cy="42" r="11" fill="#38bdf8" stroke="#fff" stroke-width="2"/></svg>`
  },
  dms_kakashi: {
    id: 'dms_kakashi', universe: 'naruto', ownerChar: 'kakashi', name: 'Susanoo Song Mangekyou Kakashi', tribe: 'Huyết Kế', level: 4,
    hp: 45, atk: 46, def: 34, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'TRAP', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Susanoo Xanh Ngọc: Bay vượt địa hình & Cắt đứt không gian!',
    magic: { name: 'Kamui Lôi Thiết Tối Thượng', costs: { MAGIC: 3, ATK: 1 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 38, fxStyle: 'LIGHTNING', desc: 'Cần 3✨ + 1⚔️ (Trục thẳng 4 ô, Hồi 2 lượt): Xé không gian gây 38 sát thương hủy diệt!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,10 14,54" fill="#0284c7" stroke="#bae6fd" stroke-width="2.2"/><polygon points="40,42 76,10 66,54" fill="#0284c7" stroke="#bae6fd" stroke-width="2.2"/><path d="M22 68 L28 38 L52 38 L58 68 Z" fill="#0369a1" stroke="#e0f2fe" stroke-width="2.2"/><polygon points="28,32 40,8 52,32 46,42 34,42" fill="#38bdf8"/></svg>`
  },

  // ======================= DRAGON BALL — VEGETA & GOHAN EXPANSION =======================
  raditz_scouter: {
    id: 'raditz_scouter', universe: 'dragonball', ownerChar: 'vegeta', name: 'Chiến Binh Raditz', tribe: 'Chiến Binh', level: 1,
    hp: 15, atk: 16, def: 12, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }
    ],
    passiveDesc: 'Chiến binh Saiyan cấp thấp có khả năng Bay sớm ở 1⭐.',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L26 40 L54 40 L60 68 Z" fill="#1e293b" stroke="#facc15" stroke-width="2"/><polygon points="22,42 18,12 40,8 62,12 58,42" fill="#0f172a"/><circle cx="40" cy="36" r="10" fill="#fed7aa"/><rect x="44" y="33" width="10" height="5" fill="#22c55e"/></svg>`
  },
  nappa_saiyan: {
    id: 'nappa_saiyan', universe: 'dragonball', ownerChar: 'vegeta', name: 'Tướng Quân Nappa', tribe: 'Chiến Binh', level: 1,
    hp: 18, atk: 16, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Cận vệ cơ bắp của Vegeta với 18 HP & 15 DEF.',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 68 L24 38 L56 38 L64 68 Z" fill="#1e293b" stroke="#facc15" stroke-width="2.2"/><circle cx="40" cy="30" r="13" fill="#fed7aa"/><rect x="33" y="36" width="14" height="4" fill="#0f172a"/></svg>`
  },
  videl_fighter: {
    id: 'videl_fighter', universe: 'dragonball', ownerChar: 'gohan', name: 'Võ Sĩ Videl', tribe: 'Chiến Binh', level: 1,
    hp: 15, atk: 15, def: 14, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Vừa Bay vừa đi 2 ô mỗi 1👟 Bước Chân!',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 68 L28 42 L52 42 L58 68 Z" fill="#f8fafc" stroke="#ef4444" stroke-width="2"/><circle cx="40" cy="34" r="12" fill="#fed7aa"/><path d="M26 32 Q40 12 54 32" fill="#0f172a"/></svg>`
  },
  goten_trunks: {
    id: 'goten_trunks', universe: 'dragonball', ownerChar: 'gohan', name: 'Siêu Hợp Thể Gotenks SSJ3', tribe: 'Chiến Binh', level: 2,
    hp: 25, atk: 26, def: 18, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Bóng Ma Kamikaze', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 21, fxStyle: 'FIRE', desc: 'Cần 1✨ + 1⚔️: Phóng bóng ma phát nổ tầm 3 ô gây 21 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 42 L52 42 L60 68 Z" fill="#1e293b" stroke="#facc15" stroke-width="2.2"/><polygon points="18,44 24,8 40,6 56,8 62,44" fill="#fde047"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/></svg>`
  },
  majin_vegeta: {
    id: 'majin_vegeta', universe: 'dragonball', ownerChar: 'vegeta', name: 'Ma Nhân Majin Vegeta', tribe: 'Chiến Binh', level: 3,
    hp: 34, atk: 38, def: 22, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Vụ Nổ Chuộc Tội (Final Atonement)', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'AROUND_8', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 28, splash: 12, fxStyle: 'LIGHT_BEAM', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Bùng nổ Ki vàng gây 28 sát thương + 12 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 68 L28 40 L52 40 L58 68 Z" fill="#1d4ed8" stroke="#fde047" stroke-width="2"/><polygon points="24,36 28,8 40,18 52,8 56,36" fill="#fde047"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/><text x="40" y="34" text-anchor="middle" fill="#0f172a" font-size="8" font-weight="700">M</text></svg>`
  },
  ultimate_gohan: {
    id: 'ultimate_gohan', universe: 'dragonball', ownerChar: 'gohan', name: 'Ultimate Mystic Gohan', tribe: 'Chiến Binh', level: 3,
    hp: 35, atk: 36, def: 26, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Bộc Phá Masenko', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 28, fxStyle: 'LIGHT_BEAM', desc: 'Cần 2✨ + 1⚔️ (Trục thẳng 3 ô, Hồi 2 lượt): Phóng Masenko cực đại gây 28 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#ea580c" stroke="#1d4ed8" stroke-width="2"/><polygon points="24,36 26,12 40,8 54,12 56,36" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.5"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/></svg>`
  },
  ssbe_vegeta: {
    id: 'ssbe_vegeta', universe: 'dragonball', ownerChar: 'vegeta', name: 'Vegeta Ultra Ego / Blue Evo', tribe: 'Chiến Binh', level: 4,
    hp: 46, atk: 48, def: 32, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'MAGIC', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    magic: { name: 'Hakai — Hủy Diệt Vũ Trụ', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 38, splash: 12, fxStyle: 'DARK_MAGIC', desc: 'Cần 3✨ + 2⚔️ (Hồi 2 lượt): Quả cầu Hủy Diệt Hakai gây 38 sát thương + 12 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 38 L54 38 L62 68 Z" fill="#1d4ed8" stroke="#c084fc" stroke-width="2.4"/><polygon points="22,36 26,6 40,16 54,6 58,36" fill="#a855f7" stroke="#f3e8ff" stroke-width="1.8"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/></svg>`
  },
  beast_gohan: {
    id: 'beast_gohan', universe: 'dragonball', ownerChar: 'gohan', name: 'Son Gohan Beast Tối Thượng', tribe: 'Chiến Binh', level: 4,
    hp: 46, atk: 48, def: 32, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 2 }
    ],
    magic: { name: 'Ma Quán Quang Sát Pháo Beast', costs: { MAGIC: 3, ATK: 2 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 40, fxStyle: 'DARK_MAGIC', desc: 'Cần 3✨ + 2⚔️ (Trục thẳng 4 ô, Hồi 2 lượt): Bắn tia xuyên thấu 4 ô gây 40 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 38 L54 38 L62 68 Z" fill="#6b21a8" stroke="#ef4444" stroke-width="2.4"/><polygon points="18,36 16,6 36,18 46,4 62,18 70,8 62,36" fill="#f1f5f9" stroke="#c084fc" stroke-width="1.8"/><circle cx="40" cy="36" r="11" fill="#fed7aa"/><circle cx="36" cy="35" r="2.2" fill="#ef4444"/><circle cx="44" cy="35" r="2.2" fill="#ef4444"/></svg>`
  },

  // ======================= ONE PIECE — ZORO & SHANKS EXPANSION =======================
  lucky_roux: {
    id: 'lucky_roux', universe: 'onepiece', ownerChar: 'shanks', name: 'Xạ Thủ Thần Tốc Lucky Roux', tribe: 'Chiến Binh', level: 1,
    hp: 17, atk: 15, def: 14, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Tốc độ lăn thần tốc của băng Tóc Đỏ: Đi 2 ô mỗi 1👟!',
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="48" r="22" fill="#15803d" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="28" r="11" fill="#fed7aa"/><rect x="28" y="20" width="24" height="6" fill="#16a34a"/></svg>`
  },
  brook_soul: {
    id: 'brook_soul', universe: 'onepiece', ownerChar: 'zoro', name: 'Vua Linh Hồn Brook', tribe: 'Ác Quỷ', level: 2,
    hp: 22, atk: 24, def: 16, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    magic: { name: 'Kiếm Băng Hoàng Tuyền', costs: { MAGIC: 1, ATK: 1 }, cooldown: 1, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 19, stun: true, fxStyle: 'WATER', desc: 'Cần 1✨ + 1⚔️ (Trục thẳng 3 ô): Chém băng linh hồn gây 19 sát thương + Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="24" r="16" fill="#0f172a"/><circle cx="40" cy="44" r="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><circle cx="35" cy="42" r="2.8" fill="#0f172a"/><circle cx="45" cy="42" r="2.8" fill="#0f172a"/></svg>`
  },
  yasopp_sniper: {
    id: 'yasopp_sniper', universe: 'onepiece', ownerChar: 'shanks', name: 'Thiện Xạ Yasopp', tribe: 'Chiến Binh', level: 2,
    hp: 22, atk: 25, def: 15, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    magic: { name: 'Phát Bắn Haki Quan Sát', costs: { ATK: 1, MAGIC: 1 }, cooldown: 1, shape: 'DIAMOND', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 20, fxStyle: 'FIRE', desc: 'Cần 1⚔️ + 1✨: Bắn tỉa tầm cực xa 4 ô gây 20 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 68 L28 42 L52 42 L58 68 Z" fill="#1e3a8a" stroke="#facc15" stroke-width="2"/><circle cx="40" cy="34" r="11" fill="#d97706"/><line x1="14" y1="48" x2="72" y2="34" stroke="#94a3b8" stroke-width="4"/></svg>`
  },
  king_lunarian: {
    id: 'king_lunarian', universe: 'onepiece', ownerChar: 'zoro', name: 'Hỏa Tai King Lunarian', tribe: 'Rồng', level: 3,
    hp: 36, atk: 34, def: 28, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Hỏa Long Hoàng Đế', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 27, burn: 8, fxStyle: 'FIRE', desc: 'Cần 2✨ + 1⚔️ (Trục thẳng 3 ô, Hồi 2 lượt): Triệu hồi rồng dung nham gây 27 sát thương + Bỏng -8 HP!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 4,14 14,54" fill="#0f172a" stroke="#ef4444" stroke-width="2"/><polygon points="40,42 76,14 66,54" fill="#0f172a" stroke="#ef4444" stroke-width="2"/><path d="M24 66 L30 38 L50 38 L56 66 Z" fill="#1e293b" stroke="#f97316" stroke-width="2"/><circle cx="40" cy="30" r="10" fill="#0f172a"/></svg>`
  },
  benn_beckman: {
    id: 'benn_beckman', universe: 'onepiece', ownerChar: 'shanks', name: 'Thuyền Phó Benn Beckman', tribe: 'Chiến Binh', level: 3,
    hp: 34, atk: 36, def: 24, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Đạn Haki Trấn Áp', costs: { ATK: 2, MAGIC: 1 }, cooldown: 2, shape: 'DIAMOND', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 26, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 2⚔️ + 1✨ (Hồi 2 lượt): Bắn đạn Haki tầm 4 ô gây 26 sát thương + Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/><circle cx="40" cy="32" r="11" fill="#fed7aa"/><path d="M26 28 Q40 12 54 28" fill="#cbd5e1"/><line x1="12" y1="54" x2="72" y2="26" stroke="#475569" stroke-width="4"/></svg>`
  },
  ashura_zoro: {
    id: 'ashura_zoro', universe: 'onepiece', ownerChar: 'zoro', name: 'Zoro A Tu La — Cửu Kiếm Phái', tribe: 'Chiến Binh', level: 4,
    hp: 46, atk: 48, def: 32, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }
    ],
    passiveDesc: 'Quỷ Thần A Tu La: Đi 2 ô mỗi 1👟 & Sát thương chém hủy diệt!',
    magic: { name: 'Cửu Kiếm Phái: Bạt Kiếm Vong Giả', costs: { ATK: 3, MAGIC: 1 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 40, fxStyle: 'WIND_SPIRAL', desc: 'Cần 3⚔️ + 1✨ (Trục thẳng 4 ô, Hồi 2 lượt): Chém Cửu Kiếm Haki Bá Vương gây 40 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 38 L54 38 L62 68 Z" fill="#14532d" stroke="#22c55e" stroke-width="2.4"/><circle cx="40" cy="30" r="11" fill="#22c55e"/><line x1="8" y1="20" x2="72" y2="60" stroke="#c084fc" stroke-width="3.5"/><line x1="8" y1="60" x2="72" y2="20" stroke="#22c55e" stroke-width="3.5"/></svg>`
  },
  mihawk_hawk: {
    id: 'mihawk_hawk', universe: 'onepiece', ownerChar: 'shanks', name: 'Mắt Diều Hâu Dracule Mihawk', tribe: 'Chiến Binh', level: 4,
    hp: 45, atk: 50, def: 32, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Đệ Nhất Kiếm Sĩ Thế Giới sở hữu Hắc Kiếm Yoru (50 ATK)!',
    magic: { name: 'Hắc Kiếm Yoru Chém Đôi Biển Cả', costs: { ATK: 3, MAGIC: 1 }, cooldown: 2, shape: 'LINE', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 38, splash: 10, fxStyle: 'WIND_SPIRAL', desc: 'Cần 3⚔️ + 1✨ (Trục thẳng 4 ô, Hồi 2 lượt): Nhát chém xanh lục gây 38 sát thương + 10 lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><ellipse cx="40" cy="20" rx="26" ry="7" fill="#0f172a" stroke="#facc15" stroke-width="1.8"/><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#7f1d1d" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="34" r="10" fill="#fed7aa"/><line x1="12" y1="66" x2="70" y2="10" stroke="#0f172a" stroke-width="5"/><line x1="56" y1="14" x2="70" y2="28" stroke="#facc15" stroke-width="3"/></svg>`
  },

  // ======================= LEAGUE OF LEGENDS — FAKER SIGNATURE CHAMPIONS =======================
  ori_ball: {
    id: 'ori_ball', universe: 'lol', ownerChar: 'faker', name: 'Orianna Lệnh Sóng Âm', tribe: 'Phù Thủy', level: 1,
    hp: 15, atk: 15, def: 14, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Lệnh: Tấn Công', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 13, fxStyle: 'LIGHT_BEAM', desc: 'Cần 1✨: Điều khiển Quả Cầu tầm 2 ô gây 13 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M24 66 L32 40 L48 40 L56 66 Z" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/><circle cx="40" cy="30" r="11" fill="#e2e8f0" stroke="#38bdf8" stroke-width="2"/><circle cx="62" cy="38" r="10" fill="#38bdf8" stroke="#fde047" stroke-width="2"/></svg>`
  },
  galio_shield: {
    id: 'galio_shield', universe: 'lol', ownerChar: 'faker', name: 'Galio Vệ Thần T1', tribe: 'Chiến Binh', level: 1,
    hp: 18, atk: 14, def: 18, flying: true, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 1 }, { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Tượng Thần Demacia (CKTG 2017): Bay bảo kê & Khiên 18 DEF!',
    trap: { name: 'Lá Chắn Durand', cost: 1, type: 'ABSORB', value: 20, desc: 'Tốn 1⚡ khi bị đánh: Bật Khiên Durand hấp thụ 20 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><polygon points="40,42 6,16 16,52" fill="#e2e8f0" stroke="#facc15" stroke-width="2"/><polygon points="40,42 74,16 64,52" fill="#e2e8f0" stroke="#facc15" stroke-width="2"/><path d="M24 66 L30 36 L50 36 L56 66 Z" fill="#f8fafc" stroke="#facc15" stroke-width="2"/><circle cx="40" cy="28" r="9" fill="#38bdf8"/></svg>`
  },
  karma_mantra: {
    id: 'karma_mantra', universe: 'lol', ownerChar: 'faker', name: 'Karma Kinh Mantra', tribe: 'Phù Thủy', level: 1,
    hp: 15, atk: 14, def: 14, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Linh Giáp tăng tốc: Đi 2 ô mỗi 1👟 Bước Chân!',
    magic: { name: 'Nội Hỏa Mantra', costs: { MAGIC: 1 }, cooldown: 0, shape: 'DIAMOND', range: 2, targetType: 'ENEMY', type: 'DAMAGE', value: 12, fxStyle: 'WIND_SPIRAL', desc: 'Cần 1✨: Phóng cầu năng lượng xanh lục tầm 2 ô gây 12 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="34" r="24" fill="none" stroke="#2dd4bf" stroke-width="3" stroke-dasharray="6 4"/><path d="M24 68 L30 42 L50 42 L56 68 Z" fill="#0f766e" stroke="#fde047" stroke-width="2"/><circle cx="40" cy="34" r="10" fill="#d97706"/></svg>`
  },
  leblanc_faker: {
    id: 'leblanc_faker', universe: 'lol', ownerChar: 'faker', name: 'LeBlanc Bất Bại', tribe: 'Phù Thủy', level: 2,
    hp: 22, atk: 26, def: 15, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Tướng bất bại nổi tiếng của Faker: Biến Ảnh 2 ô mỗi 1👟!',
    magic: { name: 'Biến Ảnh & Xích Siêu Phàm', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 21, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚡: Dồn sát thương tầm 3 ô gây 21 sát thương + Trói Chân!' },
    trap: { name: 'Ảnh Ảo Phân Thân', cost: 1, type: 'EVADE', desc: 'Tốn 1⚡ khi bị đánh: Tạo bóng ảo né 100% sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 68 L28 40 L52 40 L58 68 Z" fill="#581c87" stroke="#facc15" stroke-width="2"/><polygon points="28,24 40,6 52,24" fill="#facc15"/><circle cx="40" cy="34" r="10" fill="#ffedd5"/></svg>`
  },
  ahri_faker: {
    id: 'ahri_faker', universe: 'lol', ownerChar: 'faker', name: 'Ahri Hồ Ly Chín Đuôi', tribe: 'Phù Thủy', level: 2,
    hp: 23, atk: 25, def: 16, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    magic: { name: 'Hôn Gió & Quả Cầu Ma Thuật', costs: { MAGIC: 1, MOVE: 1 }, cooldown: 1, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 20, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1👟 (Trục thẳng 3 ô): Mê hoặc gây 20 sát thương + Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M12 60 Q6 30 24 38 M68 60 Q74 30 56 38" fill="none" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/><path d="M24 68 L30 40 L50 40 L56 68 Z" fill="#dc2626" stroke="#f8fafc" stroke-width="2"/><polygon points="30,26 24,10 36,22 M50,26 56,10 44,22" fill="#0f172a"/><circle cx="40" cy="34" r="10" fill="#ffedd5"/><circle cx="62" cy="48" r="7" fill="#38bdf8"/></svg>`
  },
  ryze_faker: {
    id: 'ryze_faker', universe: 'lol', ownerChar: 'faker', name: 'Ryze Pháp Sư Cổ Ngữ', tribe: 'Phù Thủy', level: 2,
    hp: 25, atk: 24, def: 18, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Vòng Xoáy Không Gian (Realm Warp)', costs: { MAGIC: 1, MOVE: 1 }, cooldown: 1, shape: 'DIAMOND', range: 4, targetType: 'EMPTY_TILE', type: 'TELEPORT_SHOCK', landingShock: 16, fxStyle: 'TELEPORT', desc: 'Cần 1✨ + 1👟: Dịch chuyển tới ô trống tầm 4 ô và nổ Cổ Ngữ 16 sát thương quanh điểm đáp!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><rect x="48" y="16" width="16" height="44" rx="4" fill="#d97706" stroke="#fde047" stroke-width="2"/><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#1e3a8a" stroke="#38bdf8" stroke-width="2"/><circle cx="40" cy="32" r="11" fill="#3b82f6"/></svg>`
  },
  zed_faker: {
    id: 'zed_faker', universe: 'lol', ownerChar: 'faker', name: 'Zed Chúa Tể Bóng Tối', tribe: 'Nhẫn Giả', level: 3,
    hp: 32, atk: 38, def: 20, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 1 }
    ],
    passiveDesc: 'Huyền thoại "Faker, what was that!": Đi 2 ô mỗi 1👟 & Đổi Bóng!',
    magic: { name: 'Dấu Ấn Tử Thần (Death Mark)', costs: { ATK: 2, TRAP: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 29, fxStyle: 'DARK_MAGIC', desc: 'Cần 2⚔️ + 1⚡ (Hồi 2 lượt): Ấn Tử Thần phát nổ tầm 3 ô gây 29 sát thương!' },
    trap: { name: 'Phân Thân Bóng Tối', cost: 1, type: 'EVADE', desc: 'Tốn 1⚡ khi bị đánh: Biến sang bóng né 100% sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L26 38 L54 38 L62 68 Z" fill="#1e293b" stroke="#ef4444" stroke-width="2.2"/><polygon points="28,32 40,10 52,32 46,42 34,42" fill="#475569" stroke="#e2e8f0" stroke-width="1.8"/><circle cx="36" cy="30" r="2.2" fill="#ef4444"/><circle cx="44" cy="30" r="2.2" fill="#ef4444"/><line x1="10" y1="54" x2="70" y2="54" stroke="#ef4444" stroke-width="3"/></svg>`
  },
  azir_faker: {
    id: 'azir_faker', universe: 'lol', ownerChar: 'faker', name: 'Azir Hoàng Đế Sa Mạc', tribe: 'Phù Thủy', level: 3,
    hp: 33, atk: 35, def: 24, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Phân Chia Thiên Hạ (Shurima Shuffle)', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 26, splash: 12, stun: true, fxStyle: 'LIGHT_BEAM', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Bức tường lính cát đẩy lùi gây 26 sát thương + 12 lan + Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 L28 38 L52 38 L62 68 Z" fill="#991b1b" stroke="#fde047" stroke-width="2.2"/><polygon points="26,34 40,6 54,34" fill="#facc15" stroke="#854d0e" stroke-width="2"/><line x1="62" y1="68" x2="62" y2="12" stroke="#fde047" stroke-width="4"/></svg>`
  },
  sylas_faker: {
    id: 'sylas_faker', universe: 'lol', ownerChar: 'faker', name: 'Sylas Kẻ Phá Xiềng', tribe: 'Chiến Binh', level: 3,
    hp: 35, atk: 35, def: 24, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    magic: { name: 'Tước Đoạt & Trừng Phạt', costs: { MAGIC: 2, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 28, fxStyle: 'LIGHTNING', desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Quất xiềng ma thuật gây 28 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><circle cx="40" cy="32" r="11" fill="#fed7aa"/><path d="M12 52 Q26 42 40 52 Q54 62 68 52" fill="none" stroke="#facc15" stroke-width="4"/></svg>`
  },
  t1_faker_ahri: {
    id: 't1_faker_ahri', universe: 'lol', ownerChar: 'faker', name: 'Ahri Huyền Thoại Bất Tử (Hall of Legends)', tribe: 'Phù Thủy', level: 4,
    hp: 46, atk: 46, def: 32, flying: true, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 3 }, { type: 'MOVE', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }
    ],
    passiveDesc: 'Skin Vinh Danh Quỷ Vương Faker: Bay lượn & Phi Hồ 2 ô mỗi 1👟!',
    magic: { name: 'Phi Hồ Bất Tử — Ngọn Lửa T1', costs: { MAGIC: 3, ATK: 1 }, cooldown: 2, shape: 'DIAMOND', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 36, splash: 14, fxStyle: 'FIRE', desc: 'Cần 3✨ + 1⚔️ (Hồi 2 lượt): Lửa hồ ly đỏ vàng tầm 4 ô gây 36 sát thương + 14 nổ lan!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><circle cx="40" cy="40" r="32" fill="none" stroke="#ff2a5f" stroke-width="2.2" stroke-dasharray="5 3"/><path d="M10 58 Q4 24 24 34 M70 58 Q76 24 56 34" fill="none" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/><path d="M22 68 L28 38 L52 38 L58 68 Z" fill="#be123c" stroke="#ffd166" stroke-width="2.2"/><circle cx="40" cy="32" r="11" fill="#ffedd5"/><circle cx="62" cy="46" r="8" fill="#ff2a5f" stroke="#ffd166" stroke-width="2"/></svg>`
  },
  skt_zed_shadow: {
    id: 'skt_zed_shadow', universe: 'lol', ownerChar: 'faker', name: 'Zed Quỷ Vương Tối Thượng (SKT T1)', tribe: 'Nhẫn Giả', level: 4,
    hp: 45, atk: 49, def: 30, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 }, { type: 'TRAP', mult: 2 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }
    ],
    passiveDesc: 'Bóng Ma Vô Địch Thế Giới: Tốc độ 2 ô/1👟 & Sát thương 49 ATK!',
    magic: { name: 'Ám Sát Tốc Biến — Faker Outplay!', costs: { ATK: 2, MAGIC: 2 }, cooldown: 2, shape: 'DIAMOND', range: 4, targetType: 'ENEMY', type: 'DAMAGE', value: 39, fxStyle: 'DARK_MAGIC', desc: 'Cần 2⚔️ + 2✨ (Hồi 2 lượt): Tung combo Phi Tiêu Bóng Tối tầm 4 ô gây 39 sát thương xuyên giáp!' },
    trap: { name: 'Tốc Biến Né Đòn', cost: 1, type: 'EVADE', desc: 'Tốn 1⚡ khi bị đánh: Tốc Biến cực nhanh né 100% sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M16 68 L24 38 L56 38 L64 68 Z" fill="#090d16" stroke="#ff2a5f" stroke-width="2.4"/><polygon points="26,34 40,6 54,34 46,44 34,44" fill="#dc2626" stroke="#ffd166" stroke-width="2"/><circle cx="36" cy="30" r="2.4" fill="#ffd166"/><circle cx="44" cy="30" r="2.4" fill="#ffd166"/></svg>`
  },
  viktor_faker: {
    id: 'viktor_faker', universe: 'lol', ownerChar: 'faker', name: 'Viktor Sứ Giả Máy Móc', tribe: 'Phù Thủy', level: 1,
    hp: 15, atk: 16, def: 13, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Tia Chết Chóc (Death Ray)', costs: { MAGIC: 1 }, cooldown: 0, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 13, fxStyle: 'LIGHT_BEAM', desc: 'Cần 1✨ (Trục thẳng 3 ô): Bắn tia laser máy móc gây 13 sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M22 68 L28 40 L52 40 L58 68 Z" fill="#7f1d1d" stroke="#facc15" stroke-width="2"/><polygon points="28,36 32,16 48,16 52,36" fill="#475569" stroke="#facc15" stroke-width="2"/><circle cx="40" cy="26" r="4" fill="#facc15"/><line x1="56" y1="36" x2="72" y2="16" stroke="#ef4444" stroke-width="3.5"/></svg>`
  },
  cassiopeia_faker: {
    id: 'cassiopeia_faker', universe: 'lol', ownerChar: 'faker', name: 'Cassiopeia Xà Nữ Hóa Đá', tribe: 'Phù Thủy', level: 2,
    hp: 23, atk: 24, def: 16, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'ATK', mult: 1 }
    ],
    magic: { name: 'Hóa Đá (Petrifying Gaze)', costs: { MAGIC: 1, TRAP: 1 }, cooldown: 1, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 19, stun: true, fxStyle: 'DARK_MAGIC', desc: 'Cần 1✨ + 1⚡: Ánh mắt xà nữ tầm 3 ô gây 19 sát thương + Hóa Đá Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M18 68 Q40 50 62 68 Q40 42 28 38" fill="none" stroke="#15803d" stroke-width="10" stroke-linecap="round"/><circle cx="40" cy="30" r="11" fill="#fde68a" stroke="#16a34a" stroke-width="2"/><polygon points="28,22 40,8 52,22" fill="#facc15"/></svg>`
  },
  lissandra_faker: {
    id: 'lissandra_faker', universe: 'lol', ownerChar: 'faker', name: 'Lissandra Phù Thủy Băng', tribe: 'Phù Thủy', level: 3,
    hp: 34, atk: 33, def: 26, flying: false, speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: { name: 'Hầm Mộ Hàn Băng (Frozen Tomb)', costs: { MAGIC: 2, DEF: 1 }, cooldown: 2, shape: 'DIAMOND', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 26, stun: true, fxStyle: 'WATER', desc: 'Cần 2✨ + 1🛡️ (Hồi 2 lượt): Đóng băng mục tiêu tầm 3 ô gây 26 sát thương + Trói Chân!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 38 L52 38 L60 68 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2"/><polygon points="24,38 30,8 40,18 50,8 56,38" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/></svg>`
  },
  akali_faker: {
    id: 'akali_faker', universe: 'lol', ownerChar: 'faker', name: 'Akali Sát Thủ Đơn Độc', tribe: 'Nhẫn Giả', level: 3,
    hp: 31, atk: 37, def: 20, flying: false, speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MAGIC', mult: 1 }
    ],
    passiveDesc: 'Sát thủ cơ động cực cao: Đi 2 ô mỗi 1👟 & Bom Khói Né Đòn!',
    magic: { name: 'Sát Chiêu Hoàn Hảo (Perfect Execution)', costs: { ATK: 2, MOVE: 1 }, cooldown: 2, shape: 'LINE', range: 3, targetType: 'ENEMY', type: 'DAMAGE', value: 29, fxStyle: 'WIND_SPIRAL', desc: 'Cần 2⚔️ + 1👟 (Trục thẳng 3 ô, Hồi 2 lượt): Lướt kết liễu gây 29 sát thương!' },
    trap: { name: 'Bom Khói Ẩn Thân', cost: 1, type: 'EVADE', desc: 'Tốn 1⚡ khi bị đánh: Ẩn vào màn khói né 100% sát thương!' },
    svg: `<svg viewBox="0 0 80 80" class="unit-svg"><path d="M20 68 L28 40 L52 40 L60 68 Z" fill="#14532d" stroke="#22c55e" stroke-width="2"/><circle cx="40" cy="32" r="11" fill="#fed7aa"/><path d="M28 32 L52 32 L50 42 L30 42 Z" fill="#0f172a"/><line x1="12" y1="56" x2="68" y2="24" stroke="#22c55e" stroke-width="3"/></svg>`
  }
};

/**
 * Campaign Story Tower (10 Stages across 4 Universes — Bleach Removed!)
 */
const CAMPAIGN_STAGES = [
  // Arc Yu-Gi-Oh! (Ải 1–5)
  { stage: 1, arc: 'yugioh', opponentId: 'joey', name: 'Ải 1: Joey Wheeler', diff: 'easy', rewardGold: 150, unlockChar: 'joey', desc: 'Khởi đầu hành trình Vương Quốc Xúc Xắc với luật Tập Sự.' },
  { stage: 2, arc: 'yugioh', opponentId: 'mai', name: 'Ải 2: Mai Valentine', diff: 'easy', rewardGold: 180, unlockChar: 'mai', desc: 'Đối đầu đội hình Chiến Điểu Harpie bay vượt địa hình!' },
  { stage: 3, arc: 'yugioh', opponentId: 'duke', name: 'Ải 3: Duke Devlin', diff: 'normal', rewardGold: 220, unlockChar: 'duke', desc: 'Cẩn thận Cổng Xoáy Warp Vortex và Chiến Thần Orgoth!' },
  { stage: 4, arc: 'yugioh', opponentId: 'kaiba', name: 'Ải 4: Seto Kaiba', diff: 'normal', rewardGold: 260, unlockChar: 'kaiba', desc: 'Vượt qua Rồng Trắng Mắt Xanh & Cự Thần Binh Obelisk!' },
  { stage: 5, arc: 'yugioh', opponentId: 'marik', name: 'Ải 5 [BOSS YUGI]: Yami Marik', diff: 'hard', rewardGold: 400, unlockChar: 'marik', unlockMultiverse: true, desc: 'Đánh bại Yami Marik & Thần Ra để MỞ KHÓA ĐA VŨ TRỤ!' },
  // Arc Naruto (Ải 6–8)
  { stage: 6, arc: 'multiverse', opponentId: 'kakashi', name: 'Ải 6: Hatake Kakashi', diff: 'normal', rewardGold: 280, unlockChar: 'kakashi', desc: 'Chạm trán Nhẫn Giả Sao Chép cùng Kamui & Lôi Thiết!' },
  { stage: 7, arc: 'multiverse', opponentId: 'sasuke', name: 'Ải 7: Uchiha Sasuke', diff: 'normal', rewardGold: 320, unlockChar: 'sasuke', desc: 'Đối đầu Thiên Thủ Lực, Susanoo & Uchiha Madara!' },
  { stage: 8, arc: 'multiverse', opponentId: 'naruto', name: 'Ải 8: Uzumaki Naruto', diff: 'hard', rewardGold: 360, unlockChar: 'naruto', desc: 'Chạm trán Hokage Đệ Thất cùng Kurama & Bát Môn Might Guy!' },
  // Arc One Piece (Ải 9–11)
  { stage: 9, arc: 'multiverse', opponentId: 'zoro', name: 'Ải 9: Roronoa Zoro', diff: 'normal', rewardGold: 380, unlockChar: 'zoro', desc: 'Vượt qua Tam Kiếm Phái Diêm Vương & Kiếm Thần Oden!' },
  { stage: 10, arc: 'multiverse', opponentId: 'shanks', name: 'Ải 10: Tóc Đỏ Shanks', diff: 'hard', rewardGold: 420, unlockChar: 'shanks', desc: 'Đối đầu Tứ Hoàng Tóc Đỏ cùng Bá Vương Khí & Vua Hải Tặc Roger!' },
  { stage: 11, arc: 'multiverse', opponentId: 'luffy', name: 'Ải 11: Monkey D. Luffy', diff: 'hard', rewardGold: 460, unlockChar: 'luffy', desc: 'Vượt qua lồng ROOM, Hỏa Quyền Sabo & Gear 5 Thần Mặt Trời!' },
  // Arc Dragon Ball (Ải 12–14)
  { stage: 12, arc: 'multiverse', opponentId: 'gohan', name: 'Ải 12: Son Gohan', diff: 'normal', rewardGold: 480, unlockChar: 'gohan', desc: 'Đối đầu Orange Piccolo & Gohan SSJ2 Cơn Thịnh Nộ!' },
  { stage: 13, arc: 'multiverse', opponentId: 'vegeta', name: 'Ải 13: Hoàng Tử Vegeta', diff: 'hard', rewardGold: 520, unlockChar: 'vegeta', desc: 'Vượt qua Hoàng Tử Saiyan cùng Final Flash & Vegito Blue!' },
  { stage: 14, arc: 'multiverse', opponentId: 'goku', name: 'Ải 14: Son Goku', diff: 'hard', rewardGold: 560, unlockChar: 'goku', desc: 'Siêu Saiyan Blue Goku, Shenron & Bản Năng Vô Cực Tối Thượng!' },
  // Arc Pokémon (Ải 15–17)
  { stage: 15, arc: 'multiverse', opponentId: 'brock', name: 'Ải 15: Brock (Takeshi)', diff: 'normal', rewardGold: 580, unlockChar: 'brock', desc: 'Phá vỡ Pháo Đài Đá Tảng Pewter cùng Steelix & Machamp!' },
  { stage: 16, arc: 'multiverse', opponentId: 'misty', name: 'Ải 16: Misty (Kasumi)', diff: 'hard', rewardGold: 600, unlockChar: 'misty', desc: 'Vượt qua Đại Hồng Thủy Cerulean cùng Lapras & Blastoise!' },
  { stage: 17, arc: 'multiverse', opponentId: 'ash', name: 'Ải 17: Ash Ketchum', diff: 'hard', rewardGold: 640, unlockChar: 'ash', desc: 'Chạm trán Bậc Thầy Pokémon cùng Pikachu, Charizard, Bộ Ba Chim Thần & Mewtwo!' },
  // Arc Liên Minh (Ải 18–20)
  { stage: 18, arc: 'multiverse', opponentId: 'levi', name: 'Ải 18: Levi (GAM Esports)', diff: 'normal', rewardGold: 660, unlockChar: 'levi', desc: 'Đối đầu Thần Rừng VCS cùng Nocturne, Kha\'Zix & Lee Sin Nộ Long Cước!' },
  { stage: 19, arc: 'multiverse', opponentId: 'uzi', name: 'Ải 19: Uzi (RNG)', diff: 'hard', rewardGold: 680, unlockChar: 'uzi', desc: 'Vượt qua Thần Xạ Thủ Hall of Legends cùng Kai\'Sa, Ezreal & Vayne!' },
  { stage: 20, arc: 'multiverse', opponentId: 'faker', name: 'Ải 20: Quỷ Vương Faker (T1)', diff: 'hard', rewardGold: 720, unlockChar: 'faker', desc: 'Đối đầu Quỷ Vương Bất Tử cùng LeBlanc, Azir, Zed & Ahri Hall of Legends!' },
  // Arc Nintendo (Ải 21–23)
  { stage: 21, arc: 'multiverse', opponentId: 'kirby', name: 'Ải 21: Kirby (Dream Land)', diff: 'normal', rewardGold: 740, unlockChar: 'kirby', desc: 'Đối đầu Ngôi Sao Hồng cùng King Dedede, Meta Knight & Galacta Knight!' },
  { stage: 22, arc: 'multiverse', opponentId: 'link', name: 'Ải 22: Link (Hyrule)', diff: 'hard', rewardGold: 780, unlockChar: 'link', desc: 'Vượt qua Kiếm Thánh Master Sword, Zelda, Ganondorf & Thần Long Ánh Sáng!' },
  { stage: 23, arc: 'multiverse', opponentId: 'mario', name: 'Ải 23: Mario (Nintendo)', diff: 'hard', rewardGold: 820, unlockChar: 'mario', desc: 'Chạm trán Anh Hùng Vương Quốc Nấm cùng Bowser, Rosalina & Mario Siêu Sao!' },
  // Arc Yaiba (Ải 24–26)
  { stage: 24, arc: 'multiverse', opponentId: 'kojiro', name: 'Ải 24: Sasaki Kojiro', diff: 'normal', rewardGold: 840, unlockChar: 'kojiro', desc: 'Vượt qua Ma Kiếm Trường Vĩ Monohoshizao & các kiếm hào huyền thoại!' },
  { stage: 25, arc: 'multiverse', opponentId: 'onimaru', name: 'Ải 25: Quỷ Vương Onimaru', diff: 'hard', rewardGold: 880, unlockChar: 'onimaru', desc: 'Đối đầu Ma Kiếm Phong Thần, Bát Quỷ Tướng & Long Thần Hắc Ám!' },
  { stage: 26, arc: 'multiverse', opponentId: 'yaiba', name: 'Ải 26: Kiếm Thần Yaiba', diff: 'hard', rewardGold: 920, unlockChar: 'yaiba', desc: 'Chạm trán Lôi Thần Kiếm, Bá Vương Kiếm & Long Thần Ngọc!' },
  // Arc Conan (Ải 27–29)
  { stage: 27, arc: 'multiverse', opponentId: 'kaito_kid', name: 'Ải 27: Kaito Kid (1412)', diff: 'normal', rewardGold: 940, unlockChar: 'kaito_kid', desc: 'Bắt bài ảo thuật ánh trăng, dù lượn trắng & thẻ bài trứ danh!' },
  { stage: 28, arc: 'multiverse', opponentId: 'akai', name: 'Ải 28: Viên Đạn Bạc Akai', diff: 'hard', rewardGold: 980, unlockChar: 'akai', desc: 'Đối đầu đội đặc vụ FBI, CIA & phát bắn tỉa 700 yard!' },
  { stage: 29, arc: 'multiverse', opponentId: 'conan', name: 'Ải 29: Edogawa Conan', diff: 'hard', rewardGold: 1020, unlockChar: 'conan', desc: 'Đấu trí cùng Thám Tử Lừng Danh, Đội Thám Tử Nhí & Shinichi Kudo!' },
  // Đỉnh Tháp Đa Vũ Trụ (Ải 30)
  { stage: 30, arc: 'multiverse', opponentId: 'yugi', name: 'Ải 30 [ĐỈNH THÁP]: Pharaoh Yami Yugi', diff: 'hard', rewardGold: 1600, unlockChar: 'yugi', desc: 'Trận chiến tối thượng giành danh hiệu Vua Trò Chơi Đa Vũ Trụ!' }
];

const DECK_SIZE = 15;

// Authentic 15-Die Starter Basic Deck (15 UNIQUE monsters, 0 duplicates, sorted ⭐ -> ⭐⭐⭐⭐)
const STARTER_BASIC_DECK = [
  'kuriboh', 'imp', 'baby_dragon', 'warp_vortex',
  'celtic', 'dark_magician_girl', 'croco', 'blast_orb', 'twin_swords',
  'gaia', 'buster_blader', 'skull', 'mighty_mage',
  'dark_magician', 'red_eyes'
];

/**
 * 8-Slice Lucky Gacha Prize Wheel
 */
const GACHA_WHEEL_PRIZES = [
  { id: 'w_dice_12', label: 'Xúc Xắc ⭐–⭐⭐', short: '🎲 ⭐-⭐⭐', color: '#1e3a8a', accent: '#38bdf8', weight: 22, rewardType: 'DICE', minLv: 1, maxLv: 2, count: 1 },
  { id: 'w_gold_150', label: '+150 Vàng', short: '🪙 +150', color: '#78350f', accent: '#fbbf24', weight: 18, rewardType: 'GOLD', amount: 150 },
  { id: 'w_dice_3', label: 'Xúc Xắc ⭐⭐⭐', short: '⭐⭐⭐', color: '#581c87', accent: '#c084fc', weight: 15, rewardType: 'DICE', minLv: 3, maxLv: 3, count: 1 },
  { id: 'w_gold_80', label: '+80 Vàng', short: '🪙 +80', color: '#1e293b', accent: '#94a3b8', weight: 16, rewardType: 'GOLD', amount: 80 },
  { id: 'w_multi', label: 'Đa Vũ Trụ', short: '🌌 Đa Vũ Trụ', color: '#0f766e', accent: '#2dd4bf', weight: 12, rewardType: 'DICE_ALL_UNI', minLv: 2, maxLv: 4, count: 1 },
  { id: 'w_gold_300', label: '+300 Vàng', short: '💰 +300', color: '#92400e', accent: '#fde047', weight: 7, rewardType: 'GOLD', amount: 300 },
  { id: 'w_dice_4', label: 'Huyền Thoại ⭐⭐⭐⭐', short: '👑 ⭐⭐⭐⭐', color: '#881337', accent: '#fb7185', weight: 4, rewardType: 'DICE_ALL_UNI', minLv: 4, maxLv: 4, count: 1 },
  { id: 'w_double', label: 'x2 Xúc Xắc', short: '🎁 x2 Viên', color: '#312e81', accent: '#818cf8', weight: 6, rewardType: 'DICE', minLv: 1, maxLv: 3, count: 2 }
];

const GACHA_PACKS = [
  {
    id: 'pack_standard',
    name: '📦 Gói Xúc Xắc Ngàn Năm',
    cost: 100,
    count: 1,
    desc: 'Mở 1 viên xúc xắc từ các Vũ Trụ đã mở khóa (40% ⭐ · 32% ⭐⭐ · 20% ⭐⭐⭐ · 8% ⭐⭐⭐⭐).'
  },
  {
    id: 'pack_multiverse_rare',
    name: '🌌 Rương Huyền Thoại Đa Vũ Trụ (x3)',
    cost: 260,
    count: 3,
    guaranteedMinLv: 3,
    allUniversesPool: true,
    desc: 'Mở 3 viên xuyên cả 9 Vũ Trụ (Yu-Gi-Oh!, Naruto, Dragon Ball, One Piece, Pokémon, Liên Minh, Nintendo, Yaiba, Conan) — Đảm bảo ít nhất 1 viên ⭐⭐⭐–⭐⭐⭐⭐!'
  }
];

const ADMIN_CODES = ['LOUISPANDA'];

// Authentic 15-Die Pool: Every Lord gets 15 STRICTLY UNIQUE monsters (0 duplicates!) from their own universe, sorted ⭐ -> ⭐⭐⭐⭐
Object.values(CHARACTERS).forEach(charObj => {
  if (!Array.isArray(charObj.defaultDeck)) return;
  // Deduplicate existing defaultDeck first while keeping signature order
  const uniqueList = [];
  const seen = new Set();
  charObj.defaultDeck.forEach(mid => {
    if (MONSTER_DB[mid] && !seen.has(mid)) {
      seen.add(mid);
      uniqueList.push(mid);
    }
  });
  const uniMons = Object.values(MONSTER_DB).filter(m => m.universe === charObj.universe && !seen.has(m.id));
  // Prioritize signature monsters of this Lord first, then remaining unique monsters in the same universe
  const candidates = [
    ...uniMons.filter(m => m.ownerChar === charObj.id),
    ...uniMons.filter(m => m.ownerChar !== charObj.id)
  ];
  for (const m of candidates) {
    if (uniqueList.length >= DECK_SIZE) break;
    seen.add(m.id);
    uniqueList.push(m.id);
  }
  // Always sort each Lord's 15-die unique deck ascending by star level (⭐ -> ⭐⭐⭐⭐)
  charObj.defaultDeck = uniqueList.sort((idA, idB) => {
    const a = MONSTER_DB[idA];
    const b = MONSTER_DB[idB];
    const lvDiff = (a ? a.level : 0) - (b ? b.level : 0);
    if (lvDiff !== 0) return lvDiff;
    return (a ? a.name : idA).localeCompare(b ? b.name : idB, 'vi');
  });
});

STARTER_BASIC_DECK.sort((idA, idB) => {
  const a = MONSTER_DB[idA];
  const b = MONSTER_DB[idB];
  const lvDiff = (a ? a.level : 0) - (b ? b.level : 0);
  if (lvDiff !== 0) return lvDiff;
  return (a ? a.name : idA).localeCompare(b ? b.name : idB, 'vi');
});

window.DDM_DATA = {
  UNIVERSES,
  DECK_SIZE,
  formatLevelStars,
  MAX_CREST_CAP,
  DICE_LV_PROBABILITY,
  CRESTS,
  getCrestSVG,
  formatSkillCostsText,
  formatSkillCostsHTML,
  TRIBE_GROUPS,
  GROUP_BEATS,
  getTribeAdvantageBonus,
  CUBE_NETS,
  CHARACTERS,
  MONSTER_DB,
  CAMPAIGN_STAGES,
  STARTER_BASIC_DECK,
  GACHA_WHEEL_PRIZES,
  GACHA_PACKS,
  ADMIN_CODES
};
