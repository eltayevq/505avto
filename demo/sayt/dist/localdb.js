// claude.ai bazasining o'rnida: ma'lumotlar shu brauzerning localStorage'ida saqlanadi.
// Birinchi kirishda test ma'lumotlari yuklanadi va sanalari bugungi kunga suriladi.
(function () {
  var KALIT = "logo-demo-v1";
  function bugun() {
    var d = new Date(Date.now() + 5 * 3600 * 1000); // Toshkent vaqti
    return d.toISOString().slice(0, 10);
  }
  function kunFarqi(a, b) {
    return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  }
  function sanaSur(s, n) {
    var d = new Date(Date.parse(s.slice(0, 10) + "T00:00:00Z") + n * 86400000);
    return d.toISOString().slice(0, 10) + s.slice(10);
  }
  var SANA = /^\d{4}-\d{2}-\d{2}($|T)/;
  function sur(x, n) {
    if (typeof x === "string") return SANA.test(x) ? sanaSur(x, n) : x;
    if (Array.isArray(x)) return x.map(function (y) { return sur(y, n); });
    if (x && typeof x === "object") {
      var r = {};
      for (var k in x) r[SANA.test(k) ? sanaSur(k, n) : k] = sur(x[k], n);
      return r;
    }
    return x;
  }
  var S = null;
  try { S = JSON.parse(localStorage.getItem(KALIT) || "null"); } catch (e) { S = null; }
  if (!S) S = sur(window.__SEED, kunFarqi(window.__SEED_SANA, bugun()));
  function saqla() {
    try { localStorage.setItem(KALIT, JSON.stringify(S)); } catch (e) { /* xotira to'lsa ham ishlayveradi */ }
  }
  saqla();
  window.demoniTozala = function () { localStorage.removeItem(KALIT); location.reload(); };

  var tingl = {};
  function xabar(kol) { (tingl[kol] || []).forEach(function (f) { f(); }); }
  function nusxa(d) { return JSON.parse(JSON.stringify(d)); }
  function snap(kol) {
    return { docs: Object.keys(S[kol] || {}).map(function (id) { return { id: id, data: function () { return nusxa(S[kol][id]); } }; }) };
  }
  var db = {
    collection: function (kol) {
      return {
        doc: function (id) {
          return {
            set: function (d) { (S[kol] = S[kol] || {})[id] = nusxa(d); saqla(); setTimeout(function () { xabar(kol); }, 0); return Promise.resolve(); },
            delete: function () { if (S[kol]) delete S[kol][id]; saqla(); setTimeout(function () { xabar(kol); }, 0); return Promise.resolve(); },
          };
        },
        onSnapshot: function (n) {
          var f = function () { n(snap(kol)); };
          (tingl[kol] = tingl[kol] || []).push(f);
          setTimeout(f, 0);
          return function () { tingl[kol] = tingl[kol].filter(function (g) { return g !== f; }); };
        },
      };
    },
    doc: function (p) {
      var q = p.split("/");
      return {
        onSnapshot: function (n) {
          var f = function () { n({ exists: !!(S[q[0]] && S[q[0]][q[1]]), data: function () { return S[q[0]] && nusxa(S[q[0]][q[1]]); } }); };
          (tingl[q[0]] = tingl[q[0]] || []).push(f);
          setTimeout(f, 0);
          return function () {};
        },
      };
    },
  };
  window.claude = { use: function (n) { return Promise.resolve(n === "db" ? db : null); } };
})();
