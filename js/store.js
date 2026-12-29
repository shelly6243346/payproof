(function (global) {
  "use strict";

  var KEY = "payproof.v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function freshState() {
    var s = global.PayProofSample;
    return {
      company: clone(s.COMPANY),
      vendors: clone(s.VENDORS),
      pos: clone(s.POS),
      receipts: clone(s.RECEIPTS),
      invoices: clone(s.INVOICES),
      rules: clone(s.RULES),
      settings: clone(s.SETTINGS),
      activity: clone(s.ACTIVITY),
      waitlist: [],
      paymentPlan: [],
      seededAt: new Date().toISOString()
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) {
        var seeded = freshState();
        save(seeded);
        return seeded;
      }
      return JSON.parse(raw);
    } catch (err) {
      var fallback = freshState();
      save(fallback);
      return fallback;
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function reset() {
    var state = freshState();
    var existing = null;
    try {
      existing = JSON.parse(localStorage.getItem(KEY) || "null");
    } catch (e) {
      existing = null;
    }
    if (existing && existing.waitlist) state.waitlist = existing.waitlist;
    save(state);
    return state;
  }

  function log(state, actor, action, detail) {
    state.activity.unshift({
      at: new Date().toISOString(),
      actor: actor,
      action: action,
      detail: detail
    });
  }

  global.PayProofStore = {
    KEY: KEY,
    load: load,
    save: save,
    reset: reset,
    freshState: freshState,
    log: log,
    clone: clone
  };
})(window);
