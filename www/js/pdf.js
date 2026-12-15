/* Builds an A4 PDF of an invoice / estimate / receipt with jsPDF (offline, no server). */
(function () {
  'use strict';
  var C = window.InvoiceCore;

  function hexToRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    var n = parseInt(m ? m[1] : '3730A3', 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // jsPDF's built-in font only covers Latin characters; replace anything else so the PDF never shows garbage.
  function safe(s) {
    return String(s == null ? '' : s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
      .replace(/[–—]/g, '-').replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF€]/g, '?');
  }

  var TITLES = { invoice: 'INVOICE', estimate: 'ESTIMATE', receipt: 'RECEIPT' };

  function build(doc, settings, isPremium) {
    var jsPDF = window.jspdf.jsPDF;
    var pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    var W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
    var M = 40, y = M;
    var color = hexToRgb(isPremium ? (doc.color || settings.color) : '#3730A3');
    var biz = settings.business || {};
    var t = C.calcTotals(doc);
    var money = function (v) { return C.formatMoney(v, doc.currency, { pdf: true }); };

    // Top colour band
    pdf.setFillColor(color[0], color[1], color[2]);
    pdf.rect(0, 0, W, 8, 'F');
    y = 40;

    // Logo (left)
    var logoBottom = y;
    if (biz.logo && /^data:image\/(png|jpe?g)/.test(biz.logo)) {
      try {
        var fmt = /^data:image\/png/.test(biz.logo) ? 'PNG' : 'JPEG';
        var props = pdf.getImageProperties(biz.logo);
        var maxW = 140, maxH = 64;
        var s = Math.min(maxW / props.width, maxH / props.height, 1);
        pdf.addImage(biz.logo, fmt, M, y, props.width * s, props.height * s);
        logoBottom = y + props.height * s + 8;
      } catch (e) { /* bad image: skip */ }
    }

    // Title (right)
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(26);
    pdf.setTextColor(color[0], color[1], color[2]);
    pdf.text(TITLES[doc.type] || 'INVOICE', W - M, y + 22, { align: 'right' });
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(10); pdf.setTextColor(80);
    var meta = [['No.', doc.number], ['Date', doc.date]];
    if (doc.type === 'invoice' && doc.dueDate) meta.push(['Due', doc.dueDate]);
    if (doc.type === 'estimate' && doc.dueDate) meta.push(['Valid until', doc.dueDate]);
    var my = y + 42;
    meta.forEach(function (r) {
      pdf.setTextColor(120); pdf.text(r[0], W - M - 110, my);
      pdf.setTextColor(30); pdf.text(safe(r[1]), W - M, my, { align: 'right' }); my += 14;
    });

    // Business (left, under logo)
    var by = Math.max(logoBottom, y);
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12); pdf.setTextColor(20);
    if (biz.name) { pdf.text(safe(biz.name), M, by + 10); by += 16; }
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.setTextColor(90);
    [biz.address, biz.phone, biz.email, biz.website, biz.taxId ? 'Tax ID: ' + biz.taxId : ''].forEach(function (l) {
      if (!l) return;
      pdf.splitTextToSize(safe(l), 250).forEach(function (ln) { pdf.text(ln, M, by + 10); by += 12; });
    });
    y = Math.max(by, my) + 18;

    // Bill to
    var cl = doc.client || {};
    pdf.setFontSize(9); pdf.setTextColor(color[0], color[1], color[2]); pdf.setFont('helvetica', 'bold');
    pdf.text(doc.type === 'receipt' ? 'RECEIVED FROM' : 'BILL TO', M, y); y += 14;
    pdf.setFontSize(11); pdf.setTextColor(20);
    pdf.text(safe(cl.name || '-'), M, y); y += 14;
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.setTextColor(90);
    [cl.address, cl.phone, cl.email].forEach(function (l) {
      if (!l) return;
      pdf.splitTextToSize(safe(l), 300).forEach(function (ln) { pdf.text(ln, M, y); y += 12; });
    });
    y += 14;

    // Items table
    var cx = { desc: M + 8, qty: W - M - 190, rate: W - M - 100, amt: W - M - 8 };
    function tableHead() {
      pdf.setFillColor(color[0], color[1], color[2]);
      pdf.rect(M, y, W - 2 * M, 22, 'F');
      pdf.setTextColor(255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9.5);
      pdf.text('DESCRIPTION', cx.desc, y + 15);
      pdf.text('QTY', cx.qty, y + 15, { align: 'right' });
      pdf.text('RATE', cx.rate, y + 15, { align: 'right' });
      pdf.text('AMOUNT', cx.amt, y + 15, { align: 'right' });
      y += 38;
      pdf.setFont('helvetica', 'normal'); pdf.setTextColor(30); pdf.setFontSize(10);
    }
    function pageBreak(need) {
      if (y + need > H - 70) { footer(); pdf.addPage(); y = M; tableHead(); }
    }
    tableHead();
    (doc.items || []).forEach(function (it, i) {
      var lines = pdf.splitTextToSize(safe(it.desc || 'Item'), cx.qty - cx.desc - 50);
      var h = Math.max(1, lines.length) * 12 + 8;
      pageBreak(h);
      if (i % 2 === 1) { pdf.setFillColor(246, 247, 251); pdf.rect(M, y - 11, W - 2 * M, h, 'F'); }
      pdf.setTextColor(30);
      pdf.text(lines, cx.desc, y);
      pdf.text(String(C.num(it.qty)), cx.qty, y, { align: 'right' });
      pdf.text(money(it.rate), cx.rate, y, { align: 'right' });
      pdf.text(money(t.lines[i]), cx.amt, y, { align: 'right' });
      y += h;
    });
    pdf.setDrawColor(225); pdf.line(M, y - 6, W - M, y - 6);
    y += 8;

    // Totals
    var rows = [['Subtotal', money(t.subtotal)]];
    if (t.discount) rows.push(['Discount' + (doc.discountType === 'percent' ? ' (' + C.num(doc.discountValue) + '%)' : ''), '-' + money(t.discount)]);
    t.taxLines.forEach(function (x) { rows.push([safe(x.name) + ' (' + x.rate + '%)', money(x.amount)]); });
    if (t.shipping) rows.push(['Shipping', money(t.shipping)]);
    pageBreak(rows.length * 16 + 60);
    var lx = W - M - 220;
    pdf.setFontSize(10);
    rows.forEach(function (r) {
      pdf.setTextColor(100); pdf.text(r[0], lx, y);
      pdf.setTextColor(30); pdf.text(r[1], W - M - 8, y, { align: 'right' }); y += 16;
    });
    pdf.setFillColor(color[0], color[1], color[2]);
    pdf.rect(lx - 10, y - 4, W - M - lx + 10, 26, 'F');
    pdf.setTextColor(255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12);
    pdf.text('TOTAL', lx, y + 13);
    pdf.text(money(t.total), W - M - 8, y + 13, { align: 'right' });
    y += 40;
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(10);
    if (doc.type === 'invoice' && t.paid) {
      pdf.setTextColor(100); pdf.text('Paid', lx, y); pdf.setTextColor(30); pdf.text(money(t.paid), W - M - 8, y, { align: 'right' }); y += 16;
      pdf.setFont('helvetica', 'bold'); pdf.text('Balance due', lx, y); pdf.text(money(t.balance), W - M - 8, y, { align: 'right' }); y += 16;
      pdf.setFont('helvetica', 'normal');
    }

    // PAID stamp
    if (C.displayStatus(doc) === 'paid' && doc.type !== 'estimate') {
      pdf.setTextColor(22, 163, 74); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(28);
      pdf.text('PAID', M + 10, y - 30, { angle: 12 });
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(10);
    }

    // Notes, payment info, terms
    function block(label, text) {
      if (!text) return;
      var lines = pdf.splitTextToSize(safe(text), W - 2 * M);
      pageBreak(lines.length * 12 + 24);
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(color[0], color[1], color[2]);
      pdf.text(label, M, y); y += 13;
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.setTextColor(70);
      pdf.text(lines, M, y); y += lines.length * 12 + 10;
    }
    y += 6;
    if (doc.type === 'invoice') block('PAYMENT DETAILS', biz.paymentInfo);
    block('NOTES', doc.notes);
    block('TERMS', doc.terms);

    function footer() {
      pdf.setFontSize(8); pdf.setTextColor(150);
      if (!isPremium) pdf.text('Made with Invoice & Estimate Maker', W / 2, H - 22, { align: 'center' });
      pdf.text(safe(doc.number), W - M, H - 22, { align: 'right' });
    }
    footer();
    return pdf;
  }

  function fileName(doc) {
    var label = { invoice: 'Invoice', estimate: 'Estimate', receipt: 'Receipt' }[doc.type] || 'Document';
    return (label + '-' + (doc.number || 'draft')).replace(/[^A-Za-z0-9._-]+/g, '-') + '.pdf';
  }

  window.PdfMaker = { build: build, fileName: fileName };
})();
