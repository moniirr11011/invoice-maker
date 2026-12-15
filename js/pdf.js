/* Turns the rendered invoice page (HTML) into an A4 PDF, so the PDF looks exactly like the preview.
   Uses html2canvas + jsPDF, both bundled in www/vendor (works offline). */
(function () {
  'use strict';
  var T = window.Templates;
  var PAGE_W = T.W, PAGE_H = T.H, MARGIN = 44;

  function waitImages(root) {
    var imgs = Array.prototype.slice.call(root.querySelectorAll('img'));
    return Promise.all(imgs.map(function (im) {
      if (im.complete && im.naturalWidth) return Promise.resolve();
      return new Promise(function (res) { im.onload = im.onerror = res; });
    }));
  }

  // Candidate places where a page may end (bottom of table rows and blocks), relative to the page element
  function breakPoints(el) {
    var top = el.getBoundingClientRect().top;
    var pts = [];
    el.querySelectorAll('.items tbody tr, .items thead, .parties, .head, .lower, .bottom, .thanks').forEach(function (n) {
      pts.push(Math.round(n.getBoundingClientRect().bottom - top));
    });
    return pts.sort(function (a, b) { return a - b; });
  }

  function cuts(total, pts) {
    var out = [0], y = 0, first = true;
    while (total - y > (first ? PAGE_H : PAGE_H - MARGIN)) {
      var cap = y + (first ? PAGE_H - MARGIN : PAGE_H - 2 * MARGIN);
      var best = 0;
      pts.forEach(function (p) { if (p > y + 80 && p <= cap) best = p; });
      if (!best) best = cap;
      out.push(best); y = best; first = false;
    }
    out.push(total);
    return out;
  }

  function build(doc, ctx) {
    var holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-12000px;top:0;width:' + PAGE_W + 'px;background:#fff;z-index:-1';
    holder.innerHTML = T.render(doc, ctx);
    document.body.appendChild(holder);
    var pages = Array.prototype.slice.call(holder.querySelectorAll('.inv'));
    var jsPDF = window.jspdf.jsPDF;
    var pdf = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
    var pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
    var scale = 2, added = 0;

    function addCanvasPage(canvas) {
      if (added++) pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pw, ph);
    }

    return waitImages(holder).then(function () {
      var chain = Promise.resolve();
      pages.forEach(function (el) {
        chain = chain.then(function () {
          var total = Math.max(PAGE_H, Math.ceil(el.scrollHeight));
          var cutList = el.classList.contains('attach-page') ? [0, PAGE_H] : cuts(total, breakPoints(el));
          return window.html2canvas(el, { scale: scale, backgroundColor: '#ffffff', useCORS: true, logging: false, windowWidth: PAGE_W })
            .then(function (src) {
              for (var i = 0; i < cutList.length - 1; i++) {
                var y0 = cutList[i], y1 = cutList[i + 1];
                var page = document.createElement('canvas');
                page.width = PAGE_W * scale; page.height = PAGE_H * scale;
                var g = page.getContext('2d');
                g.fillStyle = '#fff'; g.fillRect(0, 0, page.width, page.height);
                var dy = i === 0 ? 0 : MARGIN;
                g.drawImage(src, 0, y0 * scale, PAGE_W * scale, (y1 - y0) * scale, 0, dy * scale, PAGE_W * scale, (y1 - y0) * scale);
                if (cutList.length > 2) {
                  g.fillStyle = '#9CA3AF'; g.font = (11 * scale) + 'px sans-serif'; g.textAlign = 'right';
                  g.fillText('Page ' + (i + 1) + ' of ' + (cutList.length - 1), (PAGE_W - 40) * scale, (PAGE_H - 16) * scale);
                }
                addCanvasPage(page);
              }
            });
        });
      });
      return chain;
    }).then(function () {
      holder.remove();
      return pdf;
    }, function (err) { holder.remove(); throw err; });
  }

  function fileName(doc) {
    var label = { invoice: 'Invoice', estimate: 'Estimate', receipt: 'Receipt' }[doc.type] || 'Document';
    return (label + '-' + (doc.number || 'draft')).replace(/[^A-Za-z0-9._-]+/g, '-') + '.pdf';
  }

  window.PdfMaker = { build: build, fileName: fileName };
})();
