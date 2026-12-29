(function () {
  "use strict";

  var WAIT_KEY = "payproof.waitlist";

  function $(id) {
    return document.getElementById(id);
  }

  var toggle = $("navToggle");
  var links = $("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var invoice = {
    vendorName: "Harbor & Hearth Produce",
    invoiceNumber: "HH-10482",
    invoiceDate: "2026-12-21",
    dueDate: "2027-01-05",
    po: "PO-4390",
    terms: "Net 15",
    tax: 0,
    subtotal: 414,
    total: 414,
    remitTo: "Harbor & Hearth Produce, PO Box 188, Hood River, OR 97031",
    bankName: "Cedar Ridge Credit Union",
    accountLast4: "4419",
    routingLast4: "2210",
    status: "needs_review",
    lines: [
      { desc: "Roma tomatoes, 25 lb", qty: 8, unit: 28.5, amount: 228 },
      { desc: "Romaine hearts, 24 ct", qty: 6, unit: 31, amount: 186 }
    ]
  };

  var selected = "total";
  var fields = [
    ["vendor", "Vendor", invoice.vendorName, "98%"],
    ["invoiceNumber", "Invoice #", invoice.invoiceNumber, "97%"],
    ["total", "Total", "$414.00", "98%"],
    ["line.0.unit", "Tomato unit price", "$28.50", "94%"],
    ["bank", "Bank details", "Cedar Ridge Credit Union ···4419", "88%"]
  ];

  function drawDemo() {
    var stage = $("provStage");
    var list = $("provFields");
    if (!stage || !list || !window.PayProofDoc) return;
    stage.innerHTML = PayProofDoc.render(invoice, selected).svg;
    list.innerHTML = fields
      .map(function (f) {
        return (
          '<button type="button" class="prov-field" data-demo="' +
          f[0] +
          '" aria-pressed="' +
          (selected === f[0] ? "true" : "false") +
          '"><strong>' +
          f[1] +
          "</strong> " +
          f[2] +
          "<small>Confidence " +
          f[3] +
          " · click to highlight the source</small></button>"
        );
      })
      .join("");
    list.querySelectorAll("[data-demo]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selected = btn.getAttribute("data-demo");
        drawDemo();
        var again = list.querySelector('[data-demo="' + selected + '"]');
        if (again) again.focus();
      });
    });
  }

  drawDemo();

  var form = $("waitlistForm");
  var thanks = $("waitlistThanks");
  if (form) {
    try {
      var saved = JSON.parse(localStorage.getItem(WAIT_KEY) || "null");
      if (saved && saved.email) {
        form.hidden = true;
        thanks.hidden = false;
        thanks.querySelector("[data-email]").textContent = saved.email;
      }
    } catch (e) {}

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var entry = {
        name: $("wlName").value.trim(),
        email: $("wlEmail").value.trim(),
        role: $("wlRole").value,
        at: new Date().toISOString()
      };
      if (!entry.name || !entry.email) return;
      var all = [];
      try {
        all = JSON.parse(localStorage.getItem(WAIT_KEY + ".all") || "[]");
      } catch (err) {
        all = [];
      }
      all.push(entry);
      localStorage.setItem(WAIT_KEY + ".all", JSON.stringify(all));
      localStorage.setItem(WAIT_KEY, JSON.stringify(entry));
      form.hidden = true;
      thanks.hidden = false;
      thanks.querySelector("[data-email]").textContent = entry.email;
    });
  }
})();
