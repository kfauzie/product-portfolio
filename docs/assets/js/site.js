// Kevin Fauzie, product portfolio. Small progressive enhancements; every page works without this file.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // Header border once the page scrolls
  var header = $(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Count a number up from zero once, keeping its final text (the static HTML holds the real value)
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var final = el.textContent;
    if (reduce || isNaN(target)) return;
    var start = null, dur = 1100;
    function frame(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (k < 1) requestAnimationFrame(frame); else el.textContent = final;
    }
    requestAnimationFrame(frame);
  }

  // Reveal on scroll, and start count-ups when they come into view
  var targets = $$(".reveal, [data-inview], [data-count]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        if (e.target.hasAttribute("data-count")) countUp(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -5% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("in"); });
  }

  // Tiles: soft glow follows the pointer
  $$(".tile").forEach(function (tile) {
    tile.addEventListener("pointermove", function (e) {
      var r = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", (e.clientX - r.left) + "px");
      tile.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  // Home: select a principle, highlight the steps that show it
  var evidence = $(".evidence");
  var principleButtons = $$(".principle[data-p]");
  if (evidence && principleButtons.length) {
    var status = $(".evidence .status");
    var select = function (p) {
      var n = 0;
      principleButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-p") === p)); });
      $$(".ev-step", evidence).forEach(function (a) {
        var on = a.getAttribute("data-p").split(" ").indexOf(p) > -1;
        a.classList.toggle("on", on);
        if (on) {
          n++;
          a.href = a.href.replace(/([?&])p=\d/, "$1p=" + p);
        }
      });
      evidence.setAttribute("data-active", p);
      if (status) status.textContent = n + (n === 1 ? " step" : " steps") + " for principle " + p;
    };
    principleButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        select(b.getAttribute("data-p"));
        // Stacked layout: bring the highlighted steps into view
        if (window.matchMedia("(max-width: 56rem)").matches) {
          var r = evidence.getBoundingClientRect();
          if (r.top > window.innerHeight * 0.6) evidence.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      });
    });
    select("1");
  }

  // Case study: highlight the steps for one principle (from a tag, the side filter, or ?p= in the link)
  var steps = $$(".step[data-p]");
  if (steps.length) {
    var bar = $(".highlight-bar");
    var barText = bar && $(".hb-text", bar);
    var toggles = $$("[data-highlight-p]");
    var labelFor = function (p) {
      var f = $('.filter [data-highlight-p="' + p + '"]');
      return f ? f.textContent.trim() : "Principle " + p;
    };
    var current = null;
    var setHighlight = function (p, fromUrl) {
      current = p;
      var n = 0;
      steps.forEach(function (s) {
        var on = !!p && s.getAttribute("data-p").split(" ").indexOf(p) > -1;
        s.classList.toggle("on", on);
        if (on) n++;
      });
      toggles.forEach(function (t) { t.setAttribute("aria-pressed", String(t.getAttribute("data-highlight-p") === p)); });
      if (p) document.body.setAttribute("data-highlight", p); else document.body.removeAttribute("data-highlight");
      if (bar) {
        bar.classList.toggle("show", !!p);
        bar.setAttribute("aria-hidden", String(!p));
        if (p && barText) barText.innerHTML = "Highlighting <b></b> · " + n + (n === 1 ? " step" : " steps");
        if (p && barText) $("b", barText).textContent = labelFor(p);
      }
      if (!fromUrl && window.history && history.replaceState) {
        var url = new URL(window.location.href);
        if (p) url.searchParams.set("p", p); else url.searchParams.delete("p");
        url.hash = "";
        history.replaceState(null, "", url.toString());
      }
    };
    toggles.forEach(function (t) {
      t.addEventListener("click", function () {
        var p = t.getAttribute("data-highlight-p");
        setHighlight(current === p ? null : p);
      });
    });
    if (bar) $("button", bar).addEventListener("click", function () { setHighlight(null); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && current) setHighlight(null); });
    var fromLink = new URLSearchParams(window.location.search).get("p");
    if (fromLink && /^[1-6]$/.test(fromLink)) setHighlight(fromLink, true);
  }

  // Case study: side navigation follows the section in view
  var tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        tocLinks.forEach(function (a) { a.classList.remove("current"); });
        var a = byId[e.target.id];
        if (a) a.classList.add("current");
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) sio.observe(s); });
  }

  // ExaCare: the rail fills as you read down it
  var rail = $(".rail");
  if (rail) {
    var items = $$(":scope > li", rail);
    var update = function () {
      var r = rail.getBoundingClientRect();
      var mid = window.innerHeight * 0.55;
      var fill = reduce ? 1 : Math.max(0, Math.min(1, (mid - r.top) / r.height));
      rail.style.setProperty("--fill", fill.toFixed(3));
      items.forEach(function (li) { li.classList.toggle("passed", reduce || li.getBoundingClientRect().top < mid); });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }
})();
