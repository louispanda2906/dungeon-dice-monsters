/**
 * Dungeon Dice Monsters v6.0 - Bespoke Multi-Layer HD Lord Portraits (20 Lords)
 * Paired with the 5 portraits in art_detailed.js (yugi, naruto, mario, link, kirby)
 * = 25/25 Monster Lords with 100% hand-crafted detailed vector artwork (ZERO local <defs>!)
 */
(function () {
  window.DDM_SHARED_LORD_DEFS = window.DDM_SHARED_LORD_DEFS || [];
  window.DDM_CUSTOM_LORD_HD = window.DDM_CUSTOM_LORD_HD || {};

  window.DDM_SHARED_LORD_DEFS.push(
    `<radialGradient id="hdl_joey_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.68"/><stop offset="60%" stop-color="#7c2d12" stop-opacity="0.28"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hdl_joey_hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="65%" stop-color="#d97706"/><stop offset="100%" stop-color="#92400e"/></linearGradient>`,
    `<radialGradient id="hdl_mai_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#f472b6" stop-opacity="0.65"/><stop offset="60%" stop-color="#831843" stop-opacity="0.28"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hdl_mai_hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#eab308"/><stop offset="100%" stop-color="#a16207"/></linearGradient>`,
    `<radialGradient id="hdl_duke_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#f43f5e" stop-opacity="0.68"/><stop offset="60%" stop-color="#4c0519" stop-opacity="0.3"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hdl_kaiba_coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="70%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/></linearGradient>`,
    `<radialGradient id="hdl_kaiba_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#60a5fa" stop-opacity="0.72"/><stop offset="58%" stop-color="#1e3a8a" stop-opacity="0.32"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_marik_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#eab308" stop-opacity="0.7"/><stop offset="58%" stop-color="#581c87" stop-opacity="0.35"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_sas_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#a855f7" stop-opacity="0.68"/><stop offset="58%" stop-color="#1e1b4b" stop-opacity="0.35"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_kak_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.68"/><stop offset="58%" stop-color="#0f172a" stop-opacity="0.35"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_goku_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.72"/><stop offset="55%" stop-color="#f97316" stop-opacity="0.36"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_veg_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#60a5fa" stop-opacity="0.72"/><stop offset="58%" stop-color="#1e3a8a" stop-opacity="0.35"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_goh_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#c084fc" stop-opacity="0.7"/><stop offset="58%" stop-color="#4c1d95" stop-opacity="0.34"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_luf_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#ef4444" stop-opacity="0.7"/><stop offset="58%" stop-color="#7f1d1d" stop-opacity="0.3"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_zoro_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#22c55e" stop-opacity="0.68"/><stop offset="58%" stop-color="#14532d" stop-opacity="0.32"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_shanks_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#dc2626" stop-opacity="0.72"/><stop offset="58%" stop-color="#450a0a" stop-opacity="0.35"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_ash_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#facc15" stop-opacity="0.68"/><stop offset="58%" stop-color="#1d4ed8" stop-opacity="0.28"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_misty_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#06b6d4" stop-opacity="0.68"/><stop offset="58%" stop-color="#164e63" stop-opacity="0.3"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_brock_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.65"/><stop offset="58%" stop-color="#78350f" stop-opacity="0.3"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_faker_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#ff2a5f" stop-opacity="0.74"/><stop offset="58%" stop-color="#4c0519" stop-opacity="0.38"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_levi_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#facc15" stop-opacity="0.76"/><stop offset="56%" stop-color="#422006" stop-opacity="0.44"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_uzi_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.78"/><stop offset="56%" stop-color="#7c2d12" stop-opacity="0.44"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_yaiba_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.72"/><stop offset="55%" stop-color="#1d4ed8" stop-opacity="0.32"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_oni_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#a855f7" stop-opacity="0.74"/><stop offset="55%" stop-color="#312e81" stop-opacity="0.38"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_koj_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#f43f5e" stop-opacity="0.7"/><stop offset="55%" stop-color="#881337" stop-opacity="0.32"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_conan_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#3b82f6" stop-opacity="0.72"/><stop offset="55%" stop-color="#1e3a8a" stop-opacity="0.34"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_kid_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.7"/><stop offset="55%" stop-color="#2563eb" stop-opacity="0.32"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hdl_akai_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#f43f5e" stop-opacity="0.72"/><stop offset="55%" stop-color="#0f172a" stop-opacity="0.45"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hdl_skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffedd5"/><stop offset="72%" stop-color="#fed7aa"/><stop offset="100%" stop-color="#fdba74"/></linearGradient>`,
    `<linearGradient id="hdl_skin_tan" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="65%" stop-color="#d97706" stop-opacity="0.85"/><stop offset="100%" stop-color="#92400e"/></linearGradient>`,
    `<linearGradient id="hdl_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>`
  );

  const LORDS = {
    // 1. JOEY WHEELER — Green school jacket, white tee, blonde spiky swept hair, red-eyes flame spark
    joey: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_joey_bg)"/>
      <path d="M16 112 L28 74 L48 80 L60 92 L72 80 L92 74 L104 112 Z" fill="#166534" stroke="#f59e0b" stroke-width="2"/>
      <path d="M44 79 L60 112 L76 79 Z" fill="#f8fafc"/>
      <path d="M28 74 L42 64 L48 80 Z M92 74 L78 64 L72 80 Z" fill="#14532d" stroke="#fde047" stroke-width="1.3"/>
      <path d="M51 74 L51 86 L69 86 L69 74 Z" fill="#fdba74"/>
      <polygon points="24,52 14,34 32,30 28,14 48,22 62,10 74,24 94,16 86,34 106,42 90,54" fill="url(#hdl_joey_hair)" stroke="#92400e" stroke-width="2" stroke-linejoin="round"/>
      <path d="M39 44 Q39 73 60 80 Q81 73 81 44 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.4"/>
      <polygon points="36,36 56,50 48,38 66,48 64,34 84,46 80,28 52,24" fill="url(#hdl_joey_hair)" stroke="#92400e" stroke-width="1.2"/>
      <path d="M43 52 L54 55 M77 52 L66 55" stroke="#92400e" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="49" cy="58" rx="4.2" ry="3.2" fill="#fff"/><ellipse cx="71" cy="58" rx="4.2" ry="3.2" fill="#fff"/>
      <circle cx="49.5" cy="58" r="2.4" fill="#78350f"/><circle cx="70.5" cy="58" r="2.4" fill="#78350f"/>
      <circle cx="48.5" cy="57" r="1" fill="#fff"/><circle cx="69.5" cy="57" r="1" fill="#fff"/>
      <path d="M51 70 Q60 77 70 69 Z" fill="#fff" stroke="#9a3412" stroke-width="1.3"/>
      <circle cx="96" cy="86" r="8" fill="#ef4444" opacity="0.35"/><circle cx="96" cy="86" r="4.5" fill="#fde047" stroke="#ef4444" stroke-width="1.6"/>
    </svg>`,

    // 2. MAI VALENTINE — Voluminous blonde hair, purple jacket, golden earrings, Harpie feather
    mai: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_mai_bg)"/>
      <path d="M18 48 Q12 92 26 112 L94 112 Q108 92 102 48 Q98 16 60 12 Q22 16 18 48 Z" fill="url(#hdl_mai_hair)" stroke="#a16207" stroke-width="2"/>
      <path d="M24 112 L34 78 L60 90 L86 78 L96 112 Z" fill="#7e22ce" stroke="#f472b6" stroke-width="2"/>
      <path d="M46 78 L60 100 L74 78 Z" fill="#f9a8d4"/>
      <circle cx="36" cy="68" r="3.6" fill="#fde047" stroke="#a16207" stroke-width="1.2"/>
      <circle cx="84" cy="68" r="3.6" fill="#fde047" stroke="#a16207" stroke-width="1.2"/>
      <path d="M40 44 Q40 72 60 79 Q80 72 80 44 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.3"/>
      <path d="M36 44 Q50 20 84 44 Q68 30 50 40 Z" fill="url(#hdl_mai_hair)" stroke="#a16207" stroke-width="1.2"/>
      <polygon points="42,52 54,54 52,58 43,57" fill="#fff"/><polygon points="78,52 66,54 68,58 77,57" fill="#fff"/>
      <ellipse cx="48.5" cy="55.5" rx="2.8" ry="2.5" fill="#9333ea"/><ellipse cx="71.5" cy="55.5" rx="2.8" ry="2.5" fill="#9333ea"/>
      <circle cx="47.5" cy="54.6" r="1" fill="#fff"/><circle cx="70.5" cy="54.6" r="1" fill="#fff"/>
      <path d="M54 68 Q60 72 66 68" fill="none" stroke="#be123c" stroke-width="2" stroke-linecap="round"/>
      <path d="M90 22 Q104 34 88 52 Q92 38 82 28 Z" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.4"/>
    </svg>`,

    // 3. DUKE DEVLIN — Dark crimson hair, cool aviator glasses, Dungeon Dice earring & floating die
    duke: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_duke_bg)"/>
      <path d="M18 112 L28 74 L60 88 L92 74 L102 112 Z" fill="#0f172a" stroke="#f43f5e" stroke-width="2"/>
      <path d="M44 76 L60 98 L76 76 L64 72 L60 82 L56 72 Z" fill="#be123c"/>
      <path d="M26 52 Q24 14 60 12 Q96 14 94 52 L88 68 L80 44 L40 44 L32 68 Z" fill="#1f2937" stroke="#f43f5e" stroke-width="1.8"/>
      <path d="M40 44 Q40 72 60 80 Q80 72 80 44 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.3"/>
      <rect x="40" y="50" width="17" height="10" rx="3" fill="#0f172a" stroke="#fb7185" stroke-width="1.6"/>
      <rect x="63" y="50" width="17" height="10" rx="3" fill="#0f172a" stroke="#fb7185" stroke-width="1.6"/>
      <line x1="57" y1="54" x2="63" y2="54" stroke="#fb7185" stroke-width="1.8"/>
      <line x1="43" y1="53" x2="50" y2="58" stroke="#fda4af" stroke-width="1.2" opacity="0.6"/>
      <line x1="66" y1="53" x2="73" y2="58" stroke="#fda4af" stroke-width="1.2" opacity="0.6"/>
      <path d="M53 69 Q61 74 68 68" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
      <polygon points="88,20 104,16 108,32 92,36" fill="#be123c" stroke="#fde047" stroke-width="1.6"/>
      <circle cx="95" cy="23" r="1.6" fill="#fff"/><circle cx="101" cy="29" r="1.6" fill="#fff"/>
    </svg>`,

    // 4. SETO KAIBA — White KaibaCorp coat with blue shoulder pads, sleek brown hair, piercing blue eyes
    kaiba: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_kaiba_bg)"/>
      <path d="M14 112 L24 70 L46 78 L60 92 L74 78 L96 70 L106 112 Z" fill="url(#hdl_kaiba_coat)" stroke="#38bdf8" stroke-width="2.2"/>
      <path d="M24 70 L40 58 L48 78 L34 86 Z M96 70 L80 58 L72 78 L86 86 Z" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.6"/>
      <path d="M46 76 L60 112 L74 76 Z" fill="#0f172a"/>
      <path d="M50 72 L50 86 L70 86 L70 72 Z" fill="#fdba74"/>
      <path d="M28 50 Q26 14 60 12 Q94 14 92 50 L86 64 L78 46 L42 46 L34 64 Z" fill="#5b3419" stroke="#1e293b" stroke-width="1.8"/>
      <path d="M40 44 Q40 72 60 79 Q80 72 80 44 Z" fill="url(#hdl_skin)" stroke="#92400e" stroke-width="1.3"/>
      <path d="M36 32 L54 48 L48 28 L66 46 L72 28 L84 44 L80 22 L46 20 Z" fill="#78350f"/>
      <path d="M42 51 L55 54 M78 51 L65 54" stroke="#1e293b" stroke-width="2.3" stroke-linecap="round"/>
      <polygon points="43,54 55,56 53,60 44,59" fill="#fff"/><polygon points="77,54 65,56 67,60 76,59" fill="#fff"/>
      <circle cx="49.5" cy="57" r="2.7" fill="#0284c7"/><circle cx="70.5" cy="57" r="2.7" fill="#0284c7"/>
      <circle cx="48.5" cy="56" r="1" fill="#fff"/><circle cx="69.5" cy="56" r="1" fill="#fff"/>
      <path d="M53 70 Q62 72 69 68" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
      <polygon points="94,18 100,28 110,28 102,35 105,45 94,39 84,45 87,35 79,28 89,28" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.4" opacity="0.75"/>
    </svg>`,

    // 5. YAMI MARIK — Tanned skin, wild blonde spikes, glowing Millennium Rod & evil smirk
    marik: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_marik_bg)"/>
      <path d="M16 112 L26 76 L94 76 L104 112 Z" fill="#3b0764" stroke="#facc15" stroke-width="2"/>
      <path d="M36 78 L60 100 L84 78 L60 70 Z" fill="#facc15" opacity="0.88"/>
      <polygon points="60,4 46,24 22,8 34,36 10,32 28,50 18,64 42,60 78,60 102,64 92,50 110,32 86,36 98,8 74,24" fill="url(#hdl_gold)" stroke="#92400e" stroke-width="2" stroke-linejoin="round"/>
      <path d="M40 44 Q40 72 60 80 Q80 72 80 44 Z" fill="url(#hdl_skin_tan)" stroke="#78350f" stroke-width="1.4"/>
      <polygon points="60,36 56,43 60,47 64,43" fill="#fef08a" stroke="#78350f" stroke-width="1"/>
      <path d="M42 50 L55 56 M78 50 L65 56" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="43,54 55,58 53,62 44,60" fill="#fef08a"/><polygon points="77,54 65,58 67,62 76,60" fill="#fef08a"/>
      <circle cx="49" cy="58" r="2" fill="#7e22ce"/><circle cx="71" cy="58" r="2" fill="#7e22ce"/>
      <path d="M48 69 Q60 78 72 69 Q60 73 48 69 Z" fill="#fff" stroke="#451a03" stroke-width="1.3"/>
      <line x1="98" y1="108" x2="98" y2="28" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="98" cy="24" r="8" fill="none" stroke="#fde047" stroke-width="3"/>
      <path d="M90 24 L106 24" stroke="#facc15" stroke-width="2.5"/>
    </svg>`,

    // 6. UCHIHA SASUKE — Dark cloak, swept black hair, Sharingan + Rinnegan eyes, Chidori glow
    sasuke: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_sas_bg)"/>
      <path d="M16 112 L26 70 L60 84 L94 70 L104 112 Z" fill="#1e293b" stroke="#a855f7" stroke-width="2"/>
      <path d="M36 74 L60 112 L84 74 Z" fill="#312e81"/>
      <polygon points="22,52 14,32 30,28 32,10 52,20 66,8 82,22 100,14 94,38 106,52 88,58 32,58" fill="#0f172a" stroke="#6d28d9" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M40 44 Q40 73 60 80 Q80 73 80 44 Z" fill="url(#hdl_skin)" stroke="#475569" stroke-width="1.3"/>
      <polygon points="40,26 56,52 60,36 72,54 80,26 60,22" fill="#0f172a"/>
      <ellipse cx="49" cy="57" rx="4.2" ry="3.2" fill="#ef4444"/><circle cx="49" cy="57" r="1.4" fill="#0f172a"/>
      <circle cx="71" cy="57" r="4.2" fill="#c084fc" stroke="#581c87" stroke-width="1"/>
      <circle cx="71" cy="57" r="2.4" fill="none" stroke="#581c87" stroke-width="0.9"/><circle cx="71" cy="57" r="1" fill="#0f172a"/>
      <path d="M54 70 Q60 69 66 71" fill="none" stroke="#64748b" stroke-width="1.6" stroke-linecap="round"/>
      <polyline points="88,82 96,76 92,88 104,80" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,

    // 7. HATAKE KAKASHI — Silver gravity-defying hair, tilted headband over Sharingan, navy mask
    kakashi: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_kak_bg)"/>
      <path d="M16 112 L28 74 L92 74 L104 112 Z" fill="#15803d" stroke="#1e293b" stroke-width="2"/>
      <path d="M40 74 L60 88 L80 74 Z" fill="#0f172a"/>
      <polygon points="24,48 16,28 36,24 44,6 62,18 82,8 92,26 106,30 92,50" fill="#e2e8f0" stroke="#64748b" stroke-width="2" stroke-linejoin="round"/>
      <path d="M40 46 Q40 74 60 80 Q80 74 80 46 Z" fill="url(#hdl_skin)" stroke="#475569" stroke-width="1.2"/>
      <path d="M36 58 L84 58 L80 79 Q60 86 40 79 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>
      <rect x="34" y="34" width="52" height="16" rx="3" transform="rotate(-8 60 42)" fill="#0f172a" stroke="#64748b" stroke-width="1.2"/>
      <rect x="46" y="38" width="28" height="8" rx="2" transform="rotate(-8 60 42)" fill="#cbd5e1" stroke="#475569" stroke-width="1"/>
      <ellipse cx="49" cy="53" rx="4" ry="2.5" fill="#fff"/><circle cx="49" cy="53" r="1.8" fill="#0f172a"/>
      <circle cx="71" cy="53" r="3.8" fill="#ef4444" stroke="#7f1d1d" stroke-width="1"/><circle cx="71" cy="53" r="1.4" fill="#0f172a"/>
      <line x1="71" y1="45" x2="71" y2="62" stroke="#991b1b" stroke-width="1.2" opacity="0.7"/>
      <polyline points="20,86 28,78 24,90 34,84" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    // 8. SON GOKU — Orange gi, spiky Super Saiyan Blue aura hair, confident grin
    goku: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_goku_bg)"/>
      <path d="M16 112 L28 74 L48 82 L60 94 L72 82 L92 74 L104 112 Z" fill="#ea580c" stroke="#1d4ed8" stroke-width="2.2"/>
      <path d="M44 78 L60 100 L76 78 L60 72 Z" fill="#1d4ed8"/>
      <polygon points="60,4 44,24 14,14 26,38 6,46 28,58 14,68 40,64 80,64 106,68 92,58 114,46 94,38 106,14 76,24" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M39 44 Q39 73 60 80 Q81 73 81 44 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.4"/>
      <polygon points="36,30 46,52 54,38 60,54 66,38 74,52 84,30" fill="#0f172a"/>
      <path d="M43 52 L54 54 M77 52 L66 54" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="49" cy="57" rx="4.2" ry="3.2" fill="#fff"/><ellipse cx="71" cy="57" rx="4.2" ry="3.2" fill="#fff"/>
      <circle cx="49.5" cy="57" r="2.2" fill="#0f172a"/><circle cx="70.5" cy="57" r="2.2" fill="#0f172a"/>
      <circle cx="48.5" cy="56" r="1" fill="#fff"/><circle cx="69.5" cy="56" r="1" fill="#fff"/>
      <path d="M51 69 Q60 76 69 69 Z" fill="#fff" stroke="#9a3412" stroke-width="1.2"/>
      <circle cx="96" cy="86" r="11" fill="#38bdf8" opacity="0.45"/><circle cx="96" cy="86" r="6" fill="#e0f2fe" stroke="#00e5ff" stroke-width="1.6"/>
    </svg>`,

    // 9. VEGETA — Saiyan battle armor, widow's peak flame hair, proud smirk
    vegeta: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_veg_bg)"/>
      <path d="M16 112 L26 72 L94 72 L104 112 Z" fill="#1d4ed8" stroke="#f8fafc" stroke-width="2"/>
      <path d="M26 72 L46 72 L48 106 L30 106 Z M94 72 L74 72 L72 106 L90 106 Z" fill="#f8fafc" stroke="#ca8a04" stroke-width="1.6"/>
      <rect x="44" y="74" width="32" height="22" rx="4" fill="#fde047" stroke="#b45309" stroke-width="1.6"/>
      <polygon points="28,50 20,24 38,16 48,4 60,12 72,4 82,16 100,24 92,50" fill="#0f172a" stroke="#60a5fa" stroke-width="2" stroke-linejoin="round"/>
      <path d="M39 44 Q39 73 60 80 Q81 73 81 44 L72 34 L60 48 L48 34 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.4"/>
      <path d="M41 51 L55 56 M79 51 L65 56" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
      <polygon points="43,55 55,58 53,61 44,59" fill="#fff"/><polygon points="77,55 65,58 67,61 76,59" fill="#fff"/>
      <circle cx="49" cy="58" r="2.2" fill="#0f172a"/><circle cx="71" cy="58" r="2.2" fill="#0f172a"/>
      <path d="M53 70 Q62 72 69 67" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,

    // 10. SON GOHAN — Purple Piccolo gi, SSJ2 golden hair spikes with lightning aura
    gohan: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_goh_bg)"/>
      <polyline points="16,32 26,44 18,54 30,62" fill="none" stroke="#38bdf8" stroke-width="2"/>
      <polyline points="104,32 94,44 102,54 90,62" fill="none" stroke="#38bdf8" stroke-width="2"/>
      <path d="M18 112 L28 74 L60 88 L92 74 L102 112 Z" fill="#581c87" stroke="#facc15" stroke-width="2"/>
      <path d="M44 76 L60 98 L76 76 Z" fill="#ef4444"/>
      <polygon points="60,4 44,24 22,12 32,36 14,44 34,54 86,54 106,44 88,36 98,12 76,24" fill="url(#hdl_gold)" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>
      <path d="M40 44 Q40 73 60 80 Q80 73 80 44 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.4"/>
      <polygon points="56,30 60,54 65,30" fill="#fde047" stroke="#b45309" stroke-width="1"/>
      <path d="M43 52 L54 55 M77 52 L66 55" stroke="#b45309" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="49" cy="57" rx="4" ry="3" fill="#fff"/><ellipse cx="71" cy="57" rx="4" ry="3" fill="#fff"/>
      <circle cx="49.5" cy="57" r="2.2" fill="#0d9488"/><circle cx="70.5" cy="57" r="2.2" fill="#0d9488"/>
      <path d="M53 70 Q60 72 67 69" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,

    // 11. MONKEY D. LUFFY — Iconic Straw Hat with red band, scar under eye, wide joyful grin
    luffy: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_luf_bg)"/>
      <path d="M18 112 L28 74 L48 82 L60 112 L72 82 L92 74 L102 112 Z" fill="#dc2626" stroke="#facc15" stroke-width="2"/>
      <path d="M48 82 L60 112 L72 82 Z" fill="#fed7aa"/>
      <path d="M38 46 Q38 74 60 80 Q82 74 82 46 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.4"/>
      <path d="M34 40 L40 58 L46 44 L54 54 L60 40 L66 54 L74 44 L80 58 L86 40 Z" fill="#0f172a"/>
      <ellipse cx="60" cy="36" rx="48" ry="12" fill="#fde047" stroke="#b45309" stroke-width="2"/>
      <path d="M28 36 Q30 10 60 10 Q90 10 92 36 Z" fill="#facc15" stroke="#b45309" stroke-width="2"/>
      <path d="M29 31 Q60 25 91 31 L91 37 Q60 31 29 37 Z" fill="#dc2626"/>
      <circle cx="49" cy="56" r="4.2" fill="#0f172a"/><circle cx="71" cy="56" r="4.2" fill="#0f172a"/>
      <circle cx="47.8" cy="54.6" r="1.4" fill="#fff"/><circle cx="69.8" cy="54.6" r="1.4" fill="#fff"/>
      <path d="M44 63 Q48 65 53 63" fill="none" stroke="#991b1b" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M46 68 Q60 81 74 68 Z" fill="#fff" stroke="#92400e" stroke-width="1.5"/>
    </svg>`,

    // 12. RORONOA ZORO — Green hair, black bandana option, closed left scar eye, 3-katana hilts behind
    zoro: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_zoro_bg)"/>
      <line x1="18" y1="22" x2="96" y2="96" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
      <line x1="102" y1="22" x2="24" y2="96" stroke="#a855f7" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M16 112 L28 74 L60 88 L92 74 L104 112 Z" fill="#15803d" stroke="#ef4444" stroke-width="2"/>
      <path d="M46 78 L60 96 L74 78 Z" fill="#fed7aa"/>
      <polygon points="26,48 20,26 38,24 46,10 62,18 78,10 86,24 100,28 92,48" fill="#22c55e" stroke="#14532d" stroke-width="2" stroke-linejoin="round"/>
      <path d="M40 44 Q40 73 60 80 Q80 73 80 44 Z" fill="url(#hdl_skin)" stroke="#92400e" stroke-width="1.3"/>
      <circle cx="34" cy="64" r="2.2" fill="#facc15"/><circle cx="34" cy="70" r="2.2" fill="#facc15"/>
      <line x1="45" y1="56" x2="54" y2="56" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="49" y1="45" x2="49" y2="66" stroke="#991b1b" stroke-width="1.4"/>
      <ellipse cx="71" cy="56" rx="4" ry="2.8" fill="#fff"/><circle cx="71" cy="56" r="1.8" fill="#0f172a"/>
      <path d="M53 70 Q62 72 68 68" fill="none" stroke="#92400e" stroke-width="1.7" stroke-linecap="round"/>
    </svg>`,

    // 13. SHANKS — Crimson hair, triple scar over left eye, dark captain cloak & Haki lightning
    shanks: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_shanks_bg)"/>
      <path d="M12 112 L24 68 L60 82 L96 68 L108 112 Z" fill="#0f172a" stroke="#dc2626" stroke-width="2.2"/>
      <path d="M40 74 L60 112 L80 74 Z" fill="#f8fafc"/>
      <path d="M26 52 Q24 14 60 12 Q96 14 94 52 L88 68 L80 46 L40 46 L32 68 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2"/>
      <path d="M40 44 Q40 74 60 80 Q80 74 80 44 Z" fill="url(#hdl_skin)" stroke="#92400e" stroke-width="1.3"/>
      <path d="M44 46 L47 64 M49 45 L51 64 M54 46 L55 64" stroke="#991b1b" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="49" cy="56" rx="4" ry="2.8" fill="#fff"/><circle cx="49" cy="56" r="1.8" fill="#0f172a"/>
      <ellipse cx="71" cy="56" rx="4" ry="2.8" fill="#fff"/><circle cx="71" cy="56" r="1.8" fill="#0f172a"/>
      <path d="M53 71 Q60 74 68 70" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
      <polyline points="18,22 26,34 20,42" fill="none" stroke="#ff2a5f" stroke-width="2.2"/>
      <polyline points="102,22 94,34 100,42" fill="none" stroke="#ff2a5f" stroke-width="2.2"/>
    </svg>`,

    // 14. ASH KETCHUM — Red/white League cap, blue vest, Z-marks on cheeks, Pokéball badge
    ash: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_ash_bg)"/>
      <path d="M18 112 L28 74 L92 74 L102 112 Z" fill="#1d4ed8" stroke="#facc15" stroke-width="2"/>
      <path d="M44 74 L60 112 L76 74 Z" fill="#0f172a"/>
      <path d="M38 46 Q38 74 60 80 Q82 74 82 46 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.3"/>
      <path d="M24 44 Q26 12 60 12 Q94 12 96 44 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
      <path d="M38 14 L82 14 L84 42 L36 42 Z" fill="#f8fafc"/>
      <path d="M54 22 Q60 18 66 22 L62 34 L54 34" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 44 Q60 36 100 44 L94 49 Q60 42 26 49 Z" fill="#991b1b"/>
      <path d="M34 44 L38 62 L44 50 Z M86 44 L82 62 L76 50 Z" fill="#0f172a"/>
      <ellipse cx="49" cy="56" rx="4" ry="5" fill="#0f172a"/><ellipse cx="71" cy="56" rx="4" ry="5" fill="#0f172a"/>
      <circle cx="48" cy="54" r="1.4" fill="#fff"/><circle cx="70" cy="54" r="1.4" fill="#fff"/>
      <polyline points="41,62 46,64 41,66" fill="none" stroke="#92400e" stroke-width="1.3"/>
      <polyline points="79,62 74,64 79,66" fill="none" stroke="#92400e" stroke-width="1.3"/>
      <path d="M53 70 Q60 76 67 70 Z" fill="#fff" stroke="#9a3412" stroke-width="1.2"/>
    </svg>`,

    // 15. MISTY — Orange side ponytail, yellow crop jacket, bright teal eyes, water bubbles
    misty: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_misty_bg)"/>
      <circle cx="92" cy="30" r="14" fill="#f97316" stroke="#c2410c" stroke-width="1.8"/>
      <path d="M18 112 L28 74 L92 74 L102 112 Z" fill="#facc15" stroke="#ef4444" stroke-width="2.2"/>
      <path d="M40 74 L40 112 M80 74 L80 112" stroke="#ef4444" stroke-width="4"/>
      <path d="M30 46 Q30 14 60 14 Q90 14 90 46 Z" fill="#f97316" stroke="#c2410c" stroke-width="1.8"/>
      <path d="M40 44 Q40 73 60 79 Q80 73 80 44 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.3"/>
      <ellipse cx="49" cy="56" rx="4" ry="4.8" fill="#0d9488"/><ellipse cx="71" cy="56" rx="4" ry="4.8" fill="#0d9488"/>
      <circle cx="48" cy="54" r="1.4" fill="#fff"/><circle cx="70" cy="54" r="1.4" fill="#fff"/>
      <path d="M53 69 Q60 74 67 69" fill="none" stroke="#c2410c" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="22" cy="28" r="5" fill="#7dd3fc" opacity="0.7"/><circle cx="28" cy="40" r="3" fill="#e0f2fe" opacity="0.8"/>
    </svg>`,

    // 16. BROCK — Spiky brown hair, green vest, warm tanned skin, classic calm eyes
    brock: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_brock_bg)"/>
      <path d="M16 112 L28 74 L92 74 L104 112 Z" fill="#15803d" stroke="#f97316" stroke-width="2.2"/>
      <path d="M42 74 L60 100 L78 74 Z" fill="#ea580c"/>
      <polygon points="24,48 16,20 38,24 58,8 78,24 104,20 96,48" fill="#451a03" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
      <path d="M39 44 Q39 73 60 80 Q81 73 81 44 Z" fill="url(#hdl_skin_tan)" stroke="#78350f" stroke-width="1.4"/>
      <line x1="42" y1="56" x2="54" y2="56" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
      <line x1="66" y1="56" x2="78" y2="56" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
      <path d="M52 69 Q60 74 68 69" fill="none" stroke="#451a03" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

    // 17. FAKER (T1) — Black/red T1 esports jersey, round gold glasses, 5-star crown aura
    faker: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_faker_bg)"/>
      <polygon points="60,8 63,16 72,16 65,21 67,29 60,24 53,29 55,21 48,16 57,16" fill="#fde047" opacity="0.88"/>
      <path d="M16 112 L28 72 L60 88 L92 72 L104 112 Z" fill="#0f172a" stroke="#ff2a5f" stroke-width="2.4"/>
      <path d="M46 78 L60 106 L74 78 Z" fill="#ff2a5f"/>
      <text x="60" y="96" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">T1</text>
      <path d="M32 50 Q30 18 60 16 Q90 18 88 50 L82 40 Q60 32 38 40 Z" fill="#090d16" stroke="#334155" stroke-width="1.5"/>
      <path d="M40 44 Q40 73 60 80 Q80 73 80 44 Z" fill="url(#hdl_skin)" stroke="#9a3412" stroke-width="1.3"/>
      <circle cx="49" cy="56" r="8" fill="none" stroke="#facc15" stroke-width="2"/>
      <circle cx="71" cy="56" r="8" fill="none" stroke="#facc15" stroke-width="2"/>
      <line x1="57" y1="56" x2="63" y2="56" stroke="#facc15" stroke-width="2"/>
      <circle cx="49" cy="56" r="2.6" fill="#0f172a"/><circle cx="71" cy="56" r="2.6" fill="#0f172a"/>
      <path d="M53 71 Q60 73 67 70" fill="none" stroke="#9a3412" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,

    // 18. KUROGANE YAIBA — Spiky samurai hair, white headband, navy kimono, Thunder God Sword
    yaiba: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_yaiba_bg)"/>
      <line x1="94" y1="16" x2="54" y2="90" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
      <circle cx="88" cy="28" r="7" fill="#38bdf8" stroke="#fef08a" stroke-width="2"/>
      <path d="M16 112 L28 74 L92 74 L104 112 Z" fill="#1e3a8a" stroke="#facc15" stroke-width="2.2"/>
      <path d="M40 74 L60 100 L80 74 Z" fill="#f8fafc"/>
      <polygon points="20,54 12,30 32,26 26,8 48,22 60,4 72,22 94,8 88,26 108,30 100,54" fill="#0f172a" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/>
      <path d="M40 44 Q40 74 60 80 Q80 74 80 44 Z" fill="url(#hdl_skin)" stroke="#92400e" stroke-width="1.4"/>
      <rect x="34" y="36" width="52" height="9" rx="2" fill="#f8fafc" stroke="#1e293b" stroke-width="1.2"/>
      <path d="M42 51 L54 54 M78 51 L66 54" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="49" cy="57" rx="4.2" ry="3.8" fill="#0f172a"/><ellipse cx="71" cy="57" rx="4.2" ry="3.8" fill="#0f172a"/>
      <circle cx="48" cy="55.5" r="1.4" fill="#fff"/><circle cx="70" cy="55.5" r="1.4" fill="#fff"/>
      <path d="M51 69 Q60 77 69 69 Z" fill="#fff" stroke="#92400e" stroke-width="1.4"/>
    </svg>`,

    // 19. ONIMARU TAKESHI — Demon horns, violet samurai armor, glowing red eyes, wind-god aura
    onimaru: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_oni_bg)"/>
      <path d="M12 112 L24 72 L96 72 L108 112 Z" fill="#312e81" stroke="#34d399" stroke-width="2.4"/>
      <path d="M24 72 L44 64 L48 84 Z M96 72 L76 64 L72 84 Z" fill="#4c1d95" stroke="#a855f7" stroke-width="1.8"/>
      <polygon points="34,36 18,6 44,24" fill="#fde047" stroke="#b45309" stroke-width="1.6"/>
      <polygon points="86,36 102,6 76,24" fill="#fde047" stroke="#b45309" stroke-width="1.6"/>
      <polygon points="22,52 18,26 42,24 60,12 78,24 102,26 98,52" fill="#0f172a" stroke="#a855f7" stroke-width="2"/>
      <path d="M40 44 Q40 73 60 80 Q80 73 80 44 Z" fill="#e2e8f0" stroke="#475569" stroke-width="1.4"/>
      <path d="M41 50 L55 56 M79 50 L65 56" stroke="#1e1b4b" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="43,55 55,58 53,61 44,60" fill="#ef4444"/><polygon points="77,55 65,58 67,61 76,60" fill="#ef4444"/>
      <circle cx="49" cy="58" r="1.4" fill="#fef08a"/><circle cx="71" cy="58" r="1.4" fill="#fef08a"/>
      <path d="M51 70 Q60 66 69 70" fill="none" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>
      <circle cx="96" cy="30" r="8" fill="#34d399" opacity="0.35"/><circle cx="96" cy="30" r="4" fill="#6ee7b7"/>
    </svg>`,

    // 20. SASAKI KOJIRO — Handsome swordsman ponytail, crimson haori, long Monohoshizao blade
    kojiro: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_koj_bg)"/>
      <line x1="16" y1="98" x2="106" y2="12" stroke="#e2e8f0" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M16 112 L28 74 L92 74 L104 112 Z" fill="#9f1239" stroke="#fde047" stroke-width="2.2"/>
      <path d="M44 74 L60 100 L76 74 Z" fill="#f8fafc"/>
      <path d="M24 56 Q22 14 60 12 Q98 14 96 56 L90 76 L80 46 L40 46 L30 76 Z" fill="#1e293b" stroke="#f43f5e" stroke-width="1.8"/>
      <path d="M40 44 Q40 73 60 80 Q80 73 80 44 Z" fill="url(#hdl_skin)" stroke="#92400e" stroke-width="1.3"/>
      <path d="M42 52 L54 54 M78 52 L66 54" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="49" cy="57" rx="4" ry="2.8" fill="#fff"/><circle cx="49.5" cy="57" r="2" fill="#0f172a"/>
      <ellipse cx="71" cy="57" rx="4" ry="2.8" fill="#fff"/><circle cx="70.5" cy="57" r="2" fill="#0f172a"/>
      <path d="M53 70 Q62 73 69 68" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,

    // 21. EDOGAWA CONAN — Blue blazer, red voice-changing bowtie, round glowing detective glasses
    conan: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_conan_bg)"/>
      <path d="M18 112 L28 74 L92 74 L102 112 Z" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/>
      <path d="M48 74 L60 100 L72 74 Z" fill="#f8fafc"/>
      <polygon points="48,80 60,86 48,92" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>
      <polygon points="72,80 60,86 72,92" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>
      <circle cx="60" cy="86" r="3" fill="#dc2626"/>
      <path d="M26 52 Q24 14 60 14 Q96 14 94 52 L88 60 L80 42 L40 42 L32 60 Z" fill="#1e293b" stroke="#3b82f6" stroke-width="1.6"/>
      <polygon points="84,18 96,8 88,26" fill="#1e293b"/>
      <path d="M40 44 Q40 73 60 80 Q80 73 80 44 Z" fill="url(#hdl_skin)" stroke="#b45309" stroke-width="1.3"/>
      <circle cx="49" cy="56" r="8.5" fill="rgba(224,242,254,0.35)" stroke="#0f172a" stroke-width="2.2"/>
      <circle cx="71" cy="56" r="8.5" fill="rgba(224,242,254,0.35)" stroke="#0f172a" stroke-width="2.2"/>
      <line x1="57.5" y1="56" x2="62.5" y2="56" stroke="#0f172a" stroke-width="2.2"/>
      <circle cx="49" cy="56" r="2.8" fill="#1e3a8a"/><circle cx="71" cy="56" r="2.8" fill="#1e3a8a"/>
      <line x1="43" y1="51" x2="48" y2="55" stroke="#fff" stroke-width="1.8" opacity="0.8"/>
      <path d="M53 70 Q61 73 68 68" fill="none" stroke="#92400e" stroke-width="1.7" stroke-linecap="round"/>
    </svg>`,

    // 22. KAITO KID (1412) — Crisp white top hat with blue band, monocle with clover charm, white cape
    kaito_kid: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_kid_bg)"/>
      <path d="M12 112 L24 72 L96 72 L108 112 Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="2.2"/>
      <path d="M46 74 L60 100 L74 74 Z" fill="#1d4ed8"/>
      <polygon points="56,78 64,78 60,96" fill="#ef4444"/>
      <path d="M40 44 Q40 73 60 80 Q80 73 80 44 Z" fill="url(#hdl_skin)" stroke="#64748b" stroke-width="1.2"/>
      <ellipse cx="60" cy="38" rx="44" ry="9" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>
      <rect x="34" y="8" width="52" height="30" rx="4" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>
      <rect x="34" y="29" width="52" height="7" fill="#2563eb"/>
      <circle cx="71" cy="56" r="8" fill="rgba(224,242,254,0.45)" stroke="#94a3b8" stroke-width="2"/>
      <line x1="79" y1="56" x2="84" y2="78" stroke="#cbd5e1" stroke-width="1.5"/>
      <ellipse cx="49" cy="56" rx="4" ry="3.2" fill="#1e3a8a"/><circle cx="48" cy="55" r="1.2" fill="#fff"/>
      <ellipse cx="71" cy="56" rx="4" ry="3.2" fill="#1e3a8a"/><circle cx="70" cy="55" r="1.2" fill="#fff"/>
      <path d="M52 70 Q62 75 71 67" fill="none" stroke="#92400e" stroke-width="1.8" stroke-linecap="round"/>
      <polygon points="94,16 106,12 110,28 98,32" fill="#f8fafc" stroke="#2563eb" stroke-width="1.5"/>
    </svg>`,

    // 23. AKAI SHUICHI — Black knit beanie, sharp dark-green eyes, dark jacket, crimson sniper reticle
    akai: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_akai_bg)"/>
      <circle cx="94" cy="24" r="12" fill="none" stroke="#ef4444" stroke-width="1.6" opacity="0.8"/>
      <line x1="94" y1="10" x2="94" y2="38" stroke="#ef4444" stroke-width="1.2"/>
      <line x1="80" y1="24" x2="108" y2="24" stroke="#ef4444" stroke-width="1.2"/>
      <path d="M16 112 L28 72 L92 72 L104 112 Z" fill="#0f172a" stroke="#ef4444" stroke-width="2.2"/>
      <path d="M44 74 L60 100 L76 74 Z" fill="#334155"/>
      <path d="M26 42 Q26 10 60 10 Q94 10 94 42 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
      <path d="M24 38 L96 38 L92 48 L28 48 Z" fill="#0f172a" stroke="#475569" stroke-width="1.4"/>
      <path d="M40 46 Q40 74 60 80 Q80 74 80 46 Z" fill="url(#hdl_skin)" stroke="#475569" stroke-width="1.3"/>
      <path d="M42 52 L54 54 M78 52 L66 54" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="43,55 54,56 52,60 44,59" fill="#fff"/><polygon points="77,55 66,56 68,60 76,59" fill="#fff"/>
      <circle cx="49" cy="57.5" r="2.2" fill="#065f46"/><circle cx="71" cy="57.5" r="2.2" fill="#065f46"/>
      <path d="M54 70 Q62 72 69 68" fill="none" stroke="#64748b" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,

    // 24. LEVI (GAM ESPORTS) — Gold & black GAM jersey, sharp glasses, golden jungle crest
    levi: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_levi_bg)"/>
      <path d="M16 112 L28 72 L60 88 L92 72 L104 112 Z" fill="#0f172a" stroke="#facc15" stroke-width="2.6"/>
      <path d="M46 78 L60 104 L74 78 Z" fill="#facc15"/>
      <polygon points="60,82 65,92 60,98 55,92" fill="#0f172a"/>
      <path d="M38 44 Q38 74 60 80 Q82 74 82 44 Z" fill="url(#hdl_skin)" stroke="#92400e" stroke-width="1.3"/>
      <path d="M30 48 Q30 16 60 14 Q90 16 90 48 Q77 31 60 33 Q43 31 30 48 Z" fill="#090d16"/>
      <path d="M34 40 L48 26 M86 40 L72 26" stroke="#facc15" stroke-width="1.6" opacity="0.55"/>
      <rect x="41" y="51" width="15" height="9" rx="3" fill="rgba(250,204,21,0.12)" stroke="#facc15" stroke-width="2.2"/>
      <rect x="64" y="51" width="15" height="9" rx="3" fill="rgba(250,204,21,0.12)" stroke="#facc15" stroke-width="2.2"/>
      <line x1="56" y1="55.5" x2="64" y2="55.5" stroke="#facc15" stroke-width="2.2"/>
      <circle cx="48.5" cy="55.5" r="2.2" fill="#0f172a"/>
      <circle cx="71.5" cy="55.5" r="2.2" fill="#0f172a"/>
      <path d="M52 69 Q60 73 68 69" fill="none" stroke="#92400e" stroke-width="1.8" stroke-linecap="round"/>
      <text x="60" y="21" text-anchor="middle" fill="#fef08a" font-size="8.5" font-weight="800" font-family="sans-serif">GAM</text>
    </svg>`,

    // 25. UZI (RNG) — Royal gold & crimson jersey, Hall of Legends crown glow, silver-bolt emblem
    uzi: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hdl_uzi_bg)"/>
      <polygon points="48,18 54,8 60,15 66,8 72,18" fill="#fbbf24" stroke="#78350f" stroke-width="1.2"/>
      <path d="M16 112 L28 72 L60 88 L92 72 L104 112 Z" fill="#451a03" stroke="#fbbf24" stroke-width="2.6"/>
      <path d="M46 78 L60 104 L74 78 Z" fill="#f59e0b"/>
      <path d="M36 44 Q36 74 60 80 Q84 74 84 44 Z" fill="url(#hdl_skin)" stroke="#92400e" stroke-width="1.3"/>
      <path d="M29 48 Q29 18 60 16 Q91 18 91 48 Q77 32 60 34 Q43 32 29 48 Z" fill="#1c1917"/>
      <path d="M42 51 L55 53 M78 51 L65 53" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="48.5" cy="56" r="2.7" fill="#0f172a"/><circle cx="49.5" cy="55" r="0.9" fill="#fde047"/>
      <circle cx="71.5" cy="56" r="2.7" fill="#0f172a"/><circle cx="72.5" cy="55" r="0.9" fill="#fde047"/>
      <path d="M51 68 Q60 74 69 68" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>
      <polygon points="94,28 106,36 94,44 98,36" fill="#fde047" stroke="#92400e" stroke-width="1"/>
    </svg>`
  };

  Object.assign(window.DDM_CUSTOM_LORD_HD, LORDS);
})();
