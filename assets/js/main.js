/* Esma Nisa Orta — Portfolyo etkileşimleri */
(function () {
  "use strict";

  var isEnglish = document.documentElement.lang === "en";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tıklama sesleri (Web Audio) ---------- */
  var soundToggle = document.querySelector(".sound-toggle");
  var soundOn = true;
  try {
    if (window.localStorage.getItem("eno-sound") === "off") soundOn = false;
  } catch (e) {}
  var audioCtx = null;
  var AudioCtor = window.AudioContext || window.webkitAudioContext;

  function getAudioContext() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        try {
          audioCtx.resume();
        } catch (e) {}
      }
      return audioCtx;
    }
    if (!AudioCtor) return null;
    try {
      audioCtx = new AudioCtor();
    } catch (e) {
      return null;
    }
    return audioCtx;
  }

  function tone(ctx, start, freqStart, freqEnd, duration, volume, type) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== freqStart) osc.frequency.exponentialRampToValueAtTime(freqEnd, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function playSound(kind) {
    if (!soundOn) return;
    var ctx = getAudioContext();
    if (!ctx) return;
    try {
      var t = ctx.currentTime + 0.005;
      if (kind === "open") {
        tone(ctx, t, 520, 760, 0.11, 0.07, "sine");
        tone(ctx, t + 0.035, 1040, 1240, 0.07, 0.035, "triangle");
      } else if (kind === "close") {
        tone(ctx, t, 640, 380, 0.1, 0.06, "sine");
      } else {
        tone(ctx, t, 900, 620, 0.055, 0.055, "triangle");
      }
    } catch (e) {}
  }

  function updateSoundUI() {
    if (!soundToggle) return;
    soundToggle.setAttribute("aria-pressed", String(soundOn));
    var label = soundOn
      ? (isEnglish ? "Turn off click sounds" : "Tıklama seslerini kapat")
      : (isEnglish ? "Turn on click sounds" : "Tıklama seslerini aç");
    soundToggle.setAttribute("aria-label", label);
    soundToggle.setAttribute("title", label);
  }

  if (soundToggle && AudioCtor) {
    var soundItem = soundToggle.closest(".nav-sound");
    if (soundItem) soundItem.hidden = false;
    updateSoundUI();
    soundToggle.addEventListener("click", function () {
      soundOn = !soundOn;
      try {
        window.localStorage.setItem("eno-sound", soundOn ? "on" : "off");
      } catch (e) {}
      updateSoundUI();
      if (soundOn) playSound("click");
    });
  }

  /* Genel tıklama sesi: düğmeler ve bağlantılar (özel sesi olanlar hariç) */
  document.addEventListener(
    "click",
    function (event) {
      if (typeof event.button === "number" && event.button !== 0) return;
      var target = event.target.closest("button, a[href]");
      if (!target) return;
      if (target.hasAttribute("data-sound")) return;
      var href = target.getAttribute("href") || "";
      if (href.charAt(0) === "#") return;
      playSound("click");
    },
    true
  );

  /* ---------- Sabit menü: kaydırma kenarlığı ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobil menü ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var siteNav = document.getElementById("siteNav");
  if (navToggle && siteNav) {
    navToggle.setAttribute("data-sound", "menu");
    var setMenu = function (open) {
      document.body.classList.toggle("nav-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open
        ? (isEnglish ? "Close menu" : "Menüyü kapat")
        : (isEnglish ? "Open menu" : "Menüyü aç"));
    };
    navToggle.addEventListener("click", function () {
      var willOpen = !document.body.classList.contains("nav-open");
      setMenu(willOpen);
      playSound(willOpen ? "open" : "close");
    });
    siteNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
        setMenu(false);
        navToggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960 && document.body.classList.contains("nav-open")) setMenu(false);
    });
  }

  /* ---------- Sayfalar arası yumuşak geçiş ---------- */
  var veil = document.querySelector(".page-veil");
  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest("a");
    if (!link) return;
    if (link.hasAttribute("download") || link.target === "_blank" || link.hasAttribute("data-no-transition")) return;
    var href = link.getAttribute("href");
    if (!href) return;
    if (href.charAt(0) === "#" || /^(mailto:|tel:|https?:)/i.test(href)) return;
    if (!veil || reduceMotion) return;
    event.preventDefault();
    document.documentElement.classList.add("is-leaving");
    window.setTimeout(function () {
      window.location.href = href;
    }, 230);
  });

  window.addEventListener("pageshow", function () {
    document.documentElement.classList.remove("is-leaving");
  });

  /* ---------- Scroll ile belirme ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealEls = document.querySelectorAll("[data-reveal]");
    if (revealEls.length) {
      document.documentElement.classList.add("reveal-ready");
      document.querySelectorAll("[data-reveal-group]").forEach(function (group) {
        var children = group.querySelectorAll("[data-reveal]");
        children.forEach(function (child, index) {
          child.style.setProperty("--reveal-delay", Math.min(index * 80, 480) + "ms");
        });
      });
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
      );
      revealEls.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* ---------- Proje filtresi ---------- */
  var filterBar = document.querySelector("[data-filter-bar]");
  if (filterBar) {
    var filterButtons = Array.prototype.slice.call(filterBar.querySelectorAll("button[data-filter]"));
    var filterCards = Array.prototype.slice.call(document.querySelectorAll("[data-cat]"));
    var emptyNote = document.querySelector("[data-empty-note]");
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter");
        filterButtons.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === button));
        });
        var shown = 0;
        filterCards.forEach(function (card) {
          var match = filter === "all" || card.getAttribute("data-cat") === filter;
          card.hidden = !match;
          if (match) shown += 1;
        });
        if (emptyNote) emptyNote.style.display = shown ? "none" : "block";
      });
    });
  }

  /* ---------- Görsel büyütme ---------- */
  var lightboxItems = document.querySelectorAll("[data-lightbox]");
  if (lightboxItems.length) {
    var dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", isEnglish ? "Image preview" : "Görsel önizleme");
    dialog.innerHTML =
      '<div class="lightbox-body">' +
      '<button class="lightbox-close" type="button" aria-label="' + (isEnglish ? "Close" : "Kapat") + '" data-sound="close">×</button>' +
      '<img alt="">' +
      "<p></p>" +
      "</div>";
    document.body.appendChild(dialog);
    var dialogImg = dialog.querySelector("img");
    var dialogCaption = dialog.querySelector("p");
    var closeBtn = dialog.querySelector(".lightbox-close");

    lightboxItems.forEach(function (item) {
      item.setAttribute("data-sound", "open");
      item.addEventListener("click", function () {
        var sourceImg = item.querySelector("img");
        var full = item.getAttribute("data-full") || (sourceImg ? sourceImg.currentSrc || sourceImg.src : "");
        var caption = item.getAttribute("data-caption") || (sourceImg ? sourceImg.alt : "");
        dialogImg.src = full;
        dialogImg.alt = sourceImg ? sourceImg.alt : "";
        dialogCaption.textContent = caption;
        dialogCaption.hidden = !caption;
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
          playSound("open");
        } else {
          window.open(full, "_blank", "noopener");
        }
      });
    });

    closeBtn.addEventListener("click", function () {
      dialog.close();
    });
    dialog.addEventListener("close", function () {
      playSound("close");
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  /* ---------- Dil menüsü: dışarı tıklama / Escape ile kapat ---------- */
  document.addEventListener("click", function (event) {
    document.querySelectorAll(".lang-switch[open]").forEach(function (d) {
      if (!d.contains(event.target)) d.removeAttribute("open");
    });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      document.querySelectorAll(".lang-switch[open]").forEach(function (d) {
        d.removeAttribute("open");
      });
    }
  });

  /* ---------- E-posta kopyala ---------- */
  var copyBtn = document.querySelector("[data-copy-email]");
  if (copyBtn) {
    var status = document.querySelector("[data-copy-status]");
    var email = copyBtn.getAttribute("data-copy-email");
    copyBtn.addEventListener("click", function () {
      var done = function (ok) {
        if (!status) return;
        status.textContent = ok
          ? (isEnglish ? "Email address copied." : "E-posta adresi kopyalandı.")
          : (isEnglish ? "Could not copy; you can select the address manually." : "Kopyalanamadı; adresi elle seçebilirsiniz.");
        window.setTimeout(function () {
          status.textContent = "";
        }, 2600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () {
            done(true);
          },
          function () {
            done(false);
          }
        );
      } else {
        try {
          var ta = document.createElement("textarea");
          ta.value = email;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand("copy");
          document.body.removeChild(ta);
          done(ok);
        } catch (err) {
          done(false);
        }
      }
    });
  }
})();
