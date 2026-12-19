/* Online orders: customers pay by MoMo Pay on the Live with Passion page, staff approve here. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var NAMES = { HA: "Home Alone", HG: "The Hangover" };
  var ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  var fmt = function (n) { return Number(n).toLocaleString("en-US") + " RWF"; };
  var tm = function (ts) { var d = ts && ts.toDate ? ts.toDate() : new Date(typeof ts === "number" ? ts : Date.now()); if (isNaN(d)) return "just now"; return d.toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" }); };
  var O = [], confirmRej = null, busy = {};
  var SITE = "https://livewithpassion-rw.github.io/";
  function waNum(p) { var d = String(p || "").replace(/\D/g, ""); if (d.indexOf("0") === 0) d = "250" + d.slice(1); else if (d.length === 9 && d[0] === "7") d = "250" + d; return d; }
  function waLink(o) {
    var msg = "Hi " + o.name + "! Your payment is confirmed. Here " + (o.qty > 1 ? "are your " + o.qty + " tickets" : "is your ticket") + " for " + (NAMES[o.show] || o.show) + " at Rooftop Movie Night, Tuesday 22 December. Open them any time here: " + SITE + "?o=" + o.id + " . Show the QR at the door; each ticket works once. See you there! Live with Passion";
    return "https://wa.me/" + waNum(o.phone) + "?text=" + encodeURIComponent(msg);
  }
  function sendRow(o) {
    var row = el("div", "acts");
    var L = (o.tickets || []).map(function (t) { return { code: t.code, show: t.show, num: t.num, name: t.name, price: t.price, pay: t.pay || "MoMo", pop: false }; });
    if (L.length && window.__lwp && window.__lwp.send) {
      window.__lwp.prep(L);
      var b = el("button", "btn", "Send PDF"); b.onclick = function () { window.__lwp.send(L, b); }; row.appendChild(b);
    }
    var a = el("a", "btn g", "Open their WhatsApp"); a.href = waLink(o); a.target = "_blank"; a.rel = "noopener"; row.appendChild(a);
    return row;
  }
  var tabBtn = document.querySelector('nav button[data-t="orders"]');

  function rnd() { var a = new Uint32Array(5), s = ""; crypto.getRandomValues(a); for (var i = 0; i < 5; i++) s += ALPHA[a[i] % ALPHA.length]; return s; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function render() {
    var pend = O.filter(function (o) { return o.status === "pending"; });
    var done = O.filter(function (o) { return o.status !== "pending"; }).slice(0, 30);
    tabBtn.textContent = pend.length ? "Online orders (" + pend.length + ")" : "Online orders";
    document.title = pend.length ? "(" + pend.length + ") Tickets" : "Tickets";
    var box = $("#ordPend"); box.textContent = "";
    if (!pend.length) box.appendChild(el("div", "empty", "No payments waiting. New online orders show up here by themselves."));
    pend.forEach(function (o) {
      var dup = O.filter(function (x) { return x.id !== o.id && x.txid === o.txid && x.status !== "rejected"; });
      var c = el("div", "ord");
      var h = el("div", "ordTop");
      h.appendChild(el("b", null, o.name));
      h.appendChild(el("span", "pill p-out", fmt(o.amount)));
      c.appendChild(h);
      c.appendChild(el("p", null, o.qty + " \u00d7 " + (NAMES[o.show] || o.show) + (o.kind === "squad" ? " (squad)" : "") + " \u00b7 " + o.phone + " \u00b7 " + tm(o.created)));
      if (o.names && o.names.length) c.appendChild(el("p", "note", "Names: " + o.names.join(", ")));
      var tx = el("div", "ordTx"); tx.appendChild(el("span", null, "MoMo transaction ID")); tx.appendChild(el("code", null, o.txid)); c.appendChild(tx);
      if (dup.length) c.appendChild(el("p", "ordWarn", "Warning: this transaction ID was also used on another order (" + dup.map(function (d) { return d.name; }).join(", ") + "). Someone may be reusing a receipt."));
      c.appendChild(el("p", "note", "Check your MoMo texts for a payment of " + fmt(o.amount) + " with this ID before approving."));
      var acts = el("div", "acts");
      var ok = el("button", "btn g", busy[o.id] ? "Approving\u2026" : "Approve and send ticket"); ok.disabled = !!busy[o.id];
      ok.onclick = function () { approve(o); };
      var no = el("button", "btn alt", confirmRej === o.id ? "Tap again to reject" : "Reject");
      no.onclick = function () { if (confirmRej !== o.id) { confirmRej = o.id; render(); return; } confirmRej = null; reject(o); };
      acts.appendChild(ok); acts.appendChild(no); c.appendChild(acts);
      box.appendChild(c);
    });
    var dbox = $("#ordDone"); dbox.textContent = "";
    done.forEach(function (o) {
      var r = el("li"); r.style.flexWrap = "wrap";
      r.appendChild(el("span", null, o.name + " \u00b7 " + o.qty + " \u00d7 " + (NAMES[o.show] || o.show) + " \u00b7 " + o.txid));
      r.appendChild(el("span", "pill " + (o.status === "approved" ? "p-in" : "p-void"), o.status === "approved" ? (o.sentAt ? "Sent" : "Approved") : "Rejected"));
      if (o.status === "approved") { var sr = sendRow(o); sr.style.width = "100%"; r.appendChild(sr); }
      dbox.appendChild(r);
    });
    var jb = $("#ordJust"); jb.textContent = "";
    var just = O.filter(function (o) { return o.status === "approved" && !o.sentAt && o.approvedAt && Date.now() - o.approvedAt < 30 * 60000; });
    just.forEach(function (o) {
      var c = el("div", "ord"); c.style.borderColor = "var(--ok)";
      c.appendChild(el("b", null, "Approved: send " + o.name + " their ticket" + (o.qty > 1 ? "s" : "")));
      c.appendChild(el("p", "note", "Tap Send PDF and pick WhatsApp and their chat, or open their chat and send the link. Their ticket page is already updated."));
      c.appendChild(sendRow(o));
      var d = el("button", "btn alt", "Done, I've sent it"); d.onclick = function () { firebase.firestore().doc("orders/" + o.id).update({ sentAt: Date.now() }); };
      c.appendChild(d); jb.appendChild(c);
    });
    $("#ordDoneWrap").hidden = !done.length;
  }

  function approve(o) {
    var db = firebase.firestore(), T = (window.__lwp && window.__lwp.getT()) || [], cap = (window.__lwp && window.__lwp.getCap()) || 60;
    var used = T.filter(function (t) { return t.show === o.show && !t.void; }).length;
    if (used + o.qty > cap) { alertBox("Not enough seats left for " + NAMES[o.show] + " (" + used + " of " + cap + " taken). Raise the seat count on the Guest list tab, or reject and refund."); return; }
    busy[o.id] = true; render();
    var num = T.filter(function (t) { return t.show === o.show; }).reduce(function (m, t) { return Math.max(m, t.num || 0); }, 0) + 1;
    var price = Math.round(o.amount / o.qty), made = [];
    for (var i = 0; i < o.qty; i++) {
      made.push({ code: o.show + "-" + rnd(), show: o.show, num: num + i, name: (o.names && o.names[i]) || o.name, phone: o.phone, ref: "", pay: "MoMo online", price: price, disc: o.kind === "squad", pop: false, order: o.id, issued: Date.now(), used: null, void: false, reward: "", txid: o.txid });
    }
    var batch = db.batch();
    made.forEach(function (t) { batch.set(db.doc("tickets/" + t.code), t); });
    batch.update(db.doc("orders/" + o.id), {
      status: "approved", approvedAt: Date.now(),
      tickets: made.map(function (t) { return { code: t.code, show: t.show, num: t.num, name: t.name, price: t.price, pay: "MoMo", pop: false }; })
    });
    batch.commit().then(function () { delete busy[o.id]; render(); }, function (e) { delete busy[o.id]; render(); alertBox("Couldn't approve: " + (e && e.message || e)); });
  }
  function reject(o) {
    firebase.firestore().doc("orders/" + o.id).update({ status: "rejected", rejectedAt: Date.now() }).catch(function (e) { alertBox("Couldn't reject: " + (e && e.message || e)); });
  }
  function alertBox(m) { var a = $("#ordMsg"); a.hidden = false; a.textContent = m; setTimeout(function () { a.hidden = true; }, 9000); }

  var unsub = null, first = true, lastPend = 0;
  function start() {
    if (!window.firebase || !firebase.apps || !firebase.apps.length) { setTimeout(start, 500); return; }
    firebase.auth().onAuthStateChanged(function (u) {
      if (unsub) { unsub(); unsub = null; }
      O = []; render();
      if (!u) return;
      unsub = firebase.firestore().collection("orders").orderBy("created", "desc").limit(300).onSnapshot(function (s) {
        O = s.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; });
        var p = O.filter(function (o) { return o.status === "pending"; }).length;
        if (!first && p > lastPend) { try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (e) {} }
        first = false; lastPend = p; render();
      }, function (e) {
        $("#ordPend").textContent = e.code === "permission-denied" ? "Online orders are locked. Paste the new Firestore rules (see the setup steps) and publish them." : "Couldn't load online orders: " + e.message;
      });
    });
  }
  start();
})();
