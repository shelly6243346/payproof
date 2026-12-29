(function (global) {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function money(n) {
    return (Math.round((Number(n) || 0) * 100) / 100).toFixed(2);
  }

  function layout(invoice) {
    var boxes = {};
    var lines = invoice.lines || [];
    boxes.vendor = { x: 40, y: 78, w: 340, h: 28 };
    boxes.invoiceNumber = { x: 520, y: 78, w: 230, h: 24 };
    boxes.invoiceDate = { x: 520, y: 108, w: 230, h: 20 };
    boxes.dueDate = { x: 520, y: 132, w: 230, h: 20 };
    boxes.po = { x: 520, y: 156, w: 230, h: 20 };
    boxes.terms = { x: 520, y: 180, w: 230, h: 20 };
    var tableTop = 268;
    lines.forEach(function (_, i) {
      var y = tableTop + 28 + i * 32;
      boxes["line." + i + ".desc"] = { x: 48, y: y, w: 280, h: 24 };
      boxes["line." + i + ".qty"] = { x: 340, y: y, w: 70, h: 24 };
      boxes["line." + i + ".unit"] = { x: 430, y: y, w: 110, h: 24 };
      boxes["line." + i + ".amount"] = { x: 560, y: y, w: 180, h: 24 };
    });
    var after = tableTop + 28 + Math.max(lines.length, 1) * 32 + 24;
    boxes.subtotal = { x: 520, y: after, w: 230, h: 22 };
    boxes.tax = { x: 520, y: after + 26, w: 230, h: 22 };
    boxes.total = { x: 520, y: after + 54, w: 230, h: 28 };
    boxes.remitTo = { x: 40, y: after + 110, w: 460, h: 36 };
    boxes.bank = { x: 40, y: after + 150, w: 460, h: 36 };
    return { boxes: boxes, after: after, height: Math.max(980, after + 230) };
  }

  function render(invoice, highlightKey) {
    if (!invoice || invoice.status === "pending_extraction") {
      return pendingSvg(invoice);
    }
    var L = layout(invoice);
    var h = L.height;
    var lines = invoice.lines || [];
    var rows = lines
      .map(function (line, i) {
        var y = 268 + 28 + i * 32 + 16;
        return (
          '<text x="52" y="' +
          y +
          '" class="inv-td">' +
          esc(line.desc) +
          "</text>" +
          '<text x="350" y="' +
          y +
          '" class="inv-td">' +
          esc(line.qty) +
          "</text>" +
          '<text x="438" y="' +
          y +
          '" class="inv-td">$' +
          money(line.unit) +
          "</text>" +
          '<text x="568" y="' +
          y +
          '" class="inv-td">$' +
          money(line.amount) +
          "</text>"
        );
      })
      .join("");

    var hl = "";
    if (highlightKey && L.boxes[highlightKey]) {
      var b = L.boxes[highlightKey];
      hl =
        '<rect class="hl-box" x="' +
        b.x +
        '" y="' +
        b.y +
        '" width="' +
        b.w +
        '" height="' +
        b.h +
        '" rx="4"></rect>';
    }

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 ' +
      h +
      '" class="invoice-svg" role="img" aria-label="Sample invoice ' +
      esc(invoice.invoiceNumber || "pending") +
      '">' +
      "<defs><style>" +
      ".inv-paper{fill:#fffdf8;stroke:#d9d0c1;}" +
      ".inv-h{font:700 22px Fraunces,Georgia,serif;fill:#10242c;}" +
      ".inv-sub{font:500 12px 'IBM Plex Sans',sans-serif;fill:#5d7380;}" +
      ".inv-label{font:600 11px 'IBM Plex Sans',sans-serif;fill:#5d7380;letter-spacing:.04em;}" +
      ".inv-val{font:600 14px 'IBM Plex Sans',sans-serif;fill:#10242c;}" +
      ".inv-td{font:500 13px 'IBM Plex Sans',sans-serif;fill:#10242c;}" +
      ".inv-th{font:700 11px 'IBM Plex Sans',sans-serif;fill:#5d7380;}" +
      ".inv-total{font:700 18px Fraunces,Georgia,serif;fill:#0f3d3e;}" +
      ".hl-box{fill:rgba(196,132,42,.2);stroke:#c4842a;stroke-width:2.5;}" +
      ".sample-stamp{font:700 11px 'IBM Plex Sans',sans-serif;fill:#9a6700;}" +
      "</style></defs>" +
      '<rect class="inv-paper" x="16" y="16" width="768" height="' +
      (h - 32) +
      '" rx="8"/>' +
      '<text x="40" y="48" class="sample-stamp">SAMPLE INVOICE · FICTIONAL VENDOR · NOT A REAL BILL</text>' +
      '<text x="40" y="78" class="inv-h">' +
      esc(invoice.vendorName || "Vendor") +
      "</text>" +
      '<text x="40" y="100" class="inv-sub">Bill to Maple Street Kitchen LLC · 418 Maple Street, Portland, OR</text>' +
      '<text x="520" y="70" class="inv-label">INVOICE</text>' +
      '<text x="520" y="94" class="inv-val">' +
      esc(invoice.invoiceNumber || "—") +
      "</text>" +
      '<text x="520" y="122" class="inv-sub">Date ' +
      esc(invoice.invoiceDate || "—") +
      "</text>" +
      '<text x="520" y="146" class="inv-sub">Due ' +
      esc(invoice.dueDate || "—") +
      "</text>" +
      '<text x="520" y="170" class="inv-sub">PO ' +
      esc(invoice.po || "—") +
      "</text>" +
      '<text x="520" y="194" class="inv-sub">Terms ' +
      esc(invoice.terms || "—") +
      "</text>" +
      '<line x1="40" y1="230" x2="760" y2="230" stroke="#e4ddd0"/>' +
      '<text x="52" y="262" class="inv-th">DESCRIPTION</text>' +
      '<text x="340" y="262" class="inv-th">QTY</text>' +
      '<text x="430" y="262" class="inv-th">UNIT</text>' +
      '<text x="560" y="262" class="inv-th">AMOUNT</text>' +
      rows +
      '<text x="520" y="' +
      (L.after + 16) +
      '" class="inv-sub">Subtotal  $' +
      money(invoice.subtotal) +
      "</text>" +
      '<text x="520" y="' +
      (L.after + 42) +
      '" class="inv-sub">Tax  $' +
      money(invoice.tax) +
      "</text>" +
      '<text x="520" y="' +
      (L.after + 74) +
      '" class="inv-total">Total  $' +
      money(invoice.total) +
      "</text>" +
      '<text x="40" y="' +
      (L.after + 110) +
      '" class="inv-label">REMIT TO</text>' +
      '<text x="40" y="' +
      (L.after + 132) +
      '" class="inv-val">' +
      esc(invoice.remitTo || "—") +
      "</text>" +
      '<text x="40" y="' +
      (L.after + 164) +
      '" class="inv-label">BANK</text>' +
      '<text x="40" y="' +
      (L.after + 186) +
      '" class="inv-val">' +
      esc((invoice.bankName || "—") + "  ···" + (invoice.accountLast4 || "----") + "  routing ···" + (invoice.routingLast4 || "----")) +
      "</text>" +
      hl +
      "</svg>";

    return { svg: svg, boxes: L.boxes };
  }

  function pendingSvg(invoice) {
    var name = (invoice && invoice.pendingFile) || "uploaded-document";
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 980" class="invoice-svg" role="img" aria-label="Pending sample document">' +
      '<rect x="16" y="16" width="768" height="948" rx="8" fill="#fffdf8" stroke="#d9d0c1"/>' +
      '<text x="40" y="56" font-size="12" fill="#9a6700" font-family="IBM Plex Sans, sans-serif" font-weight="700">SAMPLE / PENDING EXTRACTION</text>' +
      '<text x="40" y="120" font-size="28" fill="#10242c" font-family="Fraunces, Georgia, serif">Document waiting to be read</text>' +
      '<text x="40" y="160" font-size="16" fill="#5d7380" font-family="IBM Plex Sans, sans-serif">' +
      esc(name) +
      "</text>" +
      '<rect x="80" y="220" width="640" height="18" rx="4" fill="#eee6d8"/>' +
      '<rect x="80" y="256" width="520" height="18" rx="4" fill="#eee6d8"/>' +
      '<rect x="80" y="292" width="580" height="18" rx="4" fill="#eee6d8"/>' +
      '<rect x="80" y="360" width="640" height="220" rx="8" fill="#f4efe6"/>' +
      '<text x="110" y="480" font-size="16" fill="#5d7380" font-family="IBM Plex Sans, sans-serif">PayProof has not extracted fields from this file yet.</text>' +
      "</svg>";
    return { svg: svg, boxes: {} };
  }

  global.PayProofDoc = {
    render: render,
    layout: layout
  };
})(window);
