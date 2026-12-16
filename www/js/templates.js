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
    wood: function (p) {
      var g = '';
      for (var i = 0; i < 26; i++) { var y = 4 + i * 7.5; g += '<path d="M0 ' + y + ' C 200 ' + (y - 6 + (i % 3) * 4) + ', 420 ' + (y + 8 - (i % 4) * 3) + ', 794 ' + (y - 2) + '" stroke="#000" stroke-opacity="' + (0.05 + (i % 5) * 0.03) + '" stroke-width="' + (1 + i % 3) + '" fill="none"/>'; }
      return svg('<defs><filter id="wdf"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.18" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.08  0 0 0 .55 0"/></filter></defs>' +
        '<rect width="794" height="190" fill="#8B5A2B"/><rect width="794" height="190" filter="url(#wdf)"/>' + g + '<rect y="186" width="794" height="6" fill="' + p + '"/>', 200);
    },
    brick: function (p) {
      var b = '';
      for (var r = 0; r < 7; r++) for (var c = -1; c < 13; c++) { var x = c * 66 + (r % 2 ? 33 : 0), y = r * 27; b += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="62" height="23" rx="2" fill="' + ['#9A3B2E', '#A8452F', '#8C3326', '#B0503A'][(r * 3 + c + 8) % 4] + '"/>'; }
      return svg('<rect width="794" height="190" fill="#D9C7B8"/>' + b + '<rect width="794" height="190" fill="#000" opacity=".25"/><rect y="186" width="794" height="6" fill="' + p + '"/>', 200);
    },
    marble: function (p, s) {
      return svg('<defs><filter id="mbf"><feTurbulence type="turbulence" baseFrequency="0.006 0.012" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.62  0 0 0 0 0.68  0 0 0 -2.6 1.5"/></filter></defs>' +
        '<rect width="794" height="230" fill="#F7F8FA"/><rect width="794" height="230" filter="url(#mbf)" opacity=".8"/><rect y="226" width="794" height="4" fill="' + p + '"/>', 232);
    },
    watercolor: function (p, s, a) {
      return svg('<defs><filter id="wcf" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="11"/><feDisplacementMap in="SourceGraphic" scale="60"/><feGaussianBlur stdDeviation="6"/></filter></defs>' +
        '<g filter="url(#wcf)" opacity=".55"><ellipse cx="640" cy="40" rx="230" ry="120" fill="' + s + '"/><ellipse cx="760" cy="150" rx="140" ry="90" fill="' + a + '"/><ellipse cx="480" cy="-10" rx="160" ry="80" fill="' + p + '"/></g>', 300) +
        svgB('<defs><filter id="wcf2" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="5"/><feDisplacementMap in="SourceGraphic" scale="60"/><feGaussianBlur stdDeviation="6"/></filter></defs><g filter="url(#wcf2)" opacity=".45"><ellipse cx="80" cy="1120" rx="220" ry="110" fill="' + s + '"/></g>');
    },
    halftone: function (p, s, a) {
      var d = '';
      for (var y = 8; y < 190; y += 14) for (var x = 8; x < 794; x += 14) { var r = Math.max(0, (x - 360) / 434) * 5.2; if (r > 0.4) d += '<circle cx="' + x + '" cy="' + y + '" r="' + r.toFixed(1) + '"/>'; }
      return svg('<rect width="794" height="190" fill="' + p + '"/><g fill="' + a + '" opacity=".55">' + d + '</g>', 200);
    },
    topo: function (p, s) {
      var t = '';
      for (var i = 0; i < 12; i++) t += '<ellipse cx="' + (600 + i * 3) + '" cy="' + (70 - i * 2) + '" rx="' + (40 + i * 34) + '" ry="' + (20 + i * 16) + '" transform="rotate(' + (-8 + i) + ' 600 70)"/>';
      return svg('<rect width="794" height="190" fill="' + p + '"/><g fill="none" stroke="' + s + '" stroke-width="1.6" opacity=".55">' + t + '</g>', 200);
    },
    neon: function (p, s, a) {
      return svg('<rect width="794" height="190" fill="#0B1020"/><g fill="none" stroke-width="3" stroke-linecap="round">' +
        '<path d="M420 160 L520 60 L640 60 L700 0" stroke="' + s + '"/><path d="M470 190 L560 100 L794 100" stroke="' + a + '"/><path d="M600 190 L660 130 L794 130" stroke="' + s + '" opacity=".7"/>' +
        '<circle cx="520" cy="60" r="6" fill="' + a + '"/><circle cx="560" cy="100" r="6" fill="' + s + '"/><circle cx="660" cy="130" r="5" fill="' + a + '"/></g><rect y="186" width="794" height="4" fill="' + s + '"/>', 200);
    },
    confetti: function (p, s, a) {
      var c = '', cols = [p, s, a];
      for (var i = 0; i < 46; i++) { var x = (i * 137) % 794, y = (i * 53) % 210; var col = cols[i % 3]; c += i % 3 === 0 ? '<circle cx="' + x + '" cy="' + y + '" r="' + (3 + i % 4) + '" fill="' + col + '"/>' : '<rect x="' + x + '" y="' + y + '" width="' + (6 + i % 5) + '" height="4" rx="2" fill="' + col + '" transform="rotate(' + (i * 37 % 180) + ' ' + x + ' ' + y + ')"/>'; }
      return svg('<g opacity=".75">' + c + '</g>', 220) + svgB('<g opacity=".6">' + c.replace(/cy="(\d+)"/g, function (m, v) { return 'cy="' + (1123 - v / 2) + '"'; }).replace(/y="(\d+)" width/g, function (m, v) { return 'y="' + (1123 - v / 2) + '" width'; }) + '</g>');
    },
    gradside: function (p, s, a) { return svg('<circle cx="61" cy="120" r="34" fill="' + a + '"/>', 160); }
  };
  // Header text sits on the colored shape for these decorations
  var ON_COLOR = { band: 1, darkhead: 1, gradband: 1, split: 1, mesh: 1, stripes: 1, wave: 1, wood: 1, brick: 1, halftone: 1, topo: 1, neon: 1 };

  /* Layouts: L logo left/title right · R title left · C centred classic · H header text on colour band
     S side panel · K dark page · Q cards · B big "amount due" banner · F totals in a footer band · M minimal · V vertical title */
  // [layout, decoration, table, font, page shading]
  var STYLES = {
    simple: [['L', 'none', 'line', 'sans', ''], ['L', 'topbar', 'solid', 'sans', ''], ['R', 'none', 'stripe', 'sans', ''], ['M', 'none', 'line', 'sans', ''],
             ['Q', 'none', 'solid', 'sans', 'tint'], ['B', 'topbar', 'line', 'sans', ''], ['S', 'none', 'line', 'sans', ''], ['C', 'none', 'grid', 'sans', ''],
             ['M', 'topbar', 'line', 'mono', ''], ['L', 'bars', 'stripe', 'sans', ''], ['V', 'none', 'line', 'sans', ''], ['L', 'dots', 'solid', 'sans', ''],
             ['Q', 'topbar', 'line', 'sans', 'tint'], ['F', 'none', 'line', 'sans', ''], ['M', 'none', 'grid', 'serif', '']],
    classic: [['C', 'frame', 'line', 'serif', ''], ['C', 'topbar', 'grid', 'serif', 'tint'], ['L', 'side', 'stripe', 'serif', ''], ['R', 'frame', 'solid', 'serif', ''],
              ['V', 'frame', 'line', 'serif', ''], ['S', 'none', 'line', 'serif', ''], ['B', 'frame', 'grid', 'serif', ''], ['M', 'frame', 'line', 'mono', ''],
              ['C', 'side', 'solid', 'serif', 'lines'], ['Q', 'frame', 'line', 'serif', 'tint'], ['F', 'frame', 'line', 'serif', ''], ['C', 'marble', 'line', 'serif', ''],
              ['L', 'frame', 'grid', 'serif', 'grid'], ['R', 'side', 'stripe', 'serif', ''], ['C', 'topbar', 'line', 'mono', '']],
    professional: [['H', 'band', 'solid', 'sans', ''], ['H', 'darkhead', 'solid', 'sans', ''], ['H', 'split', 'stripe', 'sans', ''], ['L', 'ribbon', 'solid', 'sans', ''],
                   ['S', 'none', 'solid', 'sans', ''], ['K', 'none', 'solid', 'sans', ''], ['F', 'band', 'line', 'sans', ''], ['B', 'darkhead', 'solid', 'sans', ''],
                   ['H', 'mesh', 'stripe', 'sans', ''], ['S', 'topbar', 'stripe', 'sans', ''], ['K', 'ribbon', 'solid', 'sans', ''], ['H', 'band', 'grid', 'sans', 'grid'],
                   ['F', 'darkhead', 'line', 'sans', ''], ['B', 'split', 'solid', 'sans', ''], ['Q', 'darkhead', 'solid', 'sans', 'tint'], ['S', 'none', 'grid', 'mono', ''],
                   ['H', 'stripes', 'solid', 'sans', ''], ['K', 'topbar', 'stripe', 'sans', ''], ['F', 'split', 'line', 'sans', ''], ['H', 'halftone', 'solid', 'sans', '']],
    colorful: [['H', 'gradband', 'solid', 'sans', ''], ['L', 'circles', 'solid', 'sans', ''], ['L', 'blob', 'stripe', 'sans', ''], ['L', 'wave', 'solid', 'sans', ''],
               ['L', 'watercolor', 'solid', 'sans', ''], ['L', 'confetti', 'stripe', 'sans', ''], ['Q', 'gradband', 'solid', 'sans', 'tint'], ['B', 'gradband', 'solid', 'sans', ''],
               ['S', 'none', 'stripe', 'sans', 'dots'], ['F', 'wave', 'line', 'sans', ''], ['K', 'neon', 'solid', 'sans', ''], ['H', 'halftone', 'stripe', 'sans', ''],
               ['L', 'circles', 'solid', 'sans', 'dots'], ['B', 'circles', 'solid', 'sans', ''], ['Q', 'blob', 'solid', 'sans', 'tint'], ['F', 'gradband', 'line', 'sans', ''],
               ['L', 'watercolor', 'stripe', 'serif', ''], ['H', 'gradband', 'solid', 'sans', 'marble'], ['L', 'confetti', 'solid', 'sans', 'waves'], ['K', 'circles', 'solid', 'sans', '']],
    geometric: [['L', 'diag', 'solid', 'sans', ''], ['H', 'mesh', 'solid', 'sans', ''], ['L', 'corners', 'stripe', 'sans', ''], ['H', 'stripes', 'solid', 'sans', ''],
                ['L', 'hex', 'solid', 'sans', ''], ['L', 'chevron', 'stripe', 'sans', ''], ['H', 'topo', 'solid', 'sans', ''], ['H', 'halftone', 'solid', 'sans', ''],
                ['S', 'none', 'solid', 'sans', 'triangles'], ['K', 'diag', 'solid', 'sans', ''], ['F', 'chevron', 'line', 'sans', ''], ['B', 'mesh', 'solid', 'sans', ''],
                ['Q', 'corners', 'solid', 'sans', 'tint'], ['L', 'hex', 'stripe', 'sans', 'triangles'], ['H', 'mesh', 'grid', 'sans', 'grid'], ['V', 'diag', 'line', 'sans', ''],
                ['K', 'hex', 'solid', 'sans', ''], ['F', 'stripes', 'line', 'sans', ''], ['B', 'corners', 'solid', 'sans', ''], ['L', 'diag', 'grid', 'sans', 'grid']],
    creative: [['L', 'arc', 'solid', 'sans', ''], ['L', 'gradside', 'stripe', 'sans', ''], ['L', 'wave', 'solid', 'serif', ''], ['H', 'wood', 'solid', 'serif', ''],
               ['H', 'brick', 'solid', 'sans', ''], ['L', 'marble', 'line', 'serif', 'marble'], ['K', 'neon', 'stripe', 'mono', ''], ['L', 'watercolor', 'solid', 'serif', 'marble'],
               ['H', 'topo', 'stripe', 'sans', ''], ['V', 'arc', 'solid', 'sans', ''], ['Q', 'confetti', 'solid', 'sans', 'tint'], ['F', 'wood', 'line', 'serif', ''],
               ['L', 'blob', 'solid', 'serif', 'marble'], ['B', 'brick', 'solid', 'sans', ''], ['M', 'watercolor', 'line', 'serif', '']]
  };
  var PALS = {
    simple: ['ink', 'royal', 'teal', 'slate', 'emerald', 'crimson', 'indigo', 'charcoal', 'steel', 'violet', 'forest', 'orange', 'sky', 'navy', 'coffee'],
    classic: ['navy', 'wine', 'forest', 'brown', 'ink', 'plum', 'gold', 'coffee', 'slate', 'olive', 'teal', 'steel', 'red', 'indigo', 'charcoal'],
    professional: ['navy', 'charcoal', 'teal', 'indigo', 'slate', 'royal', 'graphite', 'brown', 'indigo', 'navy', 'emerald', 'steel', 'wine', 'crimson', 'cyan', 'forest', 'charcoal', 'amber', 'purple', 'ocean'],
    colorful: ['ocean', 'sunset', 'violet', 'coral', 'berry', 'magenta', 'emerald', 'sunset', 'pink', 'mint', 'violet', 'orange', 'lime', 'magenta', 'sky', 'plum', 'coral', 'cyan', 'amber', 'pink'],
    geometric: ['navy', 'indigo', 'teal', 'charcoal', 'emerald', 'royal', 'forest', 'crimson', 'violet', 'cyan', 'graphite', 'wine', 'orange', 'purple', 'slate', 'amber', 'mint', 'navy', 'sky', 'teal'],
    creative: ['coral', 'violet', 'ocean', 'gold', 'red', 'slate', 'cyan', 'berry', 'forest', 'purple', 'sunset', 'brown', 'plum', 'orange', 'teal']
  };
  var FREE = { s01: 1, s02: 1, s03: 1, s04: 1, c01: 1, c02: 1, c03: 1, p01: 1, p02: 1, p03: 1, k01: 1, g01: 1 };
  var PREFIX = { simple: 's', classic: 'c', professional: 'p', colorful: 'k', geometric: 'g', creative: 'r' };
  var LIST = [];
  Object.keys(STYLES).forEach(function (cat) {
    STYLES[cat].forEach(function (st, i) {
      var id = PREFIX[cat] + ('0' + (i + 1)).slice(-2), palName = PALS[cat][i % PALS[cat].length], pal = PAL[palName];
      LIST.push({ id: id, cat: cat, layout: st[0], deco: st[1], table: st[2], font: st[3], shade: st[4], palette: palName, p: pal[0], s: pal[1], a: pal[2], pro: !FREE[id] });
    });
  });
  var RECOMMEND = ['p01', 'p05', 'k05', 'r04', 'g07', 'p06', 's05', 'c01', 'k11', 'r05', 'g02', 'p07', 'k06', 'r07', 'c06', 'g11'];
  var CATS = [['recommend', 'Recommend'], ['simple', 'Simple'], ['classic', 'Classic'], ['professional', 'Professional'],
              ['colorful', 'Colorful'], ['geometric', 'Geometric'], ['creative', 'Creative']];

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
    var a = tpl.a;
    var font = FONTS[st.font || tpl.font] || FONTS.sans;
    var sz = st.sizes || {};
    var kT = SIZE[sz.title || 'M'], kI = SIZE[sz.info || 'M'], kP = SIZE[sz.party || 'M'];
    var show = Object.assign({ logo: true, signature: true, stamp: true, footer: true }, st.show || {});
    var biz = ctx.business || SAMPLE_BIZ;
    var df = ctx.dateFmt || 'ymd';
    var t = C.calcTotals(doc);
    var cur = doc.currency;
    var m = function (v) { return C.formatMoney(v, cur); };
    var L = tpl.layout;
    var onColor = !!ON_COLOR[tpl.deco] && L !== 'S' && L !== 'V';
    var estL = ctx.estimateLabel || 'Estimate';
    var title = { invoice: 'INVOICE', estimate: estL.toUpperCase(), receipt: 'RECEIPT' }[doc.type] || 'INVOICE';
    if (L === 'M') title = title.toLowerCase();
    var status = C.displayStatus(doc);
    var anyTax = (doc.items || []).some(function (it) { return C.num(it.taxRate); });
    var anyDisc = (doc.items || []).some(function (it) { return it.discType && C.num(it.discValue); });
    var shadeKind = st.shading != null && st.shading !== '' ? st.shading : (tpl.shade || 'none');

    var vars = '--p:' + p + ';--s:' + s + ';--a:' + a + ';--pl:' + shade(p, 0.9) + ';--pd:' + shade(p, -0.25) + ';--pm:' + shade(p, 0.75) + ';font-family:' + font + ';' +
      '--kt:' + kT + ';--ki:' + kI + ';--kp:' + kP + ';';
    var h = '<div class="inv L-' + L + ' D-' + tpl.deco + ' T-' + tpl.table + (onColor ? ' oncolor' : '') + '" style="' + vars + '">';
    h += shadingSVG(shadeKind, p, s);
    if (L !== 'S') h += (DECO[tpl.deco] || DECO.none)(p, s, a);

    // pieces
    var logo = show.logo && biz.logo ? '<img class="logo" src="' + biz.logo + '" alt="">' : '';
    var bizLines = [biz.address, biz.phone, biz.email, biz.website, biz.taxId ? 'Tax ID: ' + biz.taxId : ''].filter(Boolean).map(esc).join('<br>');
    if (L === 'M') bizLines = bizLines.replace(/<br>/g, ' &nbsp;·&nbsp; ');
    var bizBlock = '<div class="biz">' + logo + '<div class="bizname">' + esc(biz.name || 'Your Business') + '</div><div class="bizinfo">' + bizLines + '</div></div>';
    var titleBlock = '<div class="ttl">' + title + '</div>';
    var cl = doc.client || {};
    var metaRows = [[doc.type === 'estimate' ? estL + ' #' : (doc.type === 'receipt' ? 'Receipt #' : 'Invoice #'), doc.number], ['Date', C.formatDate(doc.date, df)]];
    if (doc.type === 'invoice') metaRows.push(['Due date', doc.terms === 'receipt' ? 'On receipt' : C.formatDate(doc.dueDate, df)]);
    if (doc.type === 'estimate' && doc.dueDate) metaRows.push(['Valid until', C.formatDate(doc.dueDate, df)]);
    if (doc.po) metaRows.push(['P.O. #', doc.po]);
    if (doc.type === 'receipt' && doc.paymentMethod) metaRows.push(['Paid by', doc.paymentMethod]);
    var billTo = '<div class="billto"><div class="lbl">' + (doc.type === 'receipt' ? 'Received from' : 'Bill to') + '</div>' +
      '<div class="clname">' + esc(cl.name || '—') + '</div><div class="clinfo">' + [cl.address, cl.phone, cl.email].filter(Boolean).map(esc).join('<br>') + '</div></div>';
    var meta = '<table class="meta">' + metaRows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>';

    var items = '<table class="items"><thead><tr><th class="c-no">#</th><th class="c-desc">Description</th><th class="c-qty">Qty</th><th class="c-rate">Price</th>' +
      (anyDisc ? '<th class="c-disc">Disc.</th>' : '') + (anyTax ? '<th class="c-tax">Tax</th>' : '') + '<th class="c-amt">Amount</th></tr></thead><tbody>';
    (doc.items || []).forEach(function (it, i) {
      var ld = t.lineDetail[i];
      var name = it.name || it.desc || 'Item';
      var desc = (it.name && it.desc ? '<div class="idesc">' + nl(it.desc) + '</div>' : '') + (it.code ? '<div class="idesc">HSN/SAC: ' + esc(it.code) + '</div>' : '');
      items += '<tr><td class="c-no">' + (i + 1) + '</td><td class="c-desc"><div class="iname">' + esc(name) + '</div>' + desc + '</td>' +
        '<td class="c-qty">' + C.num(it.qty) + (it.unit ? ' <span class="unit">' + esc(it.unit) + '</span>' : '') + '</td>' +
        '<td class="c-rate">' + m(it.rate) + '</td>' +
        (anyDisc ? '<td class="c-disc">' + (ld.discount ? '-' + m(ld.discount) : '') + '</td>' : '') +
        (anyTax ? '<td class="c-tax">' + (C.num(it.taxRate) ? C.num(it.taxRate) + '%' : '') + '</td>' : '') +
        '<td class="c-amt">' + m(ld.net) + '</td></tr>';
    });
    items += '</tbody></table>';

    var pms = (ctx.paymentMethods || []).filter(Boolean);
    var payHtml = pms.length && doc.type !== 'estimate' ? '<div class="paybox"><div class="lbl">Payment method</div>' + pms.map(function (pm) {
      return '<div class="pm"><b>' + esc(pm.label) + '</b><div>' + nl(pm.details) + '</div></div>'; }).join('') + '</div>' : '';
    var rows = '<div class="tr"><span>Subtotal</span><span>' + m(t.subtotal) + '</span></div>';
    if (t.discount) rows += '<div class="tr"><span>Discount' + (doc.discountType === 'percent' ? ' (' + C.num(doc.discountValue) + '%)' : '') + '</span><span>-' + m(t.discount) + '</span></div>';
    if (t.itemTax) rows += '<div class="tr"><span>Tax</span><span>' + m(t.itemTax) + '</span></div>';
    t.taxLines.forEach(function (x) { rows += '<div class="tr"><span>' + esc(x.name) + ' (' + x.rate + '%)</span><span>' + m(x.amount) + '</span></div>'; });
    if (t.shipping) rows += '<div class="tr"><span>Shipping</span><span>' + m(t.shipping) + '</span></div>';
    if (t.roundAdj) rows += '<div class="tr"><span>Round off</span><span>' + (t.roundAdj > 0 ? '+' : '-') + m(Math.abs(t.roundAdj)) + '</span></div>';
    rows += '<div class="tr total"><span>Total</span><span>' + m(t.total) + '</span></div>';
    if (doc.type === 'invoice') {
      if (t.paid) rows += '<div class="tr"><span>Paid</span><span>' + m(t.paid) + '</span></div>';
      rows += '<div class="tr due"><span>Balance due</span><span>' + m(t.balance) + '</span></div>';
    }
    var stampHtml = (show.stamp && status === 'paid' && doc.type !== 'estimate') ? '<div class="stamp">PAID' + (doc.paidDate ? '<small>' + esc(C.formatDate(doc.paidDate, df)) + '</small>' : '') + '</div>' : '';
    var lower = '<div class="lower">' + (payHtml || '<div></div>') + stampHtml + '<div class="totals">' + rows + '</div></div>';

    var termsText = doc.terms_text || '';
    var notes = (doc.notes ? '<div class="lbl">Notes</div><div class="ntext">' + nl(doc.notes) + '</div>' : '') +
                (termsText ? '<div class="lbl">Terms</div><div class="ntext">' + nl(termsText) + '</div>' : '');
    var sig = '';
    if (show.signature && ctx.signature) sig = '<div class="sig"><img src="' + ctx.signature + '" alt=""><div class="sigline"></div><div class="signame">' + esc(ctx.signatureName || 'Authorised signature') + '</div></div>';
    else if (ctx.sample && show.signature) sig = '<div class="sig"><svg width="170" height="60" viewBox="0 0 170 60"><path d="M8 40 C 25 5, 35 60, 50 30 S 75 10, 80 38 S 110 50, 120 20 S 150 40, 162 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><div class="sigline"></div><div class="signame">Authorised signature</div></div>';
    var bottom = (notes || sig) ? '<div class="bottom"><div class="notes">' + notes + '</div>' + sig + '</div>' : '';
    var amountBanner = '<div class="amtbanner"><div><div class="ab-k">' + (doc.type === 'invoice' ? 'Amount due' : 'Total') + '</div><div class="ab-v">' + m(doc.type === 'invoice' ? t.balance : t.total) + '</div></div>' +
      '<div class="ab-r">' + (doc.type === 'invoice' ? (doc.terms === 'receipt' ? 'Due on receipt' : 'Due ' + esc(C.formatDate(doc.dueDate, df))) : esc(C.formatDate(doc.date, df))) + '<br><b>' + esc(doc.number) + '</b></div></div>';

    // assemble by layout
    if (L === 'S') {
      h += '<div class="sidepanel">' + logo + '<div class="bizname">' + esc(biz.name || 'Your Business') + '</div><div class="bizinfo">' + bizLines + '</div>' +
        '<div class="sp-sec">' + billTo + '</div><div class="sp-sec">' + meta + '</div>' + (payHtml ? '<div class="sp-sec">' + payHtml + '</div>' : '') + '</div>';
      h += '<div class="mainp">' + titleBlock + items + '<div class="lower"><div></div>' + stampHtml + '<div class="totals">' + rows + '</div></div>' + bottom + '</div>';
    } else if (L === 'V') {
      h += '<div class="vtitle"><svg width="84" height="1123" viewBox="0 0 84 1123"><text x="0" y="0" transform="translate(' + Math.round(42 + 15 * kT) + ' 561) rotate(-90)" text-anchor="middle" font-size="' + Math.round(44 * kT) + '" font-weight="900" letter-spacing="14" fill="#fff" font-family="Arial, sans-serif">' + title + '</text></svg></div>';
      h += '<div class="head">' + bizBlock + meta + '</div><div class="parties">' + billTo + '</div>' + items + lower + bottom;
    } else if (L === 'Q') {
      h += '<div class="head">' + bizBlock + titleBlock + '</div>';
      h += '<div class="parties"><div class="qcard">' + billTo + '</div><div class="qcard">' + meta + '</div></div>';
      h += '<div class="qcard qitems">' + items + '</div>' + lower + bottom;
    } else if (L === 'F') {
      h += '<div class="head">' + bizBlock + titleBlock + '</div><div class="parties">' + billTo + meta + '</div>' + items;
      h += '<div class="fband">' + lower + bottom + '</div>';
    } else {
      var head = L === 'R' ? titleBlock + bizBlock : (L === 'C' ? titleBlock + bizBlock : bizBlock + titleBlock);
      if (L === 'M') head = titleBlock + bizBlock;
      h += '<div class="head">' + head + '</div>';
      if (L === 'B') h += amountBanner;
      h += '<div class="parties">' + billTo + meta + '</div>' + items + lower + bottom;
    }
    if (show.footer) h += '<div class="thanks">Thank you for your business!</div>';
    if (!ctx.premium && !ctx.sample) h += '<div class="madewith">Made with Invoice Maker</div>';
    h += '</div>';
    (ctx.attachments || []).forEach(function (src) { h += '<div class="inv attach-page"><img src="' + src + '" alt=""></div>'; });
    return h;
  }

  window.Templates = { W: W, H: H, LIST: LIST, CATS: CATS, COLORS: COLORS, SHADING: SHADING, FONTS: FONTS,
                       list: list, get: get, render: render, sample: sample, SAMPLE_BIZ: SAMPLE_BIZ, shade: shade };
})();
