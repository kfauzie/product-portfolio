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

  // Home greeting: types itself out once on load. Screen readers get the whole text at once;
  // without JavaScript, or with reduced motion, the heading is simply there.
  var typed = $("[data-type]");
  if (typed && !reduce) {
    var text = typed.textContent.trim();
    typed.setAttribute("aria-label", text);
    typed.textContent = "";
    var holder = document.createElement("span");
    holder.setAttribute("aria-hidden", "true");
    var chars = Array.prototype.map.call(Array.from(text), function (c) {
      var s = document.createElement("span");
      s.className = "type-ch";
      s.textContent = c;
      holder.appendChild(s);
      return s;
    });
    var caret = document.createElement("span");
    caret.className = "type-caret";
    holder.insertBefore(caret, chars[0]);
    typed.appendChild(holder);
    var i = 0;
    var step = function () {
      chars[i].classList.add("on");
      i += 1;
      if (i < chars.length) {
        holder.insertBefore(caret, chars[i]);
        setTimeout(step, chars[i - 1].textContent === " " ? 120 : 75);
      } else {
        holder.appendChild(caret);
        setTimeout(function () { caret.classList.add("done"); }, 1800);
      }
    };
    setTimeout(step, 350);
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
