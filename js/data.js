/**
 * Dungeon Dice Monsters - Expanded Universe Database
 * Universes: Yu-Gi-Oh! (Vương Quốc Xúc Xắc) & Naruto Shippuden (Đại Chiến Nhẫn Giả)
 * Features: 30+ Monsters/Items, Teleport/Swap/Dash Mechanics, Multi-Crest Skill Costs & Cooldowns
 */

const UNIVERSES = {
  yugioh: {
    id: 'yugioh',
    name: '🎴 Yu-Gi-Oh! Ngục Tối',
    subtitle: 'Vương Quốc Cờ Xúc Xắc Ngàn Năm'
  },
  naruto: {
    id: 'naruto',
    name: '🍥 Naruto Đại Chiến',
    subtitle: 'Nhẫn Giới Thông Linh & Huyết Kế'
  }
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
    desc: 'Dùng 1 Ấn Kiếm để chém cận chiến, hoặc kết hợp với Ấn Phép để tung Đại Tuyệt Kỹ sát thương hủy diệt của quái cấp 3–4!'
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
        <text x="32" y="38" text-anchor="middle" fill="#451a03" font-weight="900" font-size="18" font-family="system-ui, sans-serif">${level}</text>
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
        <text x="49" y="16.5" text-anchor="middle" fill="#fde047" font-size="12" font-weight="900" font-family="system-ui, sans-serif">x${mult}</text>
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

/**
 * GBA Authentic Tribe Affinity Ring (4 Elemental Groups):
 * GROUP_MARTIAL (Chiến Binh, Nhẫn Giả) > GROUP_ARCANE (Phù Thủy, Huyết Kế)
 * GROUP_ARCANE > GROUP_BEAST (Rồng, Bò Sát, Vĩ Thú)
 * GROUP_BEAST > GROUP_FIEND (Ác Quỷ, Thông Linh)
 * GROUP_FIEND > GROUP_MARTIAL (+10 ATK Advantage!)
 */
const TRIBE_GROUPS = {
  'Chiến Binh': 'MARTIAL',
  'Nhẫn Giả': 'MARTIAL',
  'Phù Thủy': 'ARCANE',
  'Huyết Kế': 'ARCANE',
  'Rồng': 'BEAST',
  'Bò Sát': 'BEAST',
  'Vĩ Thú': 'BEAST',
  'Ác Quỷ': 'FIEND',
  'Thông Linh': 'FIEND',
  'Vật Phẩm': 'NEUTRAL'
};

const GROUP_BEATS = {
  MARTIAL: 'ARCANE',
  ARCANE: 'BEAST',
  BEAST: 'FIEND',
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

/**
 * 8 Authentic Mathematical Cube Unfolding Nets (Hexominoes)
 */
const CUBE_NETS = [
  { id: 'cross', name: 'Chữ Thập Cổ Điển', cells: [[0, 0], [0, -1], [0, 1], [0, 2], [-1, 0], [1, 0]] },
  { id: 't_shape', name: 'Chữ T Khai Phá', cells: [[0, 0], [-1, -1], [0, -1], [1, -1], [0, 1], [0, 2]] },
  { id: 'stairs', name: 'Bậc Thang Z', cells: [[0, 0], [-1, -1], [-1, 0], [0, 1], [1, 1], [1, 2]] },
  { id: 'knight', name: 'Mũi Giáo Dài', cells: [[0, 0], [0, -1], [0, 1], [0, 2], [-1, -1], [1, 2]] },
  { id: 'banner', name: 'Cánh Chim Đôi', cells: [[0, 0], [0, -1], [0, 1], [0, 2], [-1, 0], [1, 1]] },
  { id: 'offset_bar', name: 'Song Kiếm Nối', cells: [[0, 0], [-1, -2], [-1, -1], [-1, 0], [0, 1], [0, 2]] },
  { id: 'hook', name: 'Lưỡi Hái Móc', cells: [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 1], [1, 2]] },
  { id: 'step_fork', name: 'Ngã Rẽ Chiến Thuật', cells: [[0, 0], [0, -1], [0, 1], [-1, -1], [-1, -2], [1, 1]] }
];

/**
 * 5 Monster Lords across 2 Story Universes (Yu-Gi-Oh! & Naruto Shippuden)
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
      'kuriboh', 'imp', 'warp_vortex', 'karbonala',
      'celtic', 'thunderball', 'blast_orb', 'croco',
      'gaia', 'mighty_mage', 'skull', 'dark_magician'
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
      'warp_vortex', 'warp_vortex', 'imp', 'karbonala',
      'strike_ninja', 'strike_ninja', 'twin_swords', 'blast_orb',
      'orgoth', 'orgoth', 'mighty_mage', 'red_eyes'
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
      'imp', 'baby_dragon', 'warp_vortex', 'karbonala',
      'twin_swords', 'thunderball', 'strike_ninja', 'croco',
      'gaia', 'skull', 'red_eyes', 'blue_eyes'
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
      'shadow_clone', 'shadow_clone', 'gamakichi', 'gamakichi',
      'flying_raijin', 'flying_raijin', 'kakashi_ninja', 'blast_orb',
      'gamabunta', 'sage_naruto', 'sage_naruto', 'kurama'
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
        <!-- Hokage Cloak -->
        <path d="M16 92 L26 62 L50 72 L74 62 L84 92 Z" fill="#f8fafc" stroke="#ef4444" stroke-width="2.4"/>
        <path d="M32 65 L50 90 L68 65 Z" fill="#ea580c"/>
        <!-- Spiky Yellow Hair -->
        <polygon points="22,42 18,24 32,26 30,10 44,22 50,8 56,22 70,10 68,26 82,24 78,42"
          fill="#facc15" stroke="#ca8a04" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Face -->
        <path d="M33 38 Q33 65 50 70 Q67 65 67 38 Z" fill="#fed7aa" stroke="#c2410c" stroke-width="1.5"/>
        <!-- Konoha Headband -->
        <rect x="30" y="30" width="40" height="10" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
        <rect x="38" y="32" width="24" height="6" rx="1.5" fill="#cbd5e1"/>
        <circle cx="50" cy="35" r="2" fill="#0f172a"/>
        <!-- Sage Eyes -->
        <ellipse cx="41" cy="49" rx="4.5" ry="3" fill="#fb923c"/>
        <ellipse cx="59" cy="49" rx="4.5" ry="3" fill="#fb923c"/>
        <rect x="39" y="48.2" width="4" height="1.6" fill="#0f172a"/>
        <rect x="57" y="48.2" width="4" height="1.6" fill="#0f172a"/>
        <!-- Whiskers -->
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
      'uchiha_crow', 'uchiha_crow', 'white_snake', 'white_snake',
      'garuda_hawk', 'rinne_portal', 'rinne_portal', 'kakashi_ninja',
      'manda_snake', 'itachi_uchiha', 'itachi_uchiha', 'susanoo'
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
        <!-- Uchiha High-Collar Cloak -->
        <path d="M16 92 L24 56 L36 52 L50 75 L64 52 L76 56 L84 92 Z" fill="#1e1b4b" stroke="#a855f7" stroke-width="2.2"/>
        <!-- Face -->
        <path d="M34 38 Q34 64 50 69 Q66 64 66 38 Z" fill="#ffedd5" stroke="#78350f" stroke-width="1.5"/>
        <!-- Right Sharingan (Red) & Left Rinnegan (Purple) -->
        <circle cx="41" cy="49" r="3.6" fill="#ef4444"/>
        <circle cx="41" cy="49" r="1.3" fill="#000"/>
        <circle cx="59" cy="49" r="3.8" fill="#c084fc" stroke="#581c87" stroke-width="0.9"/>
        <circle cx="59" cy="49" r="1.4" fill="#3b0764"/>
        <!-- Uchiha Spiky Black Hair -->
        <polygon points="22,48 16,28 32,22 48,10 68,20 84,28 78,48 66,34 55,52 50,34 36,48"
          fill="#090d16" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>
    `
  }
};

/**
 * 25+ Iconic Monster, Ninja & Item Dice
 * Skill schema:
 * - costs: { MAGIC?: n, ATK?: n, DEF?: n, MOVE?: n, TRAP?: n }
 * - cooldown: turns before reuse (0 = every turn, 2 = 2-turn cooldown)
 * - mustNotMoved: boolean (true = requires standing still this turn to channel ultimate)
 * - mustNotAttacked: boolean
 * - shape: 'SELF' | 'AROUND_8' | 'DIAMOND' | 'LINE'
 * - range: integer
 * - targetType: 'SELF' | 'ENEMY' | 'EMPTY_TILE' | 'ANY_UNIT' | 'ALLY_WARP'
 * - fxStyle: 'DARK_MAGIC' | 'LIGHT_BEAM' | 'LIGHTNING' | 'FIRE' | 'WIND_SPIRAL' | 'TELEPORT' | 'BUFF' | 'WATER'
 */
const MONSTER_DB = {
  // ======================= YU-GI-OH! UNIVERSE =======================
  kuriboh: {
    id: 'kuriboh',
    universe: 'yugioh',
    name: 'Kuriboh Có Cánh',
    tribe: 'Ác Quỷ',
    level: 1,
    hp: 10,
    atk: 10,
    def: 10,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    passiveDesc: 'Mở đường hầm sớm, bảo hộ tốt.',
    trap: {
      name: 'Lá Chắn Lông Xù',
      cost: 1,
      type: 'ABSORB',
      value: 20,
      desc: 'Tốn 1⚡ khi bị đánh: Hấp thụ giảm 20 sát thương nhận vào!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M16 38 Q4 24 16 18 Q24 24 24 34 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
        <path d="M64 38 Q76 24 64 18 Q56 24 56 34 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="40" cy="44" r="21" fill="#92400e" stroke="#f59e0b" stroke-width="2.5"/>
        <ellipse cx="33" cy="40" rx="4" ry="6" fill="#fef08a"/>
        <ellipse cx="47" cy="40" rx="4" ry="6" fill="#fef08a"/>
        <circle cx="33" cy="41" r="2" fill="#1e1b4b"/>
        <circle cx="47" cy="41" r="2" fill="#1e1b4b"/>
        <path d="M30 62 L26 70 M35 63 L34 71 M45 63 L46 71 M50 62 L54 70" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `
  },

  imp: {
    id: 'imp',
    universe: 'yugioh',
    name: 'Tiểu Quỷ Sừng Đỏ',
    tribe: 'Ác Quỷ',
    level: 1,
    hp: 15,
    atk: 15,
    def: 10,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 1 }
    ],
    onSummonCrest: { type: 'MOVE', amount: 1 },
    passiveDesc: 'Xuất hiện tặng ngay +1👟 Bước Chân.',
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M18 46 L8 32 L24 36 Z" fill="#4c1d95" stroke="#a78bfa" stroke-width="1.8"/>
        <path d="M62 46 L72 32 L56 36 Z" fill="#4c1d95" stroke="#a78bfa" stroke-width="1.8"/>
        <circle cx="40" cy="46" r="19" fill="#581c87" stroke="#c084fc" stroke-width="2.4"/>
        <polygon points="35,29 40,10 45,29" fill="#ef4444" stroke="#fecaca" stroke-width="1.8"/>
        <polygon points="28,42 36,45 30,49" fill="#fde047"/>
        <polygon points="52,42 44,45 50,49" fill="#fde047"/>
        <path d="M32 55 Q40 60 48 55" fill="none" stroke="#fca5a5" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `
  },

  warp_vortex: {
    id: 'warp_vortex',
    universe: 'yugioh',
    name: 'Cổng Xoáy Warp Vortex',
    tribe: 'Vật Phẩm',
    level: 1,
    hp: 15,
    atk: 0,
    def: 15,
    flying: false,
    speed: 0,
    isItem: true,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 2 }
    ],
    passiveDesc: 'Cổng không gian chuẩn truyện Duke Devlin: Kéo đồng minh dịch chuyển xuyên bản đồ!',
    magic: {
      name: 'Triệu Tập Xuyên Không',
      costs: { TRAP: 1, MOVE: 1 },
      cooldown: 1,
      shape: 'DIAMOND',
      range: 5,
      targetType: 'ALLY_WARP',
      fxStyle: 'TELEPORT',
      desc: 'Cần 1⚡ + 1👟: Chọn 1 đồng minh trong tầm 5 ô, dịch chuyển tức thời họ tới sát cạnh Cổng Warp này!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <circle cx="40" cy="40" r="30" fill="#0f172a" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4"/>
        <circle cx="40" cy="40" r="21" fill="none" stroke="#a855f7" stroke-width="3.5" stroke-dasharray="10 5"/>
        <circle cx="40" cy="40" r="12" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/>
        <circle cx="40" cy="40" r="5" fill="#fff"/>
      </svg>
    `
  },

  baby_dragon: {
    id: 'baby_dragon',
    universe: 'yugioh',
    name: 'Rồng Con Lửa Nhỏ',
    tribe: 'Rồng',
    level: 1,
    hp: 15,
    atk: 15,
    def: 10,
    flying: true,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }
    ],
    passiveDesc: 'Bay vượt qua đầu quái thú khác (tốn 2👟).',
    magic: {
      name: 'Đốm Lửa Nhỏ',
      costs: { MAGIC: 1 },
      cooldown: 0,
      shape: 'DIAMOND',
      range: 2,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 10,
      fxStyle: 'FIRE',
      desc: 'Cần 1✨: Phun cầu lửa gây 10 sát thương trong bán kính 2 ô.'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M16 42 L6 24 L27 32 Z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.8"/>
        <path d="M64 42 L74 24 L53 32 Z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.8"/>
        <ellipse cx="40" cy="48" rx="18" ry="17" fill="#f59e0b" stroke="#fef08a" stroke-width="2.2"/>
        <circle cx="40" cy="30" r="14" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/>
        <polygon points="32,18 28,9 37,16" fill="#dc2626"/>
        <polygon points="48,18 52,9 43,16" fill="#dc2626"/>
        <circle cx="35" cy="29" r="3" fill="#0f172a"/>
        <circle cx="45" cy="29" r="3" fill="#0f172a"/>
        <ellipse cx="40" cy="50" rx="10" ry="9" fill="#fef3c7"/>
      </svg>
    `
  },

  karbonala: {
    id: 'karbonala',
    universe: 'yugioh',
    name: 'Chiến Binh Giáp Sắt',
    tribe: 'Chiến Binh',
    level: 1,
    hp: 15,
    atk: 15,
    def: 15,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Chiến binh tiên phong giữ tuyến đầu ổn định.',
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M22 64 L26 42 L54 42 L58 64 Z" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
        <path d="M26 38 C26 20 54 20 54 38 L52 46 L28 46 Z" fill="#64748b" stroke="#e2e8f0" stroke-width="2.2"/>
        <rect x="31" y="32" width="18" height="6" rx="2" fill="#0f172a"/>
        <circle cx="36" cy="35" r="2" fill="#38bdf8"/>
        <circle cx="44" cy="35" r="2" fill="#38bdf8"/>
        <polygon points="40,10 35,23 45,23" fill="#ef4444"/>
        <line x1="62" y1="58" x2="68" y2="18" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `
  },

  celtic: {
    id: 'celtic',
    universe: 'yugioh',
    name: 'Kiếm Sĩ Tinh Linh',
    tribe: 'Chiến Binh',
    level: 2,
    hp: 20,
    atk: 20,
    def: 15,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 1 }, { type: 'MAGIC', mult: 1 }
    ],
    magic: {
      name: 'Thánh Kiếm Tinh Linh',
      costs: { MAGIC: 1, ATK: 1 },
      cooldown: 1,
      shape: 'SELF',
      range: 0,
      targetType: 'SELF',
      type: 'BUFF_ATK',
      value: 15,
      fxStyle: 'BUFF',
      desc: 'Cần 1✨ + 1⚔️ (Hồi 1 lượt): Cường hóa Thánh Kiếm tăng +15 ATK trong lượt này!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M20 66 L28 44 L52 44 L60 66 Z" fill="#15803d" stroke="#86efac" stroke-width="2"/>
        <polygon points="16,36 28,34 26,42" fill="#fde68a"/>
        <polygon points="64,36 52,34 54,42" fill="#fde68a"/>
        <circle cx="40" cy="37" r="13" fill="#fde68a" stroke="#ca8a04" stroke-width="1.6"/>
        <path d="M26 33 L40 12 L54 33 Z" fill="#16a34a" stroke="#bbf7d0" stroke-width="2"/>
        <circle cx="40" cy="27" r="3" fill="#ef4444"/>
        <line x1="64" y1="62" x2="70" y2="16" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
        <line x1="59" y1="48" x2="71" y2="50" stroke="#fbbf24" stroke-width="3"/>
      </svg>
    `
  },

  twin_swords: {
    id: 'twin_swords',
    universe: 'yugioh',
    name: 'Kỵ Sĩ Song Kiếm',
    tribe: 'Chiến Binh',
    level: 2,
    hp: 20,
    atk: 20,
    def: 15,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Quân bài tủ của Duke Devlin: Chém liên hoàn 2 nhát!',
    magic: {
      name: 'Song Kiếm Liên Hoàn',
      costs: { MAGIC: 1, ATK: 1 },
      cooldown: 1,
      shape: 'SELF',
      range: 0,
      targetType: 'SELF',
      type: 'EXTRA_ATK',
      value: 5,
      fxStyle: 'BUFF',
      desc: 'Cần 1✨ + 1⚔️: Tăng +5 ATK và làm mới lượt chém (có thể chém 2 lần trong lượt)!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M22 66 L28 42 L52 42 L58 66 Z" fill="#1d4ed8" stroke="#fde047" stroke-width="2"/>
        <circle cx="40" cy="34" r="12" fill="#e2e8f0" stroke="#60a5fa" stroke-width="2"/>
        <rect x="33" y="31" width="14" height="5" rx="2" fill="#0f172a"/>
        <line x1="14" y1="60" x2="8" y2="16" stroke="#f8fafc" stroke-width="3.8" stroke-linecap="round"/>
        <line x1="66" y1="60" x2="72" y2="16" stroke="#f8fafc" stroke-width="3.8" stroke-linecap="round"/>
      </svg>
    `
  },

  thunderball: {
    id: 'thunderball',
    universe: 'yugioh',
    name: 'Cầu Lôi Điện Thunderball',
    tribe: 'Ác Quỷ',
    level: 2,
    hp: 20,
    atk: 20,
    def: 15,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 1 }
    ],
    passiveDesc: 'Quái chuẩn manga DDM: Lăn sấm sét xuyên đường hầm!',
    magic: {
      name: 'Lăn Cầu Phóng Sét',
      costs: { MAGIC: 1, MOVE: 1 },
      cooldown: 1,
      shape: 'LINE',
      range: 3,
      targetType: 'EMPTY_TILE',
      type: 'TELEPORT_SHOCK',
      landingShock: 15,
      fxStyle: 'LIGHTNING',
      desc: 'Cần 1✨ + 1👟 (Trục thẳng 3 ô): Lăn tức thời tới ô đường hầm trống và giật 15 sát thương lên mọi kẻ địch đứng cạnh điểm đáp!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <circle cx="40" cy="40" r="22" fill="#1e293b" stroke="#fde047" stroke-width="3"/>
        <polygon points="42,14 28,40 40,40 36,66 54,36 42,36" fill="#facc15"/>
        <circle cx="31" cy="34" r="3" fill="#38bdf8"/>
        <circle cx="49" cy="34" r="3" fill="#38bdf8"/>
      </svg>
    `
  },

  strike_ninja: {
    id: 'strike_ninja',
    universe: 'yugioh',
    name: 'Ninja Ám Sát',
    tribe: 'Chiến Binh',
    level: 2,
    hp: 20,
    atk: 25,
    def: 15,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'TRAP', mult: 2 }
    ],
    magic: {
      name: 'Thuật Tốc Biến Ám Ảnh',
      costs: { MAGIC: 1, MOVE: 1 },
      cooldown: 1,
      shape: 'DIAMOND',
      range: 3,
      targetType: 'EMPTY_TILE',
      type: 'TELEPORT',
      fxStyle: 'TELEPORT',
      desc: 'Cần 1✨ + 1👟 (Hồi 1 lượt): Dịch chuyển tức thời vượt mọi chướng ngại tới ô đường hầm trống trong tầm 3 ô!'
    },
    trap: {
      name: 'Thuật Ẩn Thân',
      cost: 1,
      type: 'DODGE',
      value: 999,
      desc: 'Tốn 1⚡ khi bị đánh: Hóa khói né hoàn toàn mọi sát thương!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M52 28 Q72 22 74 36 Q62 34 54 36 Z" fill="#dc2626"/>
        <path d="M22 66 L28 44 L52 44 L58 66 Z" fill="#1e1b4b" stroke="#818cf8" stroke-width="2"/>
        <circle cx="40" cy="34" r="14" fill="#312e81" stroke="#a5b4fc" stroke-width="2"/>
        <rect x="29" y="29" width="22" height="7" rx="3" fill="#fde68a"/>
        <polygon points="32,31 38,33 33,35" fill="#dc2626"/>
        <polygon points="48,31 42,33 47,35" fill="#dc2626"/>
        <line x1="14" y1="58" x2="66" y2="16" stroke="#e2e8f0" stroke-width="3.2" stroke-linecap="round"/>
      </svg>
    `
  },

  croco: {
    id: 'croco',
    universe: 'yugioh',
    name: 'Vệ Binh Thằn Lằn Giáp',
    tribe: 'Bò Sát',
    level: 2,
    hp: 25,
    atk: 20,
    def: 22,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'DEF', mult: 2 }, { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Giáp siêu dày (22 DEF), khắc tinh phản đòn cận chiến!',
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M20 66 L26 42 L54 42 L60 66 Z" fill="#065f46" stroke="#fbbf24" stroke-width="2.2"/>
        <path d="M27 36 L40 16 L53 36 L48 45 L32 45 Z" fill="#10b981" stroke="#a7f3d0" stroke-width="2"/>
        <circle cx="35" cy="32" r="2.5" fill="#fef08a"/>
        <circle cx="45" cy="32" r="2.5" fill="#fef08a"/>
        <path d="M12 34 L28 40 L28 56 C18 53 12 46 12 34 Z" fill="#fbbf24" stroke="#fef3c7" stroke-width="2"/>
      </svg>
    `
  },

  blast_orb: {
    id: 'blast_orb',
    universe: 'yugioh',
    name: 'Quả Cầu Bẫy Nổ',
    tribe: 'Vật Phẩm',
    level: 2,
    hp: 10,
    atk: 0,
    def: 20,
    flying: false,
    speed: 0,
    isItem: true,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'TRAP', mult: 2 }, { type: 'MAGIC', mult: 1 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Bị phá hủy sẽ tự phát nổ 25 sát thương ra 8 ô xung quanh!',
    magic: {
      name: 'Kích Nổ Địa Ngục',
      costs: { TRAP: 1, MAGIC: 1 },
      cooldown: 0,
      shape: 'AROUND_8',
      range: 1,
      targetType: 'SELF',
      type: 'SELF_EXPLODE',
      value: 25,
      fxStyle: 'FIRE',
      desc: 'Cần 1⚡ + 1✨: Phát nổ ngay lập tức, gây 25 sát thương lên toàn bộ kẻ địch trong 8 ô xung quanh!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <polygon points="40,8 47,24 65,17 55,34 72,42 54,48 63,65 46,56 40,72 34,56 17,65 26,48 8,42 25,34 15,17 33,24"
          fill="#ea580c" stroke="#fde047" stroke-width="2"/>
        <circle cx="40" cy="40" r="16" fill="#1e293b" stroke="#fb923c" stroke-width="2.5"/>
        <circle cx="40" cy="40" r="7" fill="#ef4444"/>
        <circle cx="38" cy="38" r="2.5" fill="#fff"/>
      </svg>
    `
  },

  gaia: {
    id: 'gaia',
    universe: 'yugioh',
    name: 'Kỵ Sĩ Ám Hắc Gaia',
    tribe: 'Chiến Binh',
    level: 3,
    hp: 30,
    atk: 30,
    def: 20,
    flying: false,
    speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 },
      { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Chiến Mã Thần Tốc: Mỗi 1👟 Bước Chân đi được tới 2 ô liên tiếp!',
    magic: {
      name: 'Xoắn Ốc Thương Kích',
      costs: { ATK: 2, MOVE: 1 },
      cooldown: 2,
      shape: 'LINE',
      range: 2,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 25,
      fxStyle: 'WIND_SPIRAL',
      desc: 'Cần 2⚔️ + 1👟 (Trục thẳng 2 ô, Hồi 2 lượt): Đâm xuyên giáp gây 25 sát thương!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M18 66 L26 42 L54 42 L62 66 Z" fill="#312e81" stroke="#fbbf24" stroke-width="2.2"/>
        <polygon points="24,34 14,14 32,26" fill="#fbbf24"/>
        <polygon points="56,34 66,14 48,26" fill="#fbbf24"/>
        <path d="M26 38 C26 18 54 18 54 38 L50 47 L30 47 Z" fill="#1e3a8a" stroke="#93c5fd" stroke-width="2"/>
        <polygon points="32,34 39,36 33,39" fill="#fde047"/>
        <polygon points="48,34 41,36 47,39" fill="#fde047"/>
        <polygon points="10,58 24,22 28,58" fill="#c084fc" stroke="#f3e8ff" stroke-width="1.6"/>
        <polygon points="70,58 56,22 52,58" fill="#c084fc" stroke="#f3e8ff" stroke-width="1.6"/>
      </svg>
    `
  },

  mighty_mage: {
    id: 'mighty_mage',
    universe: 'yugioh',
    name: 'Đại Pháp Sư Mighty Mage',
    tribe: 'Phù Thủy',
    level: 3,
    hp: 25,
    atk: 25,
    def: 20,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 },
      { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Pháp sư dịch chuyển chiến thuật từ manga DDM!',
    magic: {
      name: 'Bước Nhảy Không Gian Ma Đạo',
      costs: { MAGIC: 2, MOVE: 1 },
      cooldown: 1,
      shape: 'DIAMOND',
      range: 4,
      targetType: 'EMPTY_TILE',
      type: 'TELEPORT_SHOCK',
      landingShock: 15,
      fxStyle: 'TELEPORT',
      desc: 'Cần 2✨ + 1👟 (Hồi 1 lượt): Dịch chuyển tới ô trống trong tầm 4 ô và nổ sóng ma pháp 15 sát thương quanh điểm đáp!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M18 68 L28 40 L52 40 L62 68 Z" fill="#0f766e" stroke="#fde047" stroke-width="2.2"/>
        <polygon points="16,32 40,6 64,32" fill="#115e59" stroke="#5eead4" stroke-width="2"/>
        <circle cx="40" cy="36" r="10" fill="#0f172a"/>
        <circle cx="36" cy="36" r="2.5" fill="#fde047"/>
        <circle cx="44" cy="36" r="2.5" fill="#fde047"/>
        <circle cx="67" cy="22" r="6" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.8"/>
        <line x1="63" y1="66" x2="67" y2="28" stroke="#fde047" stroke-width="3"/>
      </svg>
    `
  },

  orgoth: {
    id: 'orgoth',
    universe: 'yugioh',
    name: 'Chúa Tể Chiến Trận Orgoth',
    tribe: 'Chiến Binh',
    level: 3,
    hp: 35,
    atk: 30,
    def: 25,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'ATK', mult: 2 },
      { type: 'DEF', mult: 2 }, { type: 'MAGIC', mult: 2 }
    ],
    magic: {
      name: 'Xúc Xắc Cuồng Nộ Orgoth',
      costs: { MAGIC: 2, ATK: 1 },
      cooldown: 2,
      shape: 'SELF',
      range: 0,
      targetType: 'SELF',
      type: 'ORGOTH_ROLL',
      value: 15,
      fxStyle: 'BUFF',
      desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Tung xúc xắc ma thần tăng vĩnh viễn +10 đến +20 ATK và hồi 10 HP!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M16 68 L24 40 L56 40 L64 68 Z" fill="#7f1d1d" stroke="#fbbf24" stroke-width="2.4"/>
        <polygon points="25,30 10,10 32,22" fill="#fde047" stroke="#b45309" stroke-width="1.5"/>
        <polygon points="55,30 70,10 48,22" fill="#fde047" stroke="#b45309" stroke-width="1.5"/>
        <circle cx="40" cy="34" r="14" fill="#dc2626" stroke="#fecaca" stroke-width="2"/>
        <polygon points="31,32 38,35 32,37" fill="#fef08a"/>
        <polygon points="49,32 42,35 48,37" fill="#fef08a"/>
        <path d="M64 66 L70 10 L76 28 L68 44 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.8"/>
      </svg>
    `
  },

  skull: {
    id: 'skull',
    universe: 'yugioh',
    name: 'Triệu Hồi Demon',
    tribe: 'Ác Quỷ',
    level: 3,
    hp: 30,
    atk: 35,
    def: 15,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 },
      { type: 'MOVE', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    magic: {
      name: 'Ma Lôi Kích',
      costs: { MAGIC: 2, ATK: 1 },
      cooldown: 1,
      shape: 'DIAMOND',
      range: 2,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 22,
      fxStyle: 'LIGHTNING',
      desc: 'Cần 2✨ + 1⚔️ (Hồi 1 lượt): Giáng sét ma giới gây 22 sát thương xuyên giáp trong tầm 2 ô!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M16 66 L24 40 L56 40 L64 66 Z" fill="#3b0764" stroke="#cbd5e1" stroke-width="2.2"/>
        <path d="M24 30 Q8 14 20 8 Q28 16 30 24 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.8"/>
        <path d="M56 30 Q72 14 60 8 Q52 16 50 24 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.8"/>
        <path d="M27 28 C27 15 53 15 53 28 L49 46 L31 46 Z" fill="#f1f5f9" stroke="#475569" stroke-width="2"/>
        <polygon points="31,31 38,34 32,37" fill="#ef4444"/>
        <polygon points="49,31 42,34 48,37" fill="#ef4444"/>
        <line x1="35" y1="42" x2="35" y2="46" stroke="#334155" stroke-width="2"/>
        <line x1="40" y1="42" x2="40" y2="46" stroke="#334155" stroke-width="2"/>
        <line x1="45" y1="42" x2="45" y2="46" stroke="#334155" stroke-width="2"/>
      </svg>
    `
  },

  dark_magician: {
    id: 'dark_magician',
    universe: 'yugioh',
    name: 'Phù Thủy Áo Đen',
    tribe: 'Phù Thủy',
    level: 4,
    hp: 40,
    atk: 40,
    def: 30,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 2 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 },
      { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    magic: {
      name: 'Hắc Ma Đạo Tối Thượng',
      costs: { MAGIC: 3, ATK: 1 },
      cooldown: 2,
      shape: 'DIAMOND',
      range: 3,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 30,
      splash: 10,
      fxStyle: 'DARK_MAGIC',
      desc: 'Cần 3✨ + 1⚔️ (Hồi 2 lượt): Đại chưởng Hắc Ma Đạo gây 30 sát thương mục tiêu chính & 10 sát thương lan cạnh bên!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <circle cx="40" cy="40" r="34" fill="none" stroke="#a855f7" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M18 68 L28 42 L52 42 L62 68 Z" fill="#4c1d95" stroke="#fbbf24" stroke-width="2.4"/>
        <circle cx="40" cy="37" r="11" fill="#fde68a" stroke="#ca8a04" stroke-width="1.5"/>
        <polygon points="34,36 39,37 35,39" fill="#7e22ce"/>
        <polygon points="46,36 41,37 45,39" fill="#7e22ce"/>
        <polygon points="22,32 40,4 58,32 48,29 40,14 32,29" fill="#581c87" stroke="#fbbf24" stroke-width="2.2"/>
        <line x1="65" y1="66" x2="71" y2="14" stroke="#10b981" stroke-width="3.8" stroke-linecap="round"/>
        <circle cx="71" cy="14" r="5.5" fill="#34d399" stroke="#fef08a" stroke-width="1.8"/>
      </svg>
    `
  },

  red_eyes: {
    id: 'red_eyes',
    universe: 'yugioh',
    name: 'Rồng Đen Mắt Đỏ',
    tribe: 'Rồng',
    level: 4,
    hp: 40,
    atk: 40,
    def: 25,
    flying: true,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'MOVE', mult: 2 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }
    ],
    passiveDesc: 'Bay vượt địa hình quái thú (2👟).',
    magic: {
      name: 'Hắc Viêm Đạn Địa Ngục',
      costs: { MAGIC: 2, ATK: 1 },
      cooldown: 2,
      shape: 'DIAMOND',
      range: 3,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 25,
      burn: 5,
      fxStyle: 'FIRE',
      desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Bắn Hắc Viêm gây 25 sát thương tầm 3 ô và thiêu đốt -5 HP!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <polygon points="40,42 6,12 14,48" fill="#1e293b" stroke="#ef4444" stroke-width="2"/>
        <polygon points="40,42 74,12 66,48" fill="#1e293b" stroke="#ef4444" stroke-width="2"/>
        <path d="M24 66 L30 40 L50 40 L56 66 Z" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
        <polygon points="27,32 22,10 36,24 40,12 44,24 58,10 53,32 46,44 34,44"
          fill="#111827" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="32,31 38,34 33,36" fill="#ef4444"/>
        <polygon points="48,31 42,34 47,36" fill="#ef4444"/>
      </svg>
    `
  },

  blue_eyes: {
    id: 'blue_eyes',
    universe: 'yugioh',
    name: 'Rồng Trắng Mắt Xanh',
    tribe: 'Rồng',
    level: 4,
    hp: 45,
    atk: 45,
    def: 30,
    flying: true,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'ATK', mult: 3 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 },
      { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Rồng Huyền Thoại Bay vượt chướng ngại (2👟).',
    magic: {
      name: 'Bạch Quang Hủy Diệt',
      costs: { MAGIC: 3, ATK: 2 },
      cooldown: 2,
      mustNotMoved: true,
      mustNotAttacked: true,
      shape: 'DIAMOND',
      range: 3,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 35,
      splash: 15,
      fxStyle: 'LIGHT_BEAM',
      desc: 'Cần 3✨ + 2⚔️ & Chưa di chuyển/tấn công (Hồi 2 lượt): Tụ lực phóng đại pháo gây 35 sát thương + 15 nổ lan!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <polygon points="40,42 5,10 14,50" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.2"/>
        <polygon points="40,42 75,10 66,50" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.2"/>
        <path d="M24 68 L30 40 L50 40 L56 68 Z" fill="#f8fafc" stroke="#60a5fa" stroke-width="2.2"/>
        <polygon points="27,32 22,9 36,23 40,10 44,23 58,9 53,32 46,45 34,45"
          fill="#f8fafc" stroke="#38bdf8" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="32,31 38,34 33,36" fill="#0284c7"/>
        <polygon points="48,31 42,34 47,36" fill="#0284c7"/>
      </svg>
    `
  },

  // ======================= NARUTO SHIPPUDEN UNIVERSE =======================
  shadow_clone: {
    id: 'shadow_clone',
    universe: 'naruto',
    name: 'Ảnh Phân Thân Naruto',
    tribe: 'Nhẫn Giả',
    level: 1,
    hp: 15,
    atk: 15,
    def: 10,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'TRAP', mult: 1 }
    ],
    passiveDesc: 'Tiên phong mở đường tốc độ cao của Làng Lá.',
    trap: {
      name: 'Thuật Thế Thân Khói',
      cost: 1,
      type: 'DODGE',
      value: 999,
      desc: 'Tốn 1⚡ khi bị đánh: Hóa khúc gỗ bốc khói né sạch hoàn toàn đòn đánh!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M22 66 L28 42 L52 42 L58 66 Z" fill="#ea580c" stroke="#0f172a" stroke-width="2"/>
        <polygon points="22,32 20,16 32,24 40,10 48,24 60,16 58,32" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>
        <circle cx="40" cy="36" r="12" fill="#fed7aa"/>
        <rect x="29" y="27" width="22" height="5" fill="#1e293b"/>
        <circle cx="36" cy="37" r="2" fill="#0284c7"/>
        <circle cx="44" cy="37" r="2" fill="#0284c7"/>
      </svg>
    `
  },

  gamakichi: {
    id: 'gamakichi',
    universe: 'naruto',
    name: 'Cóc Nhỏ Gamakichi',
    tribe: 'Thông Linh',
    level: 1,
    hp: 15,
    atk: 15,
    def: 15,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'DEF', mult: 1 }
    ],
    magic: {
      name: 'Thủy Độn: Thiết Pháo Thủy',
      costs: { MAGIC: 1 },
      cooldown: 0,
      shape: 'DIAMOND',
      range: 2,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 10,
      fxStyle: 'WATER',
      desc: 'Cần 1✨: Phun đạn nước gây 10 sát thương trong tầm 2 ô.'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <ellipse cx="40" cy="48" rx="22" ry="16" fill="#f97316" stroke="#7c2d12" stroke-width="2.2"/>
        <circle cx="30" cy="31" r="8" fill="#fb923c" stroke="#7c2d12" stroke-width="1.8"/>
        <circle cx="50" cy="31" r="8" fill="#fb923c" stroke="#7c2d12" stroke-width="1.8"/>
        <circle cx="30" cy="31" r="3" fill="#fde047"/>
        <circle cx="50" cy="31" r="3" fill="#fde047"/>
        <path d="M26 48 Q40 55 54 48" fill="none" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `
  },

  uchiha_crow: {
    id: 'uchiha_crow',
    universe: 'naruto',
    name: 'Quạ Ảo Thuật Sharingan',
    tribe: 'Thông Linh',
    level: 1,
    hp: 15,
    atk: 15,
    def: 10,
    flying: true,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 1 }, { type: 'TRAP', mult: 1 }
    ],
    passiveDesc: 'Bay vượt đầu quái khác (2👟).',
    magic: {
      name: 'Ảo Thuật Sharingan Trói Chân',
      costs: { MAGIC: 1, TRAP: 1 },
      cooldown: 1,
      shape: 'DIAMOND',
      range: 2,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 8,
      stun: true,
      fxStyle: 'DARK_MAGIC',
      desc: 'Cần 1✨ + 1⚡ (Hồi 1 lượt): Gây 8 sát thương và khóa chặt di chuyển của kẻ địch 1 lượt!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <polygon points="40,40 6,20 18,48" fill="#0f172a" stroke="#64748b" stroke-width="1.8"/>
        <polygon points="40,40 74,20 62,48" fill="#0f172a" stroke="#64748b" stroke-width="1.8"/>
        <ellipse cx="40" cy="44" rx="14" ry="18" fill="#1e293b" stroke="#94a3b8" stroke-width="1.8"/>
        <polygon points="40,34 34,42 46,42" fill="#facc15"/>
        <circle cx="36" cy="30" r="3" fill="#ef4444"/>
        <circle cx="44" cy="30" r="3" fill="#ef4444"/>
      </svg>
    `
  },

  white_snake: {
    id: 'white_snake',
    universe: 'naruto',
    name: 'Bạch Xà Tiềm Ảnh',
    tribe: 'Thông Linh',
    level: 1,
    hp: 15,
    atk: 20,
    def: 10,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 1 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Sức tấn công cao nhất nhóm Cấp 1 (20 ATK).',
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M24 62 Q14 46 34 42 Q58 38 42 22" fill="none" stroke="#f8fafc" stroke-width="11" stroke-linecap="round"/>
        <circle cx="42" cy="22" r="9" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/>
        <circle cx="39" cy="20" r="2" fill="#eab308"/>
        <circle cx="45" cy="20" r="2" fill="#eab308"/>
        <path d="M42 28 L40 35 M42 28 L44 35" stroke="#ef4444" stroke-width="1.6"/>
      </svg>
    `
  },

  flying_raijin: {
    id: 'flying_raijin',
    universe: 'naruto',
    name: 'Minato Tia Chớp Vàng',
    tribe: 'Nhẫn Giả',
    level: 2,
    hp: 20,
    atk: 25,
    def: 15,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 1 }
    ],
    passiveDesc: 'Bậc thầy không-thời gian thuật tốc biến xa nhất game!',
    magic: {
      name: 'Phi Lôi Thần Thuật (Flying Raijin)',
      costs: { MAGIC: 1, MOVE: 1 },
      cooldown: 1,
      shape: 'DIAMOND',
      range: 5,
      targetType: 'EMPTY_TILE',
      type: 'TELEPORT',
      buffAtk: 5,
      fxStyle: 'TELEPORT',
      desc: 'Cần 1✨ + 1👟 (Hồi 1 lượt): Phóng Kunai dịch chuyển tức thời tới ô trống trong tầm 5 ô và nhận +5 ATK!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M18 68 L28 40 L52 40 L62 68 Z" fill="#f8fafc" stroke="#ef4444" stroke-width="2.2"/>
        <polygon points="20,38 22,14 34,24 40,10 46,24 58,14 60,38" fill="#fde047" stroke="#ca8a04" stroke-width="1.6"/>
        <circle cx="40" cy="36" r="11" fill="#ffedd5"/>
        <rect x="30" y="28" width="20" height="4.5" fill="#1e3a8a"/>
        <circle cx="36" cy="37" r="2" fill="#0284c7"/>
        <circle cx="44" cy="37" r="2" fill="#0284c7"/>
      </svg>
    `
  },

  kakashi_ninja: {
    id: 'kakashi_ninja',
    universe: 'naruto',
    name: 'Kakashi Lôi Cắt',
    tribe: 'Nhẫn Giả',
    level: 2,
    hp: 25,
    atk: 25,
    def: 20,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    magic: {
      name: 'Lôi Độn: Raikiri',
      costs: { MAGIC: 1, ATK: 1 },
      cooldown: 1,
      shape: 'LINE',
      range: 2,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 20,
      fxStyle: 'LIGHTNING',
      desc: 'Cần 1✨ + 1⚔️ (Trục thẳng 2 ô, Hồi 1 lượt): Chưởng Lôi Cắt xuyên giáp gây 20 sát thương!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M20 66 L28 42 L52 42 L60 66 Z" fill="#166534" stroke="#94a3b8" stroke-width="2"/>
        <polygon points="26,32 22,12 38,20 46,8 56,22 54,34" fill="#e2e8f0" stroke="#64748b" stroke-width="1.6"/>
        <circle cx="40" cy="36" r="11" fill="#1e293b"/>
        <rect x="29" y="29" width="22" height="6" fill="#fed7aa"/>
        <circle cx="35" cy="32" r="2.2" fill="#ef4444"/>
        <circle cx="45" cy="32" r="2" fill="#0f172a"/>
      </svg>
    `
  },

  garuda_hawk: {
    id: 'garuda_hawk',
    universe: 'naruto',
    name: 'Đại Bàng Chiến Garuda',
    tribe: 'Thông Linh',
    level: 2,
    hp: 20,
    atk: 25,
    def: 15,
    flying: true,
    speed: 2,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MOVE', mult: 2 }, { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    passiveDesc: 'Vừa Bay vượt đầu vừa Thần Tốc (1👟 đi 2 ô)!',
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <polygon points="40,42 4,14 18,52" fill="#78350f" stroke="#fde68a" stroke-width="2"/>
        <polygon points="40,42 76,14 62,52" fill="#78350f" stroke="#fde68a" stroke-width="2"/>
        <ellipse cx="40" cy="44" rx="14" ry="18" fill="#92400e" stroke="#f59e0b" stroke-width="2"/>
        <polygon points="40,34 34,43 46,43" fill="#facc15"/>
        <circle cx="35" cy="29" r="2.5" fill="#fef08a"/>
        <circle cx="45" cy="29" r="2.5" fill="#fef08a"/>
      </svg>
    `
  },

  rinne_portal: {
    id: 'rinne_portal',
    universe: 'naruto',
    name: 'Hộ Vệ Rinnegan Hoán Vị',
    tribe: 'Nhẫn Giả',
    level: 2,
    hp: 25,
    atk: 20,
    def: 20,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    passiveDesc: 'Huyết kế Rinnegan: Hoán đổi vị trí chiến thuật đỉnh cao!',
    magic: {
      name: 'Thiên Thủ Lực (Amenotejikara)',
      costs: { MAGIC: 1, TRAP: 1 },
      cooldown: 1,
      shape: 'DIAMOND',
      range: 4,
      targetType: 'ANY_UNIT',
      type: 'SWAP_POS',
      fxStyle: 'TELEPORT',
      desc: 'Cần 1✨ + 1⚡ (Hồi 1 lượt): Hoán đổi tức thời vị trí đứng giữa bản thân với BẤT KỲ quái thú đồng minh hoặc địch nào trong tầm 4 ô!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <circle cx="40" cy="40" r="28" fill="#3b0764" stroke="#c084fc" stroke-width="2.5"/>
        <circle cx="40" cy="40" r="20" fill="none" stroke="#d8b4fe" stroke-width="2"/>
        <circle cx="40" cy="40" r="12" fill="none" stroke="#e9d5ff" stroke-width="2"/>
        <circle cx="40" cy="40" r="5" fill="#090d16"/>
      </svg>
    `
  },

  gamabunta: {
    id: 'gamabunta',
    universe: 'naruto',
    name: 'Tiên Nhân Cóc Gamabunta',
    tribe: 'Thông Linh',
    level: 3,
    hp: 35,
    atk: 30,
    def: 25,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'DEF', mult: 2 },
      { type: 'MAGIC', mult: 2 }, { type: 'MOVE', mult: 1 }
    ],
    magic: {
      name: 'Hỏa Độn: Hà Mô Du Viêm Đạn',
      costs: { MAGIC: 2, ATK: 1 },
      cooldown: 2,
      shape: 'DIAMOND',
      range: 2,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 20,
      burn: 8,
      fxStyle: 'FIRE',
      desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Phun biển lửa dầu cóc gây 20 sát thương tầm 2 ô + Bỏng -8 HP!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <ellipse cx="40" cy="50" rx="26" ry="18" fill="#9a3412" stroke="#fdba74" stroke-width="2.4"/>
        <path d="M22 44 L58 44 L54 64 L26 64 Z" fill="#1e3a8a"/>
        <circle cx="28" cy="30" r="9" fill="#c2410c" stroke="#fed7aa" stroke-width="1.8"/>
        <circle cx="52" cy="30" r="9" fill="#c2410c" stroke="#fed7aa" stroke-width="1.8"/>
        <circle cx="28" cy="30" r="3.5" fill="#fde047"/>
        <circle cx="52" cy="30" r="3.5" fill="#fde047"/>
        <line x1="66" y1="62" x2="72" y2="14" stroke="#e2e8f0" stroke-width="4"/>
      </svg>
    `
  },

  sage_naruto: {
    id: 'sage_naruto',
    universe: 'naruto',
    name: 'Naruto Tiên Nhân Thuật',
    tribe: 'Nhẫn Giả',
    level: 3,
    hp: 30,
    atk: 35,
    def: 20,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'ATK', mult: 2 },
      { type: 'MOVE', mult: 2 }, { type: 'DEF', mult: 1 }
    ],
    magic: {
      name: 'Phong Độn: Rasenshuriken',
      costs: { MAGIC: 2, MOVE: 1, ATK: 1 },
      cooldown: 2,
      shape: 'DIAMOND',
      range: 3,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 25,
      splash: 10,
      fxStyle: 'WIND_SPIRAL',
      desc: 'Cần 2✨ + 1👟 + 1⚔️ (Hồi 2 lượt): Phóng đại phi tiêu gió tầm 3 ô gây 25 sát thương chính & 10 sát thương lan xung quanh!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M18 68 L26 42 L54 42 L62 68 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.2"/>
        <polygon points="20,34 18,16 32,24 40,8 48,24 62,16 60,34" fill="#facc15" stroke="#ca8a04" stroke-width="1.6"/>
        <circle cx="40" cy="36" r="12" fill="#fed7aa"/>
        <circle cx="35" cy="36" r="3" fill="#fb923c"/>
        <circle cx="45" cy="36" r="3" fill="#fb923c"/>
        <circle cx="66" cy="44" r="9" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/>
      </svg>
    `
  },

  manda_snake: {
    id: 'manda_snake',
    universe: 'naruto',
    name: 'Vạn Xà Vương Manda',
    tribe: 'Thông Linh',
    level: 3,
    hp: 35,
    atk: 35,
    def: 20,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'ATK', mult: 2 }, { type: 'MAGIC', mult: 2 },
      { type: 'TRAP', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    magic: {
      name: 'Cuộn Siết Tử Thần',
      costs: { MAGIC: 2, ATK: 1 },
      cooldown: 2,
      shape: 'DIAMOND',
      range: 2,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 20,
      stun: true,
      fxStyle: 'DARK_MAGIC',
      desc: 'Cần 2✨ + 1⚔️ (Hồi 2 lượt): Quấn siết gây 20 sát thương tầm 2 ô và khóa cứng di chuyển 1 lượt!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M18 64 Q12 44 38 44 Q64 44 42 22" fill="none" stroke="#6b21a8" stroke-width="14" stroke-linecap="round"/>
        <polygon points="30,18 42,8 54,18 48,30 36,30" fill="#581c87" stroke="#d8b4fe" stroke-width="2"/>
        <circle cx="38" cy="19" r="2.5" fill="#4ade80"/>
        <circle cx="46" cy="19" r="2.5" fill="#4ade80"/>
      </svg>
    `
  },

  itachi_uchiha: {
    id: 'itachi_uchiha',
    universe: 'naruto',
    name: 'Uchiha Itachi Mangekyou',
    tribe: 'Nhẫn Giả',
    level: 3,
    hp: 30,
    atk: 30,
    def: 25,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'SUMMON', mult: 1 },
      { type: 'MAGIC', mult: 2 }, { type: 'TRAP', mult: 2 },
      { type: 'DEF', mult: 1 }, { type: 'MOVE', mult: 1 }
    ],
    trap: {
      name: 'Ảo Ảnh Đàn Quạ',
      cost: 1,
      type: 'DODGE',
      value: 999,
      desc: 'Tốn 1⚡ khi bị đánh: Hóa bầy quạ đen né hoàn toàn sát thương!'
    },
    magic: {
      name: 'Amaterasu Hắc Hỏa',
      costs: { MAGIC: 2, TRAP: 1 },
      cooldown: 2,
      shape: 'DIAMOND',
      range: 3,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 22,
      burn: 8,
      fxStyle: 'FIRE',
      desc: 'Cần 2✨ + 1⚡ (Hồi 2 lượt): Ngọn lửa đen bất diệt gây 22 sát thương tầm 3 ô & thiêu đốt -8 HP!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M18 68 L26 40 L54 40 L62 68 Z" fill="#090d16" stroke="#ef4444" stroke-width="2.2"/>
        <circle cx="36" cy="54" r="4" fill="#dc2626"/>
        <circle cx="46" cy="58" r="4" fill="#dc2626"/>
        <circle cx="40" cy="34" r="11" fill="#ffedd5"/>
        <path d="M26 24 L40 14 L54 24 L56 44 L50 34 L30 34 L24 44 Z" fill="#0f172a"/>
        <circle cx="36" cy="34" r="2.3" fill="#ef4444"/>
        <circle cx="44" cy="34" r="2.3" fill="#ef4444"/>
      </svg>
    `
  },

  kurama: {
    id: 'kurama',
    universe: 'naruto',
    name: 'Cửu Vĩ Hồ Kurama',
    tribe: 'Vĩ Thú',
    level: 4,
    hp: 45,
    atk: 45,
    def: 30,
    flying: false,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 2 },
      { type: 'ATK', mult: 3 }, { type: 'ATK', mult: 2 },
      { type: 'DEF', mult: 2 }, { type: 'MOVE', mult: 2 }
    ],
    passiveDesc: 'Vua của các Vĩ Thú mang nguồn Chakra vô tận!',
    magic: {
      name: 'Vĩ Thú Ngọc (Bijuu Dama)',
      costs: { MAGIC: 3, ATK: 1, DEF: 1 },
      cooldown: 2,
      mustNotMoved: true,
      shape: 'DIAMOND',
      range: 3,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 35,
      splash: 15,
      fxStyle: 'LIGHT_BEAM',
      desc: 'Cần 3✨ + 1⚔️ + 1🛡️ & Đứng yên tụ khí (Hồi 2 lượt): Bắn cầu hủy diệt tầm 3 ô gây 35 sát thương + 15 nổ lan!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <path d="M12 56 Q4 20 24 26 M68 56 Q76 20 56 26 M18 62 Q10 10 34 22 M62 62 Q70 10 46 22" fill="none" stroke="#f97316" stroke-width="5" stroke-linecap="round"/>
        <polygon points="24,28 18,8 34,22 40,18 46,22 62,8 56,28 52,52 28,52" fill="#ea580c" stroke="#fde047" stroke-width="2.2"/>
        <polygon points="31,34 38,37 32,40" fill="#ef4444"/>
        <polygon points="49,34 42,37 48,40" fill="#ef4444"/>
        <circle cx="40" cy="58" r="8" fill="#312e81" stroke="#c084fc" stroke-width="2"/>
      </svg>
    `
  },

  susanoo: {
    id: 'susanoo',
    universe: 'naruto',
    name: 'Susanoo Toàn Chân Thể',
    tribe: 'Huyết Kế',
    level: 4,
    hp: 45,
    atk: 45,
    def: 35,
    flying: true,
    speed: 1,
    faces: [
      { type: 'SUMMON', mult: 1 }, { type: 'MAGIC', mult: 2 },
      { type: 'ATK', mult: 2 }, { type: 'ATK', mult: 2 },
      { type: 'DEF', mult: 2 }, { type: 'TRAP', mult: 2 }
    ],
    passiveDesc: 'Đôi cánh Chakra Bay vượt địa hình & Giáp tối thượng (35 DEF)!',
    magic: {
      name: 'Mũi Tên Sấm Sét Indra',
      costs: { MAGIC: 3, ATK: 2 },
      cooldown: 2,
      shape: 'LINE',
      range: 4,
      targetType: 'ENEMY',
      type: 'DAMAGE',
      value: 38,
      fxStyle: 'LIGHTNING',
      desc: 'Cần 3✨ + 2⚔️ (Trục thẳng 4 ô, Hồi 2 lượt): Bắn tiễn lôi hủy diệt tầm xa 4 ô gây 38 sát thương xuyên giáp!'
    },
    svg: `
      <svg viewBox="0 0 80 80" class="unit-svg">
        <polygon points="40,42 4,10 14,54" fill="#581c87" stroke="#c084fc" stroke-width="2.2"/>
        <polygon points="40,42 76,10 66,54" fill="#581c87" stroke="#c084fc" stroke-width="2.2"/>
        <path d="M22 68 L28 38 L52 38 L58 68 Z" fill="#4c1d95" stroke="#e9d5ff" stroke-width="2.2"/>
        <polygon points="26,32 32,12 40,6 48,12 54,32 46,42 34,42" fill="#7e22ce" stroke="#f3e8ff" stroke-width="2"/>
        <circle cx="35" cy="28" r="2.8" fill="#fde047"/>
        <circle cx="45" cy="28" r="2.8" fill="#fde047"/>
        <line x1="12" y1="36" x2="68" y2="36" stroke="#38bdf8" stroke-width="3"/>
      </svg>
    `
  }
};

window.DDM_DATA = {
  UNIVERSES,
  CRESTS,
  getCrestSVG,
  formatSkillCostsText,
  formatSkillCostsHTML,
  TRIBE_GROUPS,
  GROUP_BEATS,
  getTribeAdvantageBonus,
  CUBE_NETS,
  CHARACTERS,
  MONSTER_DB
};
