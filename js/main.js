/* Youth Tribe — site behaviour (vanilla JS, no libraries) */
(function () {
  "use strict";

  var config = window.SITE_CONFIG || { links: {}, contact: {} };
  var root = document.documentElement;
  root.classList.add("js");

  /* ---------- Toast message ---------- */
  var toastEl, toastTimer;
  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2600);
  }

  /* ---------- Links & contact details from site-config.js ---------- */
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var url = (config.links || {})[a.getAttribute("data-link")];
    if (url && url !== "#") {
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    } else {
      a.href = "#";
      a.addEventListener("click", function (e) {
        e.preventDefault();
        toast("This link is coming soon.");
      });
    }
  });

  document.querySelectorAll("[data-email]").forEach(function (a) {
    var email = (config.contact || {})[a.getAttribute("data-email")];
    if (!email) return;
    a.href = "mailto:" + email;
    var label = a.querySelector("[data-email-text]") || a;
    label.textContent = email;
  });

  document.querySelectorAll("[data-phone]").forEach(function (a) {
    var phone = (config.contact || {}).phone;
    if (!phone) return;
    a.href = "tel:" + phone.replace(/[^\d+]/g, "");
    var label = a.querySelector("[data-phone-text]") || a;
    label.textContent = phone;
  });

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  function setMenu(open) {
    document.body.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("nav-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 1181px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ---------- Reveal sections on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Activities: schedule filter ---------- */
  var filterBar = document.querySelector("[data-filter-bar]");
  if (filterBar) {
    var items = document.querySelectorAll("[data-category]");
    var empty = document.querySelector("[data-filter-empty]");
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var filter = btn.getAttribute("data-filter");
      filterBar.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      var shown = 0;
      items.forEach(function (li) {
        var match = filter === "all" || li.getAttribute("data-category") === filter;
        li.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  }

  /* ---------- Screenshot slider ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-slider]"), function (slider) {
    var track = slider.querySelector(".slider__track");
    var slides = slider.querySelectorAll(".slider__slide");
    var dotsWrap = slider.querySelector(".slider__dots");
    var n = slides.length, index = 0, timer = null;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dots = [];
    for (var d = 0; d < n; d++) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slider__dot";
      dot.setAttribute("aria-label", "Show screenshot " + (d + 1));
      dot.addEventListener("click", (function (i) { return function () { go(i); restart(); }; })(d));
      dotsWrap.appendChild(dot);
      dots.push(dot);
    }
    function go(i) {
      index = (i + n) % n;
      track.style.transform = "translateX(" + (-100 * index) + "%)";
      Array.prototype.forEach.call(slides, function (s, k) { s.setAttribute("aria-hidden", String(k !== index)); });
      dots.forEach(function (dt, k) { dt.setAttribute("aria-current", String(k === index)); });
    }
    function stop() { clearInterval(timer); timer = null; }
    function restart() { stop(); if (!still && n > 1) timer = setInterval(function () { go(index + 1); }, 4500); }
    slider.querySelector(".slider__prev").addEventListener("click", function () { go(index - 1); restart(); });
    slider.querySelector(".slider__next").addEventListener("click", function () { go(index + 1); restart(); });
    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", restart);
    slider.addEventListener("focusin", stop);
    slider.addEventListener("focusout", restart);
    var startX = null;
    slider.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; stop(); }, { passive: true });
    slider.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      startX = null; restart();
    });
    go(0);
    restart();
  });

  /* ---------- Gallery lightbox ---------- */
  var shots = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  if (shots.length) {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photo viewer");
    box.innerHTML =
      '<span class="lightbox__count mono"></span>' +
      '<button class="lightbox__btn lightbox__close" type="button" aria-label="Close photo"><svg class="icon" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lightbox__btn lightbox__prev" type="button" aria-label="Previous photo"><svg class="icon" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>' +
      '<button class="lightbox__btn lightbox__next" type="button" aria-label="Next photo"><svg class="icon" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '<figure><img alt=""><figcaption><span class="mono mono--accent"></span><span class="h4"></span></figcaption></figure>';
    document.body.appendChild(box);

    var img = box.querySelector("img");
    var meta = box.querySelector("figcaption .mono");
    var title = box.querySelector("figcaption .h4");
    var count = box.querySelector(".lightbox__count");
    var current = 0, lastFocus = null;

    function show(i) {
      current = (i + shots.length) % shots.length;
      var s = shots[current];
      img.src = s.getAttribute("href") || s.getAttribute("data-src");
      img.alt = s.getAttribute("data-title") || "";
      meta.textContent = s.getAttribute("data-meta") || "";
      title.textContent = s.getAttribute("data-title") || "";
      count.textContent = (current + 1) + " / " + shots.length;
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      box.classList.add("is-open");
      document.body.style.overflow = "hidden";
      box.querySelector(".lightbox__close").focus();
    }
    function close() {
      box.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }

    shots.forEach(function (s, i) {
      s.addEventListener("click", function (e) { e.preventDefault(); open(i); });
    });
    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.querySelector(".lightbox__prev").addEventListener("click", function () { show(current - 1); });
    box.querySelector(".lightbox__next").addEventListener("click", function () { show(current + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "Tab") {
        var f = box.querySelectorAll("button");
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Connect form → opens the visitor's email app ---------- */
  var form = document.getElementById("connect-form");
  if (form) {
    var status = document.getElementById("form-status");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["name", "email", "message"].forEach(function (id) {
        var input = form.elements[id];
        var field = input.closest(".field");
        var valid = input.value.trim() !== "" && (id !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim()));
        field.classList.toggle("is-invalid", !valid);
        input.setAttribute("aria-invalid", String(!valid));
        if (!valid && ok) { input.focus(); ok = false; }
      });
      if (!ok) return;

      var to = (config.contact || {}).youthEmail || "";
      var name = form.elements.name.value.trim();
      var subject = "Youth Tribe Connect Card from " + name;
      var body =
        "Name: " + name + "\n" +
        "Email: " + form.elements.email.value.trim() + "\n\n" +
        form.elements.message.value.trim() + "\n";
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

      status.querySelector("[data-status-email]").textContent = to;
      status.classList.add("is-visible");
    });
    form.addEventListener("input", function (e) {
      var field = e.target.closest(".field");
      if (field && field.classList.contains("is-invalid") && e.target.value.trim()) {
        field.classList.remove("is-invalid");
        e.target.removeAttribute("aria-invalid");
      }
    });
  }
})();
