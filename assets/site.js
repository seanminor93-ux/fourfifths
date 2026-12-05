// Four Fifths — small enhancements. Every page works without this file.
(function () {
  // Shelf arrows + arrow keys
  document.querySelectorAll("[data-shelf]").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = document.getElementById(b.getAttribute("data-target"));
      if (s) s.scrollBy({ left: Number(b.getAttribute("data-shelf")) * s.clientWidth * 0.8, behavior: "smooth" });
    });
  });
  document.querySelectorAll(".shelf").forEach(function (s) {
    s.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { s.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 260, behavior: "smooth" }); e.preventDefault(); }
    });
  });

  // Segmented-control sliding indicator
  function placeSeg() {
    document.querySelectorAll(".seg").forEach(function (seg) {
      var on = seg.querySelector('[aria-pressed="true"]'), ind = seg.querySelector(".seg-ind");
      if (on && ind) { ind.style.left = on.offsetLeft + "px"; ind.style.width = on.offsetWidth + "px"; }
    });
  }

  // Reviews index filters
  var idx = document.querySelector("[data-index]");
  if (idx) {
    var state = { genre: "All", seal: false, view: "grid" };
    try { var v = localStorage.getItem("ff-view"); if (v === "list" || v === "grid") state.view = v; } catch (e) {}
    function apply() {
      var shown = 0;
      idx.querySelectorAll("[data-genre]").forEach(function (el) {
        var ok = (state.genre === "All" || el.getAttribute("data-genre") === state.genre) && (!state.seal || Number(el.getAttribute("data-score")) >= 4);
        el.hidden = !ok; if (ok && el.closest("[data-mode]").getAttribute("data-mode") === state.view) shown++;
      });
      idx.querySelectorAll("[data-mode]").forEach(function (m) { m.hidden = m.getAttribute("data-mode") !== state.view; });
      idx.querySelector("[data-empty]").hidden = shown > 0;
      idx.querySelectorAll("[data-g]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-g") === state.genre)); });
      idx.querySelectorAll("[data-v]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === state.view)); });
      var so = idx.querySelector("[data-seal]"); if (so) so.setAttribute("aria-pressed", String(state.seal));
      placeSeg();
    }
    idx.querySelectorAll("[data-g]").forEach(function (b) { b.addEventListener("click", function () { state.genre = b.getAttribute("data-g"); apply(); }); });
    idx.querySelectorAll("[data-v]").forEach(function (b) { b.addEventListener("click", function () { state.view = b.getAttribute("data-v"); try { localStorage.setItem("ff-view", state.view); } catch (e) {} apply(); }); });
    var so = idx.querySelector("[data-seal]"); if (so) so.addEventListener("click", function () { state.seal = !state.seal; apply(); });
    var g = new URLSearchParams(location.search).get("genre"); if (g) state.genre = g;
    apply();
  }
  window.addEventListener("resize", placeSeg);
  requestAnimationFrame(placeSeg);

  // Newsletter (signups open at launch)
  document.querySelectorAll("[data-signup]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      var n = f.parentElement.querySelector("[data-note]");
      if (!f.getAttribute("action") || !window.fetch) return; // no provider: plain post; no fetch: post in a new tab
      e.preventDefault();
      var b = f.querySelector("button"); if (b) b.disabled = true;
      fetch(f.action, { method: "POST", mode: "no-cors", body: new FormData(f) }).then(function () {
        if (n) { n.textContent = "Almost done. Check your inbox and tap the link to confirm."; n.classList.add("ok"); }
        f.reset();
      }, function () { f.submit(); }).then(function () { if (b) b.disabled = false; });
    });
  });

  // Share / copy link
  document.querySelectorAll("[data-share]").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = b.getAttribute("data-share"), title = document.title;
      if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
      var done = function () { b.textContent = "Link copied"; };
      try { navigator.clipboard.writeText(url).then(done, function () { b.textContent = url; }); } catch (e) { b.textContent = url; }
    });
  });
  // Gentle scroll-in: covers and cards rise in once. Skipped with reduced motion or without IntersectionObserver.
  try {
    if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var els = document.querySelectorAll(".item, .bento .tile, .ranked li, .boards, .facts, .grid + .shead, .tracks li");
      document.documentElement.classList.add("ff-motion");
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("ff-in"); io.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      els.forEach(function (el) {
        var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty("--d", (Math.min(sib, 5) * 0.07) + "s");
        el.classList.add("ff-reveal"); io.observe(el);
      });
      // Safety net: never leave anything hidden
      setTimeout(function () { els.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("ff-in"); }); }, 1500);
    }
  } catch (e) { document.documentElement.classList.remove("ff-motion"); }
})();
