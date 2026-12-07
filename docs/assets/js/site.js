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

  // Typed text: the hero greeting, on load.
  // Ghost letters hold the space, the caret blinks briefly, then letters type in to full colour.
  // Runs once; screen readers get the whole text at once; no animation with reduced motion or without JavaScript.
  // pace: [shortest, longest] milliseconds per letter
  function typeOut(el, pace) {
    var text = el.textContent.trim();
    var sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    var holder = document.createElement("span");
    holder.setAttribute("aria-hidden", "true");
    var chars = Array.from(text).map(function (c) {
      var s = document.createElement("span");
      s.className = "type-ch";
      s.textContent = c;
      holder.appendChild(s);
      return s;
    });
    var caret = document.createElement("span");
    caret.className = "type-caret";
    holder.insertBefore(caret, chars[0]);
    el.textContent = "";
    el.appendChild(sr);
    el.appendChild(holder);
    return function start() {
      var i = 0;
      var step = function () {
        chars[i].classList.add("on");
        i += 1;
        if (i < chars.length) {
          holder.insertBefore(caret, chars[i]);
          setTimeout(step, pace[0] + Math.random() * (pace[1] - pace[0]));
        } else {
          holder.appendChild(caret);
          setTimeout(function () { caret.classList.add("done"); }, 900);
        }
      };
      setTimeout(step, 400);
    };
  }
  if (!reduce) {
    var hero = $('[data-type="load"]');
    if (hero) { var startHero = typeOut(hero, [70, 100]); setTimeout(startHero, 300); }

  }

  // Email pills (header, contact band, pop-up): copy the address (the button only appears when the clipboard is available)
  var canCopy = !!(navigator.clipboard && window.isSecureContext);
  function initPill(pill) {
      var copyBtn = $(".copy-btn", pill), link = $(".email-link", pill), done = $(".copy-done", pill);
      if (!canCopy || !copyBtn || !link) return;
      copyBtn.hidden = false;
      copyBtn.addEventListener("click", function () {
        var address = link.textContent;
        link.style.minWidth = link.offsetWidth + "px";  // keep the pill the same width while it says "Email copied"
        navigator.clipboard.writeText(copyBtn.getAttribute("data-copy")).then(function () {
          copyBtn.classList.add("done");
          link.textContent = "Email copied";
          if (done) done.textContent = "Email copied";
          setTimeout(function () { copyBtn.classList.remove("done"); link.textContent = address; if (done) done.textContent = ""; }, 2000);
        });
      });
  }
  $$(".email-pill").forEach(initPill);

  // Let's chat (header button): open the page's contact section in a small pop-up.
  // Without JavaScript, or without <dialog> support, the button still jumps to the contact section.
  var chatBtn = $('.site-header a.btn-primary[href="#contact"]');
  var contactInner = $("#contact .contact-inner");
  if (chatBtn && contactInner && window.HTMLDialogElement) {
    var pop = document.createElement("dialog");
    pop.className = "chat-pop";
    pop.setAttribute("aria-labelledby", "chat-pop-title");
    var body = contactInner.cloneNode(true);
    body.classList.remove("reveal", "in");
    $$("[id]", body).forEach(function (el) { el.removeAttribute("id"); });
    var title = $("h2", body);
    if (title) title.id = "chat-pop-title";
    var close = document.createElement("button");
    close.type = "button";
    close.className = "chat-pop-close";
    close.setAttribute("aria-label", "Close");
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    close.addEventListener("click", function () { pop.close(); });
    pop.appendChild(close);
    pop.appendChild(body);
    document.body.appendChild(pop);
    $$(".email-pill", pop).forEach(initPill);
    // a click on the backdrop (outside the pop-up) closes it
    pop.addEventListener("click", function (e) {
      var r = pop.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) pop.close();
    });
    chatBtn.addEventListener("click", function (e) {
      e.preventDefault();
      // line the pop-up up under the button
      var r = chatBtn.getBoundingClientRect();
      pop.style.top = Math.round(r.bottom + 10) + "px";
      pop.style.right = Math.max(16, Math.round(window.innerWidth - r.right)) + "px";
      pop.showModal();
      close.focus();
    });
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

  // Case study timeline: each step fades up 12px once, as it scrolls into view. Steps on screen at load,
  // and (arriving from a "See how" link) the target step and everything above it, show at once.
  var steps = $$(".step");
  if (steps.length && !reduce && "IntersectionObserver" in window) {
    var hashTarget = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    var targetIdx = hashTarget ? steps.indexOf(hashTarget) : -1;
    var viewTop = hashTarget && targetIdx >= 0 ? hashTarget.getBoundingClientRect().top + window.scrollY - 100 : window.scrollY;
    var waiting = steps.filter(function (el, i) {
      if (i <= targetIdx) return false;
      var top = el.getBoundingClientRect().top + window.scrollY;
      return top > viewTop + window.innerHeight;
    });
    waiting.forEach(function (el) { el.classList.add("step-wait"); });
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("step-anim");
        e.target.classList.remove("step-wait");
        sio.unobserve(e.target);
      });
    }, { threshold: 0.2 });
    // a frame later, so the hidden state is painted before any step animates in
    requestAnimationFrame(function () { waiting.forEach(function (el) { sio.observe(el); }); });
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
