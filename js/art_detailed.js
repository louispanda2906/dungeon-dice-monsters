/**
 * Dungeon Dice Monsters v6.0 - Detailed HD Vector Art Engine (Zero-Collision SVG Architecture)
 * - Preserves original artwork as `lineSvg` ("Hình vẽ Line")
 * - Mounts all shared `<linearGradient>` / `<radialGradient>` definitions ONCE inside an always-visible
 *   hidden `<svg id="ddm-shared-svg-defs">` on `document.body` so `url(#...)` NEVER breaks when
 *   `#setup-screen` is `display:none` or when the same character renders in multiple slots!
 * - Uses CSS `drop-shadow` instead of `<filter id="...">` so no SVG group ever vanishes across screens.
 * - Defaults to 'detailed' and supports instant runtime switching via window.DDM_ART.applyStyle()
 */
(function () {
  if (!window.DDM_DATA || !window.DDM_DATA.CHARACTERS || !window.DDM_DATA.MONSTER_DB) return;

  const CHARS = window.DDM_DATA.CHARACTERS;
  const DB = window.DDM_DATA.MONSTER_DB;

  // Backup original Line Art for every Lord and Monster
  Object.values(CHARS).forEach(c => {
    if (!c.lineSvg) c.lineSvg = c.svg;
  });
  Object.values(DB).forEach(m => {
    if (!m.lineSvg) m.lineSvg = m.svg;
  });

  // Collect all shared gradients once into a single always-mounted <svg> on document.body
  const SHARED_DEFS = [
    // Yugi
    `<radialGradient id="hd_yugi_bg" cx="50%" cy="45%" r="52%"><stop offset="0%" stop-color="#c084fc" stop-opacity="0.72"/><stop offset="55%" stop-color="#4c1d95" stop-opacity="0.38"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hd_yugi_skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffedd5"/><stop offset="75%" stop-color="#fed7aa"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0.85"/></linearGradient>`,
    `<linearGradient id="hd_yugi_hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="65%" stop-color="#0f172a"/><stop offset="100%" stop-color="#3b0764"/></linearGradient>`,
    `<linearGradient id="hd_yugi_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>`,
    `<linearGradient id="hd_yugi_coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#312e81"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>`,
    // Naruto
    `<radialGradient id="hd_naru_aura" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.75"/><stop offset="50%" stop-color="#f97316" stop-opacity="0.45"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hd_naru_hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="65%" stop-color="#facc15"/><stop offset="100%" stop-color="#d97706"/></linearGradient>`,
    `<linearGradient id="hd_naru_metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="50%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#e2e8f0"/></linearGradient>`,
    `<linearGradient id="hd_naru_skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffedd5"/><stop offset="100%" stop-color="#fdba74"/></linearGradient>`,
    // Mario
    `<radialGradient id="hd_mar_bg" cx="50%" cy="45%" r="52%"><stop offset="0%" stop-color="#f87171" stop-opacity="0.65"/><stop offset="65%" stop-color="#991b1b" stop-opacity="0.25"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hd_mar_cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f87171"/><stop offset="45%" stop-color="#ef4444"/><stop offset="100%" stop-color="#991b1b"/></linearGradient>`,
    `<linearGradient id="hd_mar_over" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient>`,
    `<radialGradient id="hd_mar_skin" cx="42%" cy="38%" r="60%"><stop offset="0%" stop-color="#ffedd5"/><stop offset="100%" stop-color="#fdba74"/></radialGradient>`,
    // Link
    `<radialGradient id="hd_lnk_bg" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#34d399" stop-opacity="0.62"/><stop offset="60%" stop-color="#065f46" stop-opacity="0.28"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hd_lnk_tunic" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>`,
    `<linearGradient id="hd_lnk_hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="65%" stop-color="#eab308"/><stop offset="100%" stop-color="#a16207"/></linearGradient>`,
    // Kirby
    `<radialGradient id="hd_krb_bg" cx="50%" cy="48%" r="52%"><stop offset="0%" stop-color="#f472b6" stop-opacity="0.65"/><stop offset="65%" stop-color="#fde047" stop-opacity="0.22"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hd_krb_body" cx="38%" cy="32%" r="68%"><stop offset="0%" stop-color="#fce7f3"/><stop offset="48%" stop-color="#f9a8d4"/><stop offset="100%" stop-color="#db2777"/></radialGradient>`,
    `<linearGradient id="hd_krb_star" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#ea580c"/></linearGradient>`,
    // Bespoke Monsters
    `<radialGradient id="hd_dm_aura" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#a855f7" stop-opacity="0.65"/><stop offset="65%" stop-color="#3b0764" stop-opacity="0.25"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hd_dm_robe" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6d28d9"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>`,
    `<radialGradient id="hd_dm_orb" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="45%" stop-color="#34d399"/><stop offset="100%" stop-color="#047857"/></radialGradient>`,
    `<radialGradient id="hd_sli_aura" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#facc15" stop-opacity="0.65"/><stop offset="55%" stop-color="#dc2626" stop-opacity="0.4"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hd_sli_red" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f87171"/><stop offset="50%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient>`,
    `<radialGradient id="hd_bow_bg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f97316" stop-opacity="0.72"/><stop offset="65%" stop-color="#991b1b" stop-opacity="0.3"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hd_bow_shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22c55e"/><stop offset="100%" stop-color="#14532d"/></linearGradient>`,
    `<radialGradient id="hd_pik_bg" cx="50%" cy="48%" r="52%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.7"/><stop offset="60%" stop-color="#38bdf8" stop-opacity="0.28"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="hd_pik_fur" cx="38%" cy="34%" r="65%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#facc15"/><stop offset="100%" stop-color="#ca8a04"/></radialGradient>`,
    `<radialGradient id="hd_bls_bg" cx="50%" cy="48%" r="52%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.65"/><stop offset="60%" stop-color="#1e3a8a" stop-opacity="0.35"/><stop offset="100%" stop-color="#090d16" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="hd_bls_armor" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="55%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>`,
    `<linearGradient id="hd_bls_blade" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient>`
  ];

  // ==================== BESPOKE HD PORTRAITS FOR KEY LORDS (NO LOCAL <defs>!) ====================
  const CUSTOM_LORD_HD = {
    yugi: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hd_yugi_bg)"/>
      <circle cx="60" cy="60" r="49" fill="none" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.55"/>
      <path d="M16 112 L28 74 L48 80 L60 88 L72 80 L92 74 L104 112 Z" fill="url(#hd_yugi_coat)" stroke="#f59e0b" stroke-width="2"/>
      <path d="M28 74 L42 64 L48 80 Z M92 74 L78 64 L72 80 Z" fill="#1e1b4b" stroke="#fbbf24" stroke-width="1.5"/>
      <polygon points="60,5 43,26 14,14 28,44 7,56 30,66 20,76 42,74 78,74 100,76 90,66 113,56 92,44 106,14 77,26" fill="url(#hd_yugi_hair)" stroke="#e11d48" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M20 20 L34 38 L24 44 Z M100 20 L86 38 L96 44 Z M15 55 L32 56 L26 63 Z M105 55 L88 56 L94 63 Z" fill="#be123c" opacity="0.82"/>
      <path d="M39 43 Q38 69 60 80 Q82 69 81 43 Q60 36 39 43 Z" fill="url(#hd_yugi_skin)" stroke="#b45309" stroke-width="1.4"/>
      <path d="M43 51 L54 54 M77 51 L66 54" stroke="#1e1b4b" stroke-width="2.3" stroke-linecap="round"/>
      <polygon points="43,54 54,56 52,61 44,60" fill="#ffffff"/><polygon points="77,54 66,56 68,61 76,60" fill="#ffffff"/>
      <ellipse cx="49" cy="57.8" rx="3.4" ry="3" fill="#7e22ce"/><ellipse cx="71" cy="57.8" rx="3.4" ry="3" fill="#7e22ce"/>
      <circle cx="49" cy="58" r="1.5" fill="#2e1065"/><circle cx="71" cy="58" r="1.5" fill="#2e1065"/>
      <circle cx="47.8" cy="56.6" r="1.1" fill="#fff"/><circle cx="69.8" cy="56.6" r="1.1" fill="#fff"/>
      <path d="M54 71 Q60 74.5 67 70" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
      <polygon points="60,18 48,49 55,38 60,55 65,38 72,49" fill="url(#hd_yugi_gold)" stroke="#b45309" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="41,28 31,56 44,44" fill="url(#hd_yugi_gold)"/><polygon points="79,28 89,56 76,44" fill="url(#hd_yugi_gold)"/>
      <path d="M46 82 Q60 92 74 82" fill="none" stroke="#fde047" stroke-width="2.2" stroke-dasharray="3 2"/>
      <polygon points="48,86 72,86 60,109" fill="url(#hd_yugi_gold)" stroke="#fef9c3" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="60" cy="94" rx="4" ry="2.2" fill="#451a03"/><circle cx="60" cy="94" r="1.4" fill="#fef08a"/>
    </svg>`,

    naruto: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="55" fill="url(#hd_naru_aura)"/>
      <path d="M18 82 Q8 54 24 34 Q18 54 28 70 Z M102 82 Q112 54 96 34 Q102 54 92 70 Z" fill="#f97316" opacity="0.55"/>
      <path d="M16 112 L28 74 L60 86 L92 74 L104 112 Z" fill="#f8fafc" stroke="#dc2626" stroke-width="2.2"/>
      <path d="M18 106 L28 96 L38 106 L48 96 L60 106 L72 96 L82 106 L92 96 L102 106 L104 112 L16 112 Z" fill="#ef4444" opacity="0.9"/>
      <path d="M38 78 L60 106 L82 78 L68 74 L60 86 L52 74 Z" fill="#ea580c" stroke="#1e293b" stroke-width="1.6"/>
      <polygon points="24,52 16,30 34,30 32,12 49,24 60,7 71,24 88,12 86,30 104,30 96,52" fill="url(#hd_naru_hair)" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>
      <path d="M39 44 Q39 73 60 81 Q81 73 81 44 Z" fill="url(#hd_naru_skin)" stroke="#c2410c" stroke-width="1.4"/>
      <rect x="34" y="34" width="52" height="12" rx="3" fill="#0f172a" stroke="#64748b" stroke-width="1.3"/>
      <rect x="44" y="36" width="32" height="8" rx="2" fill="url(#hd_naru_metal)" stroke="#475569" stroke-width="1"/>
      <path d="M60 40 m-3,0 a3,3 0 1,0 6,0 a2,2 0 1,0 -4,0 M63 40 L67 42" fill="none" stroke="#0f172a" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="49" cy="57" rx="6" ry="3.8" fill="#ea580c" opacity="0.85"/><ellipse cx="71" cy="57" rx="6" ry="3.8" fill="#ea580c" opacity="0.85"/>
      <ellipse cx="49" cy="57" rx="4.2" ry="2.7" fill="#fef08a"/><ellipse cx="71" cy="57" rx="4.2" ry="2.7" fill="#fef08a"/>
      <path d="M46 57 L52 57 M49 54.8 L49 59.2 M68 57 L74 57 M71 54.8 L71 59.2" stroke="#1e293b" stroke-width="1.3"/>
      <path d="M41 64 L48 65 M41 68 L48 68 M79 64 L72 65 M79 68 L72 68" stroke="#9a3412" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M52 72 Q60 77 68 72 Z" fill="#ffffff" stroke="#9a3412" stroke-width="1.2"/>
      <circle cx="98" cy="88" r="10" fill="#38bdf8" opacity="0.35"/><circle cx="98" cy="88" r="6" fill="#e0f2fe" stroke="#00e5ff" stroke-width="1.8"/>
    </svg>`,

    mario: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hd_mar_bg)"/>
      <path d="M18 112 L28 76 L92 76 L102 112 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
      <path d="M32 76 L36 112 L84 112 L88 76 L76 76 L74 90 L46 90 L44 76 Z" fill="url(#hd_mar_over)" stroke="#1e3a8a" stroke-width="2"/>
      <circle cx="44" cy="92" r="5" fill="#facc15" stroke="#b45309" stroke-width="1.5"/><circle cx="76" cy="92" r="5" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>
      <circle cx="35" cy="58" r="6" fill="#fdba74" stroke="#9a3412" stroke-width="1.2"/><circle cx="85" cy="58" r="6" fill="#fdba74" stroke="#9a3412" stroke-width="1.2"/>
      <path d="M34 46 L38 62 L44 52 Z M86 46 L82 62 L76 52 Z" fill="#451a03"/>
      <path d="M37 46 Q37 78 60 84 Q83 78 83 46 Z" fill="url(#hd_mar_skin)" stroke="#b45309" stroke-width="1.5"/>
      <path d="M24 46 Q26 12 60 12 Q94 12 96 46 Z" fill="url(#hd_mar_cap)" stroke="#7f1d1d" stroke-width="2"/>
      <path d="M34 24 Q48 16 64 19" fill="none" stroke="#fecaca" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
      <path d="M20 46 Q60 36 100 46 L94 52 Q60 43 26 52 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1.5"/>
      <circle cx="60" cy="30" r="10.5" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
      <text x="60" y="34.5" text-anchor="middle" fill="#dc2626" font-size="14" font-weight="900">M</text>
      <ellipse cx="49" cy="56" rx="4.2" ry="5.5" fill="#ffffff"/><ellipse cx="71" cy="56" rx="4.2" ry="5.5" fill="#ffffff"/>
      <ellipse cx="50" cy="56.5" rx="2.8" ry="4" fill="#2563eb"/><ellipse cx="70" cy="56.5" rx="2.8" ry="4" fill="#2563eb"/>
      <circle cx="50" cy="56.5" r="1.5" fill="#0f172a"/><circle cx="70" cy="56.5" r="1.5" fill="#0f172a"/>
      <circle cx="48.8" cy="54.8" r="1.2" fill="#fff"/><circle cx="68.8" cy="54.8" r="1.2" fill="#fff"/>
      <ellipse cx="60" cy="63" rx="7" ry="5.2" fill="#fb923c" stroke="#c2410c" stroke-width="1.2"/>
      <path d="M40 66 Q45 76 52 70 Q60 76 68 70 Q75 76 80 66 Q72 70 60 67 Q48 70 40 66 Z" fill="#3b1506" stroke="#1c0a02" stroke-width="1.2"/>
      <polygon points="100,24 103,31 111,31 105,36 107,43 100,39 93,43 95,36 89,31 97,31" fill="#fde047" stroke="#f59e0b" stroke-width="1.4"/>
    </svg>`,

    link: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="54" fill="url(#hd_lnk_bg)"/>
      <polygon points="60,12 46,36 74,36" fill="none" stroke="#fde047" stroke-width="1.6" opacity="0.5"/>
      <line x1="92" y1="24" x2="66" y2="78" stroke="#60a5fa" stroke-width="5" stroke-linecap="round"/>
      <path d="M84 32 L98 39" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
      <path d="M20 112 L30 74 L90 74 L100 112 Z" fill="url(#hd_lnk_tunic)" stroke="#ffd166" stroke-width="2"/>
      <path d="M34 74 L84 112 L74 112 L28 78 Z" fill="#78350f" stroke="#f59e0b" stroke-width="1.2"/>
      <polygon points="24,52 39,50 38,60" fill="#fed7aa" stroke="#b45309" stroke-width="1.2"/>
      <polygon points="96,52 81,50 82,60" fill="#fed7aa" stroke="#b45309" stroke-width="1.2"/>
      <path d="M39 44 Q39 74 60 81 Q81 74 81 44 Z" fill="#ffedd5" stroke="#b45309" stroke-width="1.3"/>
      <path d="M26 44 Q36 14 60 11 Q84 14 94 44 Z" fill="url(#hd_lnk_tunic)" stroke="#047857" stroke-width="2"/>
      <path d="M30 46 Q42 26 60 36 Q78 26 90 46 L84 64 L78 48 Q60 39 42 48 L36 64 Z" fill="url(#hd_lnk_hair)" stroke="#a16207" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="49" cy="57" rx="4.2" ry="3.6" fill="#ffffff"/><ellipse cx="71" cy="57" rx="4.2" ry="3.6" fill="#ffffff"/>
      <circle cx="49.5" cy="57" r="2.7" fill="#0284c7"/><circle cx="70.5" cy="57" r="2.7" fill="#0284c7"/>
      <circle cx="49.5" cy="57" r="1.2" fill="#0f172a"/><circle cx="70.5" cy="57" r="1.2" fill="#0f172a"/>
      <circle cx="48.4" cy="55.8" r="1" fill="#fff"/><circle cx="69.4" cy="55.8" r="1" fill="#fff"/>
      <path d="M44 52 L54 53.5 M76 52 L66 53.5" stroke="#a16207" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M54 71 Q60 73.5 66 71" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,

    kirby: `<svg viewBox="0 0 120 120" class="lord-svg">
      <circle cx="60" cy="60" r="55" fill="url(#hd_krb_bg)"/>
      <polygon points="60,64 70,82 108,84 78,96 86,114 60,102 34,114 42,96 12,84 50,82" fill="url(#hd_krb_star)" stroke="#fef08a" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="44" cy="84" rx="14" ry="7.5" fill="#e11d48" stroke="#881337" stroke-width="1.8"/>
      <ellipse cx="76" cy="84" rx="14" ry="7.5" fill="#e11d48" stroke="#881337" stroke-width="1.8"/>
      <ellipse cx="26" cy="56" rx="11" ry="8" transform="rotate(-18 26 56)" fill="url(#hd_krb_body)" stroke="#db2777" stroke-width="1.6"/>
      <ellipse cx="94" cy="56" rx="11" ry="8" transform="rotate(18 94 56)" fill="url(#hd_krb_body)" stroke="#db2777" stroke-width="1.6"/>
      <circle cx="60" cy="56" r="30" fill="url(#hd_krb_body)" stroke="#db2777" stroke-width="2.2"/>
      <ellipse cx="46" cy="38" rx="9" ry="5" transform="rotate(-24 46 38)" fill="#ffffff" opacity="0.45"/>
      <ellipse cx="50" cy="50" rx="4.2" ry="8.5" fill="#0f172a"/><ellipse cx="70" cy="50" rx="4.2" ry="8.5" fill="#0f172a"/>
      <ellipse cx="50" cy="53" rx="3" ry="4" fill="#2563eb"/><ellipse cx="70" cy="53" rx="3" ry="4" fill="#2563eb"/>
      <ellipse cx="50" cy="45.5" rx="2.3" ry="3.4" fill="#ffffff"/><ellipse cx="70" cy="45.5" rx="2.3" ry="3.4" fill="#ffffff"/>
      <ellipse cx="38" cy="59" rx="6" ry="3.4" fill="#f43f5e" opacity="0.68"/><ellipse cx="82" cy="59" rx="6" ry="3.4" fill="#f43f5e" opacity="0.68"/>
      <path d="M55 61 Q60 69 65 61 Z" fill="#9f1239"/><ellipse cx="60" cy="64.5" rx="3" ry="1.8" fill="#fb7185"/>
    </svg>`
  };

  // Merge extra shared defs & 20 bespoke Lord HD portraits from js/art_lords_hd.js
  if (Array.isArray(window.DDM_SHARED_LORD_DEFS)) {
    window.DDM_SHARED_LORD_DEFS.forEach(d => SHARED_DEFS.push(d));
  }
  if (window.DDM_CUSTOM_LORD_HD) {
    Object.assign(CUSTOM_LORD_HD, window.DDM_CUSTOM_LORD_HD);
  }

  // Extract inner shapes of any SVG and strip local <defs> (registering them in SHARED_DEFS once!)
  function extractCleanInner(rawSvg) {
    const raw = (rawSvg || '').trim();
    const innerMatch = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
    let inner = innerMatch ? innerMatch[1] : raw;
    inner = inner.replace(/<defs>([\s\S]*?)<\/defs>/gi, (_, defsBody) => {
      if (defsBody && defsBody.trim()) SHARED_DEFS.push(defsBody.trim());
      return '';
    });
    return inner;
  }

  // Enhance any remaining Lord SVG using shared gradients + CSS drop-shadow (ZERO broken IDs!)
  function enhanceLordSvg(charObj) {
    if (CUSTOM_LORD_HD[charObj.id]) return CUSTOM_LORD_HD[charObj.id];
    const col = charObj.themeColor || '#38bdf8';
    const uid = `hd_lord_${charObj.id}`;
    SHARED_DEFS.push(
      `<radialGradient id="${uid}_aura" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="${col}" stop-opacity="0.68"/><stop offset="58%" stop-color="${col}" stop-opacity="0.2"/><stop offset="100%" stop-color="#060914" stop-opacity="0"/></radialGradient>`,
      `<linearGradient id="${uid}_rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="${col}"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>`
    );
    const inner = extractCleanInner(charObj.lineSvg);
    return `<svg viewBox="0 0 100 100" class="lord-svg" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.55))">
      <circle cx="50" cy="50" r="47" fill="url(#${uid}_aura)"/>
      <circle cx="50" cy="50" r="44.5" fill="none" stroke="url(#${uid}_rim)" stroke-width="1.6" stroke-dasharray="6 3" opacity="0.78"/>
      <g>${inner}</g>
      <circle cx="18" cy="22" r="2" fill="#fef08a" opacity="0.85"/>
      <circle cx="84" cy="26" r="1.6" fill="${col}" opacity="0.9"/>
      <circle cx="80" cy="80" r="1.4" fill="#ffffff" opacity="0.7"/>
    </svg>`;
  }

  // ==================== BESPOKE HD MONSTER ILLUSTRATIONS (NO LOCAL <defs>!) ====================
  const CUSTOM_MONSTER_HD = {
    dark_magician: `<svg viewBox="0 0 100 100" class="unit-svg">
      <circle cx="50" cy="50" r="46" fill="url(#hd_dm_aura)"/>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#c084fc" stroke-width="1.4" stroke-dasharray="6 3"/>
      <polygon points="50,12 83,69 17,69" fill="none" stroke="#fbbf24" stroke-width="0.9" opacity="0.45"/>
      <path d="M18 90 L30 54 L70 54 L82 90 Z" fill="url(#hd_dm_robe)" stroke="#fbbf24" stroke-width="2"/>
      <path d="M24 58 L38 50 L44 62 Z M76 58 L62 50 L56 62 Z" fill="#581c87" stroke="#fde047" stroke-width="1.6"/>
      <path d="M44 56 L50 86 L56 56 Z" fill="#fbbf24" opacity="0.85"/>
      <path d="M38 40 Q38 58 50 61 Q62 58 62 40 Z" fill="#ffedd5" stroke="#b45309" stroke-width="1.2"/>
      <circle cx="45" cy="48" r="2" fill="#34d399"/><circle cx="55" cy="48" r="2" fill="#34d399"/>
      <polygon points="22,42 50,5 78,42 62,38 50,18 38,38" fill="url(#hd_dm_robe)" stroke="#fde047" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="80" y1="88" x2="87" y2="20" stroke="#10b981" stroke-width="4.2" stroke-linecap="round"/>
      <circle cx="87" cy="20" r="11" fill="#34d399" opacity="0.32"/>
      <circle cx="87" cy="20" r="6.8" fill="url(#hd_dm_orb)" stroke="#fef08a" stroke-width="1.8"/>
    </svg>`,

    slifer_dragon: `<svg viewBox="0 0 100 100" class="unit-svg">
      <circle cx="50" cy="50" r="47" fill="url(#hd_sli_aura)"/>
      <polyline points="12,18 22,30 16,38 28,48" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.8"/>
      <polyline points="88,18 78,30 84,38 72,48" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.8"/>
      <path d="M48 52 L6 14 L14 44 L8 60 L28 54 L24 68 L46 58 Z" fill="url(#hd_sli_red)" stroke="#fde047" stroke-width="2" stroke-linejoin="round"/>
      <path d="M52 52 L94 14 L86 44 L92 60 L72 54 L76 68 L54 58 Z" fill="url(#hd_sli_red)" stroke="#fde047" stroke-width="2" stroke-linejoin="round"/>
      <path d="M30 88 Q22 52 50 44 Q78 52 70 88 Q58 76 50 86 Q42 76 30 88 Z" fill="url(#hd_sli_red)" stroke="#fca5a5" stroke-width="1.8"/>
      <polygon points="34,36 50,8 66,36 58,52 42,52" fill="url(#hd_sli_red)" stroke="#fde047" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="38,24 26,8 44,18 M62,24 74,8 56,18" fill="#fef08a" stroke="#b45309" stroke-width="1.2"/>
      <polygon points="40,34 46,36 42,39" fill="#fef08a"/><polygon points="60,34 54,36 58,39" fill="#fef08a"/>
      <polygon points="50,24 47,30 50,34 53,30" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1"/>
    </svg>`,

    bowser_king: `<svg viewBox="0 0 100 100" class="unit-svg">
      <circle cx="50" cy="50" r="46" fill="url(#hd_bow_bg)"/>
      <ellipse cx="50" cy="58" rx="34" ry="26" fill="url(#hd_bow_shell)" stroke="#f8fafc" stroke-width="3"/>
      <polygon points="22,42 12,32 28,36 M78,42 88,32 72,36 M16,60 6,60 18,66 M84,60 94,60 82,66" fill="#fef3c7" stroke="#92400e" stroke-width="1.3"/>
      <ellipse cx="50" cy="68" rx="22" ry="18" fill="#fde68a" stroke="#b45309" stroke-width="1.8"/>
      <rect x="30" y="46" width="40" height="8" rx="3" fill="#0f172a" stroke="#94a3b8" stroke-width="1.4"/>
      <polygon points="34,26 24,10 42,20 M66,26 76,10 58,20" fill="#fef3c7" stroke="#92400e" stroke-width="1.5"/>
      <path d="M36 22 L44 10 L50 18 L56 10 L64 22 Z" fill="#ef4444" stroke="#facc15" stroke-width="1.4"/>
      <ellipse cx="50" cy="34" rx="18" ry="14" fill="#16a34a" stroke="#14532d" stroke-width="1.8"/>
      <ellipse cx="50" cy="40" rx="14" ry="8" fill="#facc15" stroke="#b45309" stroke-width="1.4"/>
      <polygon points="38,29 47,32 45,35 39,34" fill="#ef4444"/><polygon points="62,29 53,32 55,35 61,34" fill="#ef4444"/>
    </svg>`,

    pikachu: `<svg viewBox="0 0 100 100" class="unit-svg">
      <circle cx="50" cy="50" r="46" fill="url(#hd_pik_bg)"/>
      <polygon points="68,72 86,56 78,52 94,30 74,44 80,48 64,62" fill="#facc15" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>
      <polyline points="12,48 22,52 16,60 28,62" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M32 38 L16 10 L42 28 Z" fill="url(#hd_pik_fur)" stroke="#a16207" stroke-width="1.8"/><path d="M22 20 L16 10 L28 18 Z" fill="#0f172a"/>
      <path d="M68 38 L84 10 L58 28 Z" fill="url(#hd_pik_fur)" stroke="#a16207" stroke-width="1.8"/><path d="M78 20 L84 10 L72 18 Z" fill="#0f172a"/>
      <ellipse cx="50" cy="68" rx="22" ry="18" fill="url(#hd_pik_fur)" stroke="#a16207" stroke-width="1.8"/>
      <circle cx="50" cy="46" r="22" fill="url(#hd_pik_fur)" stroke="#a16207" stroke-width="1.8"/>
      <circle cx="41" cy="44" r="3.8" fill="#0f172a"/><circle cx="59" cy="44" r="3.8" fill="#0f172a"/>
      <circle cx="39.8" cy="42.5" r="1.5" fill="#fff"/><circle cx="57.8" cy="42.5" r="1.5" fill="#fff"/>
      <circle cx="33" cy="52" r="5" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2"/><circle cx="67" cy="52" r="5" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2"/>
      <path d="M44 53 Q47 56 50 53 Q53 56 56 53" fill="none" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    black_luster_soldier: `<svg viewBox="0 0 100 100" class="unit-svg">
      <circle cx="50" cy="50" r="46" fill="url(#hd_bls_bg)"/>
      <path d="M22 90 L30 50 L70 50 L78 90 Z" fill="url(#hd_bls_armor)" stroke="#ffd166" stroke-width="2.2"/>
      <polygon points="16,56 32,44 38,62 22,66" fill="url(#hd_bls_armor)" stroke="#fde047" stroke-width="1.8"/>
      <polygon points="84,56 68,44 62,62 78,66" fill="url(#hd_bls_armor)" stroke="#fde047" stroke-width="1.8"/>
      <path d="M36 44 L36 30 Q50 16 64 30 L64 44 Z" fill="url(#hd_bls_armor)" stroke="#fde047" stroke-width="2"/>
      <polygon points="36,34 18,16 32,38 M64,34 82,16 68,38" fill="#fde047" stroke="#b45309" stroke-width="1.3"/>
      <rect x="40" y="34" width="20" height="6" rx="2" fill="#0f172a"/>
      <circle cx="45" cy="37" r="1.8" fill="#38bdf8"/><circle cx="55" cy="37" r="1.8" fill="#38bdf8"/>
      <line x1="16" y1="82" x2="84" y2="16" stroke="url(#hd_bls_blade)" stroke-width="5" stroke-linecap="round"/>
      <line x1="26" y1="62" x2="38" y2="74" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
    </svg>`
  };

  // Shared tribe aura gradients (only 9 gradients instead of 330 duplicate IDs!)
  const TRIBE_AURA = {
    'Chiến Binh': { key: 'martial', c1: '#ef4444', c2: '#ffd166' },
    'Nhẫn Giả':   { key: 'ninja',   c1: '#f97316', c2: '#38bdf8' },
    'Phù Thủy':   { key: 'mage',    c1: '#a855f7', c2: '#e9d5ff' },
    'Huyết Kế':   { key: 'kekkei',  c1: '#c084fc', c2: '#fb7185' },
    'Rồng':       { key: 'dragon',  c1: '#f59e0b', c2: '#fef08a' },
    'Vĩ Thú':     { key: 'bijuu',   c1: '#ea580c', c2: '#fde047' },
    'Bò Sát':     { key: 'reptile', c1: '#22c55e', c2: '#bef264' },
    'Thông Linh': { key: 'spirit',  c1: '#10b981', c2: '#7dd3fc' },
    'Ác Quỷ':     { key: 'fiend',   c1: '#f43f5e', c2: '#c084fc' }
  };

  Object.values(TRIBE_AURA).forEach(t => {
    SHARED_DEFS.push(
      `<radialGradient id="hd_tr_${t.key}_lo" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="${t.c1}" stop-opacity="0.42"/><stop offset="62%" stop-color="${t.c2}" stop-opacity="0.16"/><stop offset="100%" stop-color="#060914" stop-opacity="0"/></radialGradient>`,
      `<radialGradient id="hd_tr_${t.key}_hi" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="${t.c1}" stop-opacity="0.65"/><stop offset="62%" stop-color="${t.c2}" stop-opacity="0.22"/><stop offset="100%" stop-color="#060914" stop-opacity="0"/></radialGradient>`
    );
  });

  function getTribeOverlayDetails(tribe, c1, c2, lv) {
    const op = lv >= 3 ? '0.8' : '0.52';
    if (tribe === 'Rồng' || tribe === 'Vĩ Thú') {
      return `<path d="M10 18 L22 26 M70 18 L58 26" stroke="${c2}" stroke-width="1.6" stroke-linecap="round" opacity="${op}"/>`
        + `<polygon points="40,4 37,10 43,10" fill="${c2}" opacity="${op}"/>`;
    }
    if (tribe === 'Phù Thủy' || tribe === 'Huyết Kế') {
      return `<polygon points="40,6 70,58 10,58" fill="none" stroke="${c2}" stroke-width="0.9" opacity="0.38"/>`
        + `<circle cx="40" cy="40" r="30" fill="none" stroke="${c1}" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.45"/>`;
    }
    if (tribe === 'Chiến Binh' || tribe === 'Nhẫn Giả') {
      return `<path d="M10 64 Q36 30 70 12" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round" opacity="0.35"/>`
        + `<polygon points="66,14 72,10 68,20" fill="${c2}" opacity="${op}"/>`;
    }
    if (tribe === 'Ác Quỷ') {
      return `<polyline points="12,24 18,32 14,42" fill="none" stroke="${c2}" stroke-width="1.4" opacity="0.55"/>`
        + `<polyline points="68,24 62,32 66,42" fill="none" stroke="${c2}" stroke-width="1.4" opacity="0.55"/>`;
    }
    return `<ellipse cx="40" cy="40" rx="34" ry="12" transform="rotate(-18 40 40)" fill="none" stroke="${c2}" stroke-width="1" opacity="0.4"/>`;
  }

  function enhanceMonsterSvg(mon) {
    if (CUSTOM_MONSTER_HD[mon.id]) return CUSTOM_MONSTER_HD[mon.id];
    const t = TRIBE_AURA[mon.tribe] || TRIBE_AURA['Chiến Binh'];
    const inner = extractCleanInner(mon.lineSvg);
    const lv = mon.level || 1;
    const gradId = `hd_tr_${t.key}_${lv >= 3 ? 'hi' : 'lo'}`;
    const ringHtml = lv >= 4
      ? `<circle cx="40" cy="40" r="36.5" fill="none" stroke="#ffd166" stroke-width="1.8" stroke-dasharray="5 3" opacity="0.88"/><circle cx="40" cy="40" r="32.5" fill="none" stroke="${t.c1}" stroke-width="1" opacity="0.55"/>`
      : lv === 3
        ? `<circle cx="40" cy="40" r="36" fill="none" stroke="${t.c2}" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.72"/>`
        : `<circle cx="40" cy="40" r="35.5" fill="none" stroke="${t.c1}" stroke-width="1" opacity="0.45"/>`;
    const tribeOverlay = getTribeOverlayDetails(mon.tribe, t.c1, t.c2, lv);
    const sparkHtml = lv >= 3
      ? `<circle cx="14" cy="16" r="1.8" fill="#fef08a" opacity="0.9"/><circle cx="67" cy="18" r="1.5" fill="${t.c2}" opacity="0.85"/><circle cx="64" cy="64" r="1.3" fill="#ffffff" opacity="0.7"/>`
      : `<circle cx="16" cy="18" r="1.3" fill="${t.c2}" opacity="0.75"/>`;

    return `<svg viewBox="0 0 80 80" class="unit-svg" style="filter:drop-shadow(0 1.5px 3px rgba(0,0,0,0.5))">
      <circle cx="40" cy="40" r="38" fill="url(#${gradId})"/>
      ${ringHtml}
      ${tribeOverlay}
      <g>${inner}</g>
      ${sparkHtml}
    </svg>`;
  }

  Object.values(CHARS).forEach(c => {
    c.detailedSvg = enhanceLordSvg(c);
  });
  Object.values(DB).forEach(m => {
    m.detailedSvg = enhanceMonsterSvg(m);
  });

  // Mount the single shared <svg><defs> on document.body (never display:none!)
  function mountSharedDefs() {
    if (typeof document === 'undefined' || !document.body) return;
    let host = document.getElementById('ddm-shared-svg-defs');
    if (host) host.remove();
    const wrap = document.createElement('div');
    wrap.innerHTML = `<svg id="ddm-shared-svg-defs" aria-hidden="true" focusable="false" style="position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;pointer-events:none;opacity:0"><defs>${SHARED_DEFS.join('')}</defs></svg>`;
    if (wrap.firstElementChild) document.body.appendChild(wrap.firstElementChild);
  }
  if (typeof document !== 'undefined') {
    if (document.body) mountSharedDefs();
    else document.addEventListener('DOMContentLoaded', mountSharedDefs);
  }

  const STORAGE_KEY = 'ddm_v6_art_style';
  let currentStyle = 'detailed';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'line' || saved === 'detailed') currentStyle = saved;
  } catch (_) {}

  function applyStyle(style) {
    currentStyle = style === 'line' ? 'line' : 'detailed';
    Object.values(CHARS).forEach(c => {
      c.svg = currentStyle === 'line' ? c.lineSvg : c.detailedSvg;
    });
    Object.values(DB).forEach(m => {
      m.svg = currentStyle === 'line' ? m.lineSvg : m.detailedSvg;
    });
    try { localStorage.setItem(STORAGE_KEY, currentStyle); } catch (_) {}
    return currentStyle;
  }

  applyStyle(currentStyle);

  window.DDM_ART = {
    applyStyle,
    getStyle: () => currentStyle,
    mountSharedDefs
  };
})();
