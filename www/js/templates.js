/* Invoice templates: 100+ original designs built from layouts x decorations x palettes.
   render(doc, ctx) returns the HTML of an A4 page (794 px wide) used for both preview and PDF. */
(function () {
  'use strict';
  var C = window.InvoiceCore;
  var W = 794, H = 1123;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }

  // ---------- Palettes [primary, secondary, accent] ----------
  var PAL = {
    ink: ['#1F2937', '#6B7280', '#111827'], navy: ['#1E3A8A', '#3B82F6', '#F59E0B'], indigo: ['#3730A3', '#6366F1', '#22D3EE'],
    royal: ['#1D4ED8', '#60A5FA', '#FBBF24'], teal: ['#0F766E', '#14B8A6', '#F97316'], emerald: ['#047857', '#34D399', '#FBBF24'],
    forest: ['#14532D', '#4D7C0F', '#CA8A04'], crimson: ['#9F1239', '#E11D48', '#FDA4AF'], red: ['#B91C1C', '#EF4444', '#1F2937'],
    orange: ['#C2410C', '#FB923C', '#1E293B'], amber: ['#B45309', '#F59E0B', '#1F2937'], gold: ['#854D0E', '#EAB308', '#111827'],
    purple: ['#6B21A8', '#A855F7', '#F472B6'], violet: ['#5B21B6', '#8B5CF6', '#2DD4BF'], magenta: ['#A21CAF', '#E879F9', '#4C1D95'],
    pink: ['#BE185D', '#F472B6', '#7C3AED'], sky: ['#0369A1', '#38BDF8', '#F43F5E'], cyan: ['#0E7490', '#22D3EE', '#1E3A8A'],
    slate: ['#334155', '#64748B', '#0EA5E9'], charcoal: ['#18181B', '#3F3F46', '#FACC15'], graphite: ['#27272A', '#52525B', '#EF4444'],
    brown: ['#78350F', '#B45309', '#FDE68A'], coffee: ['#44403C', '#A8A29E', '#D97706'], olive: ['#3F6212', '#84CC16', '#365314'],
    mint: ['#0D9488', '#5EEAD4', '#0F172A'], coral: ['#E11D48', '#FB7185', '#FDBA74'], lime: ['#15803D', '#A3E635', '#0F172A'],
    ocean: ['#1E40AF', '#06B6D4', '#A7F3D0'], sunset: ['#DB2777', '#F97316', '#FDE047'], berry: ['#86198F', '#DB2777', '#FBCFE8'],
    steel: ['#475569', '#94A3B8', '#2563EB'], wine: ['#7F1D1D', '#B91C1C', '#FCA5A5'], plum: ['#581C87', '#9333EA', '#FDE68A']
  };

  // ---------- Decorations (inline SVG; html2canvas renders inline SVG) ----------
  function svg(inner, h) {
    return '<svg class="deco" width="' + W + '" height="' + (h || H) + '" viewBox="0 0 ' + W + ' ' + (h || H) + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }
  function svgB(inner) {
    return '<svg class="deco decob" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }
  function grad(id, a, b, x2, y2) {
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 1 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>';
  }
  var DECO = {
    none: function () { return ''; },
    topbar: function (p, s) { return svg('<rect width="794" height="10" fill="' + p + '"/><rect y="10" width="794" height="4" fill="' + s + '"/>', 20); },
    frame: function () { return ''; },
    side: function () { return ''; },
    band: function (p, s, a) { return svg('<rect width="794" height="190" fill="' + p + '"/><rect y="190" width="794" height="8" fill="' + a + '"/>', 200); },
    darkhead: function (p, s, a) { return svg('<rect width="794" height="190" fill="' + p + '"/><polygon points="520,0 794,0 794,190 440,190" fill="' + s + '" opacity=".55"/><polygon points="600,0 794,0 794,190 560,190" fill="' + a + '" opacity=".35"/>', 200); },
    gradband: function (p, s) { return svg(grad('gb', p, s, 1, 0) + '<rect width="794" height="190" fill="url(#gb)"/>', 200); },
    split: function (p, s) { return svg('<rect width="794" height="190" fill="' + s + '"/><polygon points="0,0 470,0 400,190 0,190" fill="' + p + '"/>', 200); },
    ribbon: function (p, s, a) { return svg('<rect width="794" height="8" fill="' + p + '"/><polygon points="470,40 794,40 794,118 440,118 470,79" fill="' + p + '"/><polygon points="470,40 794,40 794,46 470,46" fill="' + a + '"/>', 130); },
    wave: function (p, s) {
      return svg(grad('wv', p, s, 1, 0) + '<path d="M0 0H794V150C650 210 520 110 380 150C240 190 120 120 0 165Z" fill="url(#wv)"/>', 220) +
        svgB('<path d="M0 1123H794V1060C680 1020 560 1090 420 1060C280 1030 150 1100 0 1065Z" fill="' + p + '" opacity=".9"/>');
    },
    diag: function (p, s, a) {
      return svg('<polygon points="520,0 794,0 794,250" fill="' + p + '"/><polygon points="620,0 794,0 794,140" fill="' + s + '"/><polygon points="700,0 794,0 794,70" fill="' + a + '"/>', 260) +
        svgB('<polygon points="0,1123 0,930 230,1123" fill="' + p + '"/><polygon points="0,1123 0,1010 120,1123" fill="' + s + '"/>');
    },
    corners: function (p, s, a) {
      return svg('<polygon points="0,0 240,0 0,160" fill="' + p + '"/><polygon points="0,0 140,0 0,95" fill="' + s + '"/>', 170) +
        svgB('<polygon points="794,1123 794,960 560,1123" fill="' + p + '"/><polygon points="794,1123 794,1040 680,1123" fill="' + a + '"/>');
    },
    circles: function (p, s, a) {
      return svg('<circle cx="760" cy="-20" r="190" fill="' + p + '" opacity=".95"/><circle cx="610" cy="40" r="95" fill="' + s + '" opacity=".75"/><circle cx="720" cy="190" r="48" fill="' + a + '" opacity=".8"/>', 250) +
        svgB('<circle cx="-30" cy="1140" r="150" fill="' + s + '" opacity=".6"/>');
    },
    blob: function (p, s, a) {
      return svg('<defs><radialGradient id="bl1"><stop offset="0" stop-color="' + s + '" stop-opacity=".55"/><stop offset="1" stop-color="' + s + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="bl2"><stop offset="0" stop-color="' + a + '" stop-opacity=".45"/><stop offset="1" stop-color="' + a + '" stop-opacity="0"/></radialGradient></defs>' +
        '<path d="M520 0H794V230C740 260 650 250 600 200C540 140 470 80 520 0Z" fill="' + p + '"/>' +
        '<circle cx="620" cy="80" r="260" fill="url(#bl1)"/>', 345) +
        svgB('<defs><radialGradient id="bl2"><stop offset="0" stop-color="' + a + '" stop-opacity=".45"/><stop offset="1" stop-color="' + a + '" stop-opacity="0"/></radialGradient></defs><circle cx="90" cy="1060" r="230" fill="url(#bl2)"/>');
    },
    mesh: function (p, s, a) {
      return svg('<rect width="794" height="190" fill="' + p + '"/>' +
        '<polygon points="380,0 560,0 470,190" fill="' + s + '" opacity=".5"/><polygon points="560,0 700,190 470,190" fill="' + s + '" opacity=".25"/>' +
        '<polygon points="560,0 794,0 700,190" fill="' + a + '" opacity=".35"/><polygon points="700,190 794,0 794,190" fill="' + s + '" opacity=".45"/>' +
        '<polygon points="260,190 380,0 470,190" fill="#000" opacity=".12"/>', 200);
    },
    stripes: function (p, s, a) {
      var st = '';
      for (var i = 0; i < 10; i++) st += '<polygon points="' + (430 + i * 40) + ',0 ' + (450 + i * 40) + ',0 ' + (370 + i * 40) + ',190 ' + (350 + i * 40) + ',190" fill="' + (i % 2 ? s : a) + '" opacity=".55"/>';
      return svg('<rect width="794" height="190" fill="' + p + '"/>' + st, 200);
    },
    chevron: function (p, s, a) {
      return svg('<rect width="794" height="12" fill="' + p + '"/>', 12) +
        svgB('<polygon points="0,1060 397,1010 794,1060 794,1123 0,1123" fill="' + p + '"/><polygon points="0,1085 397,1040 794,1085 794,1123 0,1123" fill="' + s + '"/><polygon points="0,1105 397,1068 794,1105 794,1123 0,1123" fill="' + a + '"/>');
    },
    hex: function (p, s, a) {
      var h = '', cols = [p, s, a, p, s];
      var pts = function (cx, cy, r) { var o = []; for (var k = 0; k < 6; k++) { var an = Math.PI / 3 * k + Math.PI / 6; o.push((cx + r * Math.cos(an)).toFixed(1) + ',' + (cy + r * Math.sin(an)).toFixed(1)); } return o.join(' '); };
      [[700, 40], [752, 70], [700, 100], [648, 70], [752, 130], [600, 40]].forEach(function (c, i) { h += '<polygon points="' + pts(c[0], c[1], 32) + '" fill="' + cols[i % 5] + '" opacity="' + (0.95 - i * 0.12) + '"/>'; });
      return svg(h, 170) + svgB('<rect y="1113" width="794" height="10" fill="' + p + '"/>');
    },
    arc: function (p, s, a) {
      return svg('<path d="M0 0H360C360 160 220 230 0 230Z" fill="' + p + '"/><path d="M0 0H250C250 110 150 160 0 160Z" fill="' + s + '" opacity=".8"/>', 240) +
        svgB('<path d="M794 1123H560C560 1010 650 960 794 960Z" fill="' + a + '" opacity=".85"/>');
    },
    dots: function (p, s) {
      var d = '';
      for (var y = 0; y < 8; y++) for (var x = 0; x < 10; x++) d += '<circle cx="' + (560 + x * 24) + '" cy="' + (20 + y * 22) + '" r="3" fill="' + (y % 2 ? s : p) + '" opacity=".55"/>';
      return svg(d, 200);
    },
    bars: function (p, s, a) {
      return svg('<rect x="0" y="40" width="300" height="16" fill="' + p + '"/><rect x="0" y="62" width="200" height="8" fill="' + s + '"/><rect x="0" y="76" width="120" height="8" fill="' + a + '"/>', 90) +
        svgB('<rect x="494" y="1080" width="300" height="16" fill="' + p + '"/><rect x="594" y="1102" width="200" height="8" fill="' + s + '"/>');
    },
    gradside: function (p, s, a) { return svg('<circle cx="61" cy="120" r="34" fill="' + a + '"/>', 160); }
  };
  // Header text sits on the colored shape for these decorations
  var ON_COLOR = { band: 1, darkhead: 1, gradband: 1, split: 1, mesh: 1, stripes: 1, wave: 1 };

  // ---------- Template catalogue ----------
  // [id, category, layout, deco, palette, font, table, pro?]
  var DEF = [
    // Simple
    ['s01', 'simple', 'L', 'none', 'ink', 'sans', 'line', 0], ['s02', 'simple', 'L', 'topbar', 'royal', 'sans', 'solid', 0],
    ['s03', 'simple', 'R', 'none', 'teal', 'sans', 'stripe', 0], ['s04', 'simple', 'L', 'topbar', 'crimson', 'sans', 'line', 0],
    ['s05', 'simple', 'R', 'bars', 'emerald', 'sans', 'solid', 1], ['s06', 'simple', 'L', 'none', 'slate', 'mono', 'grid', 1],
    ['s07', 'simple', 'L', 'topbar', 'violet', 'sans', 'stripe', 1], ['s08', 'simple', 'R', 'none', 'orange', 'sans', 'line', 1],
    ['s09', 'simple', 'L', 'dots', 'sky', 'sans', 'solid', 1], ['s10', 'simple', 'R', 'topbar', 'charcoal', 'sans', 'grid', 1],
    ['s11', 'simple', 'L', 'none', 'forest', 'serif', 'line', 1], ['s12', 'simple', 'L', 'bars', 'pink', 'sans', 'stripe', 1],
    ['s13', 'simple', 'R', 'topbar', 'cyan', 'sans', 'solid', 1], ['s14', 'simple', 'L', 'none', 'amber', 'sans', 'stripe', 1],
    ['s15', 'simple', 'R', 'dots', 'steel', 'mono', 'line', 1],
    // Classic
    ['c01', 'classic', 'C', 'frame', 'navy', 'serif', 'line', 0], ['c02', 'classic', 'C', 'topbar', 'wine', 'serif', 'grid', 0],
    ['c03', 'classic', 'L', 'side', 'forest', 'serif', 'stripe', 0], ['c04', 'classic', 'C', 'frame', 'brown', 'serif', 'solid', 1],
    ['c05', 'classic', 'L', 'frame', 'ink', 'serif', 'grid', 1], ['c06', 'classic', 'C', 'side', 'plum', 'serif', 'line', 1],
    ['c07', 'classic', 'R', 'frame', 'gold', 'serif', 'stripe', 1], ['c08', 'classic', 'C', 'topbar', 'teal', 'serif', 'solid', 1],
    ['c09', 'classic', 'L', 'side', 'coffee', 'serif', 'grid', 1], ['c10', 'classic', 'C', 'frame', 'slate', 'serif', 'stripe', 1],
    ['c11', 'classic', 'R', 'side', 'red', 'serif', 'line', 1], ['c12', 'classic', 'C', 'frame', 'olive', 'serif', 'solid', 1],
    ['c13', 'classic', 'L', 'topbar', 'navy', 'mono', 'grid', 1], ['c14', 'classic', 'C', 'side', 'indigo', 'serif', 'stripe', 1],
    ['c15', 'classic', 'R', 'frame', 'crimson', 'serif', 'solid', 1],
    // Professional
    ['p01', 'professional', 'H', 'band', 'navy', 'sans', 'solid', 0], ['p02', 'professional', 'H', 'darkhead', 'charcoal', 'sans', 'solid', 0],
    ['p03', 'professional', 'H', 'split', 'teal', 'sans', 'stripe', 0], ['p04', 'professional', 'L', 'ribbon', 'indigo', 'sans', 'solid', 1],
    ['p05', 'professional', 'H', 'band', 'graphite', 'sans', 'stripe', 1], ['p06', 'professional', 'H', 'darkhead', 'navy', 'sans', 'solid', 1],
    ['p07', 'professional', 'H', 'split', 'crimson', 'sans', 'solid', 1], ['p08', 'professional', 'L', 'ribbon', 'emerald', 'sans', 'stripe', 1],
    ['p09', 'professional', 'H', 'band', 'slate', 'sans', 'grid', 1], ['p10', 'professional', 'H', 'darkhead', 'brown', 'sans', 'solid', 1],
    ['p11', 'professional', 'H', 'split', 'royal', 'sans', 'stripe', 1], ['p12', 'professional', 'L', 'ribbon', 'charcoal', 'sans', 'solid', 1],
    ['p13', 'professional', 'H', 'band', 'forest', 'sans', 'solid', 1], ['p14', 'professional', 'H', 'darkhead', 'wine', 'sans', 'stripe', 1],
    ['p15', 'professional', 'H', 'split', 'amber', 'sans', 'solid', 1], ['p16', 'professional', 'L', 'ribbon', 'steel', 'sans', 'grid', 1],
    ['p17', 'professional', 'H', 'band', 'purple', 'sans', 'stripe', 1], ['p18', 'professional', 'H', 'darkhead', 'cyan', 'sans', 'solid', 1],
    ['p19', 'professional', 'H', 'split', 'graphite', 'sans', 'solid', 1], ['p20', 'professional', 'H', 'band', 'teal', 'serif', 'solid', 1],
    // Colorful
    ['k01', 'colorful', 'H', 'gradband', 'ocean', 'sans', 'solid', 0], ['k02', 'colorful', 'L', 'circles', 'sunset', 'sans', 'solid', 1],
    ['k03', 'colorful', 'L', 'blob', 'violet', 'sans', 'stripe', 1], ['k04', 'colorful', 'H', 'gradband', 'berry', 'sans', 'solid', 1],
    ['k05', 'colorful', 'L', 'circles', 'mint', 'sans', 'stripe', 1], ['k06', 'colorful', 'L', 'wave', 'coral', 'sans', 'solid', 1],
    ['k07', 'colorful', 'H', 'gradband', 'sunset', 'sans', 'stripe', 1], ['k08', 'colorful', 'L', 'blob', 'sky', 'sans', 'solid', 1],
    ['k09', 'colorful', 'L', 'circles', 'magenta', 'sans', 'solid', 1], ['k10', 'colorful', 'L', 'wave', 'lime', 'sans', 'stripe', 1],
    ['k11', 'colorful', 'H', 'gradband', 'emerald', 'sans', 'solid', 1], ['k12', 'colorful', 'L', 'blob', 'orange', 'sans', 'stripe', 1],
    ['k13', 'colorful', 'L', 'circles', 'pink', 'sans', 'solid', 1], ['k14', 'colorful', 'L', 'wave', 'indigo', 'sans', 'solid', 1],
    ['k15', 'colorful', 'H', 'gradband', 'plum', 'sans', 'stripe', 1], ['k16', 'colorful', 'L', 'blob', 'teal', 'sans', 'solid', 1],
    ['k17', 'colorful', 'L', 'circles', 'amber', 'sans', 'stripe', 1], ['k18', 'colorful', 'L', 'wave', 'crimson', 'sans', 'solid', 1],
    ['k19', 'colorful', 'H', 'gradband', 'cyan', 'sans', 'solid', 1], ['k20', 'colorful', 'L', 'blob', 'purple', 'sans', 'solid', 1],
    // Geometric
    ['g01', 'geometric', 'L', 'diag', 'navy', 'sans', 'solid', 0], ['g02', 'geometric', 'H', 'mesh', 'indigo', 'sans', 'solid', 1],
    ['g03', 'geometric', 'L', 'corners', 'teal', 'sans', 'stripe', 1], ['g04', 'geometric', 'H', 'stripes', 'charcoal', 'sans', 'solid', 1],
    ['g05', 'geometric', 'L', 'hex', 'emerald', 'sans', 'solid', 1], ['g06', 'geometric', 'L', 'chevron', 'royal', 'sans', 'stripe', 1],
    ['g07', 'geometric', 'L', 'diag', 'crimson', 'sans', 'solid', 1], ['g08', 'geometric', 'H', 'mesh', 'teal', 'sans', 'stripe', 1],
    ['g09', 'geometric', 'L', 'corners', 'orange', 'sans', 'solid', 1], ['g10', 'geometric', 'H', 'stripes', 'navy', 'sans', 'stripe', 1],
    ['g11', 'geometric', 'L', 'hex', 'purple', 'sans', 'solid', 1], ['g12', 'geometric', 'L', 'chevron', 'forest', 'sans', 'solid', 1],
    ['g13', 'geometric', 'L', 'diag', 'amber', 'sans', 'stripe', 1], ['g14', 'geometric', 'H', 'mesh', 'wine', 'sans', 'solid', 1],
    ['g15', 'geometric', 'L', 'corners', 'violet', 'sans', 'solid', 1], ['g16', 'geometric', 'H', 'stripes', 'emerald', 'sans', 'solid', 1],
    ['g17', 'geometric', 'L', 'hex', 'sky', 'sans', 'stripe', 1], ['g18', 'geometric', 'L', 'chevron', 'graphite', 'sans', 'solid', 1],
    ['g19', 'geometric', 'L', 'diag', 'mint', 'sans', 'solid', 1], ['g20', 'geometric', 'H', 'mesh', 'slate', 'sans', 'stripe', 1],
    // Creative
    ['r01', 'creative', 'L', 'arc', 'coral', 'sans', 'solid', 1], ['r02', 'creative', 'L', 'gradside', 'violet', 'sans', 'stripe', 1],
    ['r03', 'creative', 'L', 'wave', 'ocean', 'serif', 'solid', 1], ['r04', 'creative', 'L', 'arc', 'teal', 'sans', 'stripe', 1],
    ['r05', 'creative', 'L', 'blob', 'berry', 'serif', 'solid', 1], ['r06', 'creative', 'L', 'gradside', 'sunset', 'sans', 'solid', 1],
    ['r07', 'creative', 'L', 'dots', 'plum', 'mono', 'stripe', 1], ['r08', 'creative', 'L', 'arc', 'navy', 'serif', 'solid', 1],
    ['r09', 'creative', 'L', 'wave', 'magenta', 'sans', 'stripe', 1], ['r10', 'creative', 'L', 'gradside', 'emerald', 'sans', 'solid', 1],
    ['r11', 'creative', 'L', 'blob', 'gold', 'serif', 'solid', 1], ['r12', 'creative', 'L', 'arc', 'purple', 'sans', 'solid', 1],
    ['r13', 'creative', 'L', 'dots', 'coral', 'sans', 'stripe', 1], ['r14', 'creative', 'L', 'wave', 'forest', 'serif', 'solid', 1],
    ['r15', 'creative', 'L', 'gradside', 'ocean', 'sans', 'stripe', 1]
  ];
  var RECOMMEND = ['p01', 'g01', 'k01', 'p02', 's02', 'c01', 'g02', 'k02', 'p03', 'r01', 'g04', 'k06', 'p04', 'r02', 'g05', 'k04'];
  var CATS = [['recommend', 'Recommend'], ['simple', 'Simple'], ['classic', 'Classic'], ['professional', 'Professional'],
              ['colorful', 'Colorful'], ['geometric', 'Geometric'], ['creative', 'Creative']];

  var LIST = DEF.map(function (d) {
    var pal = PAL[d[4]];
    return { id: d[0], cat: d[1], layout: d[2], deco: d[3], palette: d[4], p: pal[0], s: pal[1], a: pal[2], font: d[5], table: d[6], pro: !!d[7] };
  });
  var BY_ID = {}; LIST.forEach(function (t) { BY_ID[t.id] = t; });

  function list(cat) {
    if (cat === 'recommend') return RECOMMEND.map(function (id) { return BY_ID[id]; });
    if (!cat || cat === 'all') return LIST;
    return LIST.filter(function (t) { return t.cat === cat; });
  }
  function get(id) { return BY_ID[id] || BY_ID.s02; }

  // ---------- Colour options for customise ----------
  var COLORS = ['#1E3A8A', '#1D4ED8', '#0369A1', '#0E7490', '#0F766E', '#047857', '#15803D', '#3F6212', '#854D0E', '#B45309',
                '#C2410C', '#B91C1C', '#9F1239', '#BE185D', '#A21CAF', '#6B21A8', '#5B21B6', '#3730A3', '#334155', '#18181B'];

  function shade(hex, amt) { // amt -1..1: darker..lighter
    var n = parseInt(String(hex).replace('#', ''), 16); if (!isFinite(n)) return hex;
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var f = function (c) { return Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt); };
    return '#' + [f(r), f(g), f(b)].map(function (c) { return ('0' + Math.max(0, Math.min(255, c)).toString(16)).slice(-2); }).join('');
  }

  // ---------- Page shading (background patterns) ----------
  var SHADING = [['none', 'None'], ['tint', 'Soft tint'], ['dots', 'Dots'], ['grid', 'Grid'], ['lines', 'Lines'],
                 ['waves', 'Waves'], ['marble', 'Marble'], ['triangles', 'Triangles'], ['circles', 'Circles']];
  function shadingSVG(kind, p, s) {
    var t = '';
    switch (kind) {
      case 'tint': return '<div class="shade" style="background:' + shade(p, 0.94) + '"></div>';
      case 'dots':
        for (var y = 12; y < H; y += 26) for (var x = 12; x < W; x += 26) t += '<circle cx="' + x + '" cy="' + y + '" r="1.6"/>';
        return svg('<g fill="' + p + '" opacity=".13">' + t + '</g>').replace('class="deco"', 'class="deco shade"');
      case 'grid':
        for (var gx = 0; gx < W; gx += 30) t += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + H + '"/>';
        for (var gy = 0; gy < H; gy += 30) t += '<line x1="0" y1="' + gy + '" x2="' + W + '" y2="' + gy + '"/>';
        return svg('<g stroke="' + p + '" stroke-width="1" opacity=".08">' + t + '</g>').replace('class="deco"', 'class="deco shade"');
      case 'lines':
        for (var l = -H; l < W; l += 22) t += '<line x1="' + l + '" y1="' + H + '" x2="' + (l + H) + '" y2="0"/>';
        return svg('<g stroke="' + p + '" stroke-width="1.2" opacity=".07">' + t + '</g>').replace('class="deco"', 'class="deco shade"');
      case 'waves':
        for (var wy = 40; wy < H; wy += 60) t += '<path d="M0 ' + wy + ' Q 100 ' + (wy - 20) + ' 200 ' + wy + ' T 400 ' + wy + ' T 600 ' + wy + ' T 800 ' + wy + '"/>';
        return svg('<g fill="none" stroke="' + s + '" stroke-width="2" opacity=".12">' + t + '</g>').replace('class="deco"', 'class="deco shade"');
      case 'marble':
        return svg('<defs><radialGradient id="m1"><stop offset="0" stop-color="' + s + '" stop-opacity=".22"/><stop offset="1" stop-color="' + s + '" stop-opacity="0"/></radialGradient>' +
          '<radialGradient id="m2"><stop offset="0" stop-color="' + p + '" stop-opacity=".16"/><stop offset="1" stop-color="' + p + '" stop-opacity="0"/></radialGradient></defs>' +
          '<ellipse cx="620" cy="420" rx="380" ry="260" fill="url(#m1)"/><ellipse cx="160" cy="760" rx="340" ry="240" fill="url(#m2)"/><ellipse cx="520" cy="980" rx="300" ry="160" fill="url(#m1)"/>').replace('class="deco"', 'class="deco shade"');
      case 'triangles':
        for (var ty = 0; ty < H; ty += 70) for (var tx = (ty / 70) % 2 ? 35 : 0; tx < W; tx += 70) t += '<polygon points="' + tx + ',' + (ty + 60) + ' ' + (tx + 30) + ',' + ty + ' ' + (tx + 60) + ',' + (ty + 60) + '"/>';
        return svg('<g fill="none" stroke="' + p + '" opacity=".07">' + t + '</g>').replace('class="deco"', 'class="deco shade"');
      case 'circles':
        return svg('<g fill="none" stroke="' + s + '" opacity=".12" stroke-width="2"><circle cx="680" cy="520" r="120"/><circle cx="680" cy="520" r="180"/><circle cx="680" cy="520" r="240"/><circle cx="120" cy="900" r="90"/><circle cx="120" cy="900" r="150"/></g>').replace('class="deco"', 'class="deco shade"');
      default: return '';
    }
  }

  var FONTS = { sans: "'Roboto','Segoe UI',Arial,sans-serif", serif: "Georgia,'Noto Serif','Times New Roman',serif", mono: "'Courier New','Roboto Mono',monospace" };
  var SIZE = { S: 0.86, M: 1, L: 1.14, XL: 1.3 };

  // ---------- Sample document for previews ----------
  function sample(currency) {
    return {
      type: 'invoice', number: 'INV0001', date: '2026-12-15', dueDate: '2026-12-29', terms: 'net15', po: 'PO-1024', currency: currency || 'USD',
      client: { name: 'Northwind Traders', address: '12 King Street, London', phone: '+44 20 7123 4567', email: 'billing@northwind.co.uk' },
      items: [{ name: 'Brand identity design', desc: 'Logo, colours, typography', qty: 1, rate: 1200, taxRate: 5 },
              { name: 'Website pages', qty: 5, unit: 'pages', rate: 180, taxRate: 5 },
              { name: 'Social media kit', qty: 12, unit: 'posts', rate: 25, discType: 'percent', discValue: 10 }],
      discountType: 'percent', discountValue: 5, taxes: [], shipping: 0, payments: [{ amount: 500, date: '2026-12-15' }],
      notes: 'Thank you for your business.', terms_text: 'Payment due within 15 days. Late payments may incur a 1.5% monthly fee.'
    };
  }
  var SAMPLE_BIZ = { name: 'Bright Studio', address: '221 Market Street, San Francisco, CA', phone: '+1 415 555 0199', email: 'hello@brightstudio.co', website: 'brightstudio.co', taxId: '' };

  /* ctx: { business, style:{templateId,color,shading,font,sizes:{title,info,party},show:{logo,signature,stamp}},
            signature (dataURL), paymentMethods:[{label,details}], premium, dateFmt, sample:true } */
  function render(doc, ctx) {
    ctx = ctx || {};
    var st = ctx.style || {};
    var tpl = get(st.templateId || doc.templateId);
    var p = st.color || tpl.p;
    var s = st.color ? shade(st.color, 0.35) : tpl.s;
    var a = st.color ? (tpl.a) : tpl.a;
    var font = FONTS[st.font || tpl.font] || FONTS.sans;
    var sz = st.sizes || {};
    var kT = SIZE[sz.title || 'M'], kI = SIZE[sz.info || 'M'], kP = SIZE[sz.party || 'M'];
    var show = Object.assign({ logo: true, signature: true, stamp: true, footer: true }, st.show || {});
    var biz = ctx.business || SAMPLE_BIZ;
    var df = ctx.dateFmt || 'ymd';
    var t = C.calcTotals(doc);
    var cur = doc.currency;
    var m = function (v) { return C.formatMoney(v, cur); };
    var onColor = !!ON_COLOR[tpl.deco];
    var title = { invoice: 'INVOICE', estimate: 'ESTIMATE', receipt: 'RECEIPT' }[doc.type] || 'INVOICE';
    var status = C.displayStatus(doc);
    var anyTax = (doc.items || []).some(function (it) { return C.num(it.taxRate); });
    var anyDisc = (doc.items || []).some(function (it) { return it.discType && C.num(it.discValue); });

    var vars = '--p:' + p + ';--s:' + s + ';--a:' + a + ';--pl:' + shade(p, 0.9) + ';--pd:' + shade(p, -0.25) + ';font-family:' + font + ';' +
      '--kt:' + kT + ';--ki:' + kI + ';--kp:' + kP + ';';
    var h = '<div class="inv L-' + tpl.layout + ' D-' + tpl.deco + ' T-' + tpl.table + (onColor ? ' oncolor' : '') + '" style="' + vars + '">';
    h += shadingSVG(st.shading, p, s);
    h += (DECO[tpl.deco] || DECO.none)(p, s, a);

    // Header
    var logo = show.logo && biz.logo ? '<img class="logo" src="' + biz.logo + '" alt="">' : '';
    var bizLines = [biz.address, biz.phone, biz.email, biz.website, biz.taxId ? 'Tax ID: ' + biz.taxId : ''].filter(Boolean).map(esc).join('<br>');
    var bizBlock = '<div class="biz">' + logo + '<div class="bizname">' + esc(biz.name || 'Your Business') + '</div><div class="bizinfo">' + bizLines + '</div></div>';
    var titleBlock = '<div class="ttl">' + title + '</div>';
    h += '<div class="head">' + (tpl.layout === 'R' ? titleBlock + bizBlock : (tpl.layout === 'C' ? titleBlock + bizBlock : bizBlock + titleBlock)) + '</div>';

    // Parties + meta
    var cl = doc.client || {};
    var metaRows = [[doc.type === 'estimate' ? 'Estimate #' : (doc.type === 'receipt' ? 'Receipt #' : 'Invoice #'), doc.number], ['Date', C.formatDate(doc.date, df)]];
    if (doc.type === 'invoice') metaRows.push(['Due date', doc.terms === 'receipt' ? 'On receipt' : C.formatDate(doc.dueDate, df)]);
    if (doc.type === 'estimate' && doc.dueDate) metaRows.push(['Valid until', C.formatDate(doc.dueDate, df)]);
    if (doc.po) metaRows.push(['P.O. #', doc.po]);
    if (doc.type === 'receipt' && doc.paymentMethod) metaRows.push(['Paid by', doc.paymentMethod]);
    h += '<div class="parties"><div class="billto"><div class="lbl">' + (doc.type === 'receipt' ? 'Received from' : 'Bill to') + '</div>' +
      '<div class="clname">' + esc(cl.name || '—') + '</div><div class="clinfo">' + [cl.address, cl.phone, cl.email].filter(Boolean).map(esc).join('<br>') + '</div></div>' +
      '<table class="meta">' + metaRows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table></div>';

    // Items
    h += '<table class="items"><thead><tr><th class="c-no">#</th><th class="c-desc">Description</th><th class="c-qty">Qty</th><th class="c-rate">Price</th>' +
      (anyDisc ? '<th class="c-disc">Disc.</th>' : '') + (anyTax ? '<th class="c-tax">Tax</th>' : '') + '<th class="c-amt">Amount</th></tr></thead><tbody>';
    (doc.items || []).forEach(function (it, i) {
      var ld = t.lineDetail[i];
      var name = it.name || it.desc || 'Item';
      var desc = it.name && it.desc ? '<div class="idesc">' + nl(it.desc) + '</div>' : '';
      h += '<tr><td class="c-no">' + (i + 1) + '</td><td class="c-desc"><div class="iname">' + esc(name) + '</div>' + desc + '</td>' +
        '<td class="c-qty">' + C.num(it.qty) + (it.unit ? ' <span class="unit">' + esc(it.unit) + '</span>' : '') + '</td>' +
        '<td class="c-rate">' + m(it.rate) + '</td>' +
        (anyDisc ? '<td class="c-disc">' + (ld.discount ? '-' + m(ld.discount) : '') + '</td>' : '') +
        (anyTax ? '<td class="c-tax">' + (C.num(it.taxRate) ? C.num(it.taxRate) + '%' : '') + '</td>' : '') +
        '<td class="c-amt">' + m(ld.net) + '</td></tr>';
    });
    h += '</tbody></table>';

    // Payment info + totals
    var pms = (ctx.paymentMethods || []).filter(Boolean);
    var payHtml = '';
    if (pms.length && doc.type !== 'estimate') {
      payHtml = '<div class="paybox"><div class="lbl">Payment method</div>' + pms.map(function (pm) {
        return '<div class="pm"><b>' + esc(pm.label) + '</b><div>' + nl(pm.details) + '</div></div>';
      }).join('') + '</div>';
    }
    var rows = '<div class="tr"><span>Subtotal</span><span>' + m(t.subtotal) + '</span></div>';
    if (t.discount) rows += '<div class="tr"><span>Discount' + (doc.discountType === 'percent' ? ' (' + C.num(doc.discountValue) + '%)' : '') + '</span><span>-' + m(t.discount) + '</span></div>';
    if (t.itemTax) rows += '<div class="tr"><span>Tax</span><span>' + m(t.itemTax) + '</span></div>';
    t.taxLines.forEach(function (x) { rows += '<div class="tr"><span>' + esc(x.name) + ' (' + x.rate + '%)</span><span>' + m(x.amount) + '</span></div>'; });
    if (t.shipping) rows += '<div class="tr"><span>Shipping</span><span>' + m(t.shipping) + '</span></div>';
    rows += '<div class="tr total"><span>Total</span><span>' + m(t.total) + '</span></div>';
    if (doc.type === 'invoice') {
      if (t.paid) rows += '<div class="tr"><span>Paid</span><span>' + m(t.paid) + '</span></div>';
      rows += '<div class="tr due"><span>Balance due</span><span>' + m(t.balance) + '</span></div>';
    }
    var stampHtml = (show.stamp && status === 'paid' && doc.type !== 'estimate') ? '<div class="stamp">PAID' + (doc.paidDate ? '<small>' + esc(C.formatDate(doc.paidDate, df)) + '</small>' : '') + '</div>' : '';
    h += '<div class="lower">' + (payHtml || '<div></div>') + stampHtml + '<div class="totals">' + rows + '</div></div>';

    // Notes + signature
    var termsText = doc.terms_text || '';
    var notes = (doc.notes ? '<div class="lbl">Notes</div><div class="ntext">' + nl(doc.notes) + '</div>' : '') +
                (termsText ? '<div class="lbl">Terms</div><div class="ntext">' + nl(termsText) + '</div>' : '');
    var sig = '';
    if (show.signature && ctx.signature) sig = '<div class="sig"><img src="' + ctx.signature + '" alt=""><div class="sigline"></div><div class="signame">' + esc(ctx.signatureName || 'Authorised signature') + '</div></div>';
    else if (ctx.sample && show.signature) sig = '<div class="sig"><svg width="170" height="60" viewBox="0 0 170 60"><path d="M8 40 C 25 5, 35 60, 50 30 S 75 10, 80 38 S 110 50, 120 20 S 150 40, 162 28" fill="none" stroke="#1F2937" stroke-width="2.4" stroke-linecap="round"/></svg><div class="sigline"></div><div class="signame">Authorised signature</div></div>';
    if (notes || sig) h += '<div class="bottom"><div class="notes">' + notes + '</div>' + sig + '</div>';

    // Paid stamp
    if (show.footer) h += '<div class="thanks">Thank you for your business!</div>';
    if (!ctx.premium && !ctx.sample) h += '<div class="madewith">Made with Invoice Maker</div>';
    h += '</div>';

    // Attachments as extra pages
    (ctx.attachments || []).forEach(function (src) {
      h += '<div class="inv attach-page"><img src="' + src + '" alt=""></div>';
    });
    return h;
  }

  window.Templates = { W: W, H: H, LIST: LIST, CATS: CATS, COLORS: COLORS, SHADING: SHADING, FONTS: FONTS,
                       list: list, get: get, render: render, sample: sample, SAMPLE_BIZ: SAMPLE_BIZ, shade: shade };
})();
