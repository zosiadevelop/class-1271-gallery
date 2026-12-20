/* گالری و تیتراژ */

    (function () {
      "use strict";

      /* ================================================================
         ⬇⬇⬇  محل تغییر تصاویر گالری  ⬇⬇⬇
         ================================================================
         src    → آدرس تصویر
         tag    → برچسب کوچک بالای عنوان
         title  → عنوان نمایشی روی کارت
         glow   → رنگ هاله به‌صورت RGB بدون rgba()
         ================================================================ */
      var galleryImages = [

        /* ───── تصویر ۱ ───── */
        {
          src: "assets/images/1.jpg",
          tag: "01 / Friends",
          title: "دورهمی رفقا",
          glow: "124,144,255"
        },

        /* ───── تصویر ۲ ───── */
        {
          src: "assets/images/2.jpg",
          tag: "02 / Class Photo",
          title: "عکس یادگاری کلاس",
          glow: "255,170,120"
        },

        /* ───── تصویر ۳ ───── */
        {
          src: "assets/images/3.jpg",
          tag: "03 / Memento",
          title: "سال دهم، زنگ جامعه‌شناسی",
          glow: "78,186,255"
        },

        /* ───── تصویر ۴ ───── */
        {
          src: "assets/images/4.jpg",
          tag: "04 / Memento",
          title: "سال دهم، زنگ ادبیات فارسی",
          glow: "94,214,148"
        },

        /* ───── تصویر ۵ ───── */
        {
          src: "assets/images/IMG_20261207_132201_180.jpg",
          tag: "05 / Memory",
          title: "عکس گروهی کلاس",
          glow: "255,196,128"
        },

        /* ───── تصویر ۶ ───── */
        {
          src: "assets/images/IMG_20261207_132201_363.jpg",
          tag: "06 / Memory",
          title: "خاطره‌ی آخر سال",
          glow: "168,124,255"
        }

      ];
      /* ⬆⬆⬆  پایان محل تغییر تصاویر  ⬆⬆⬆ */


      /* ---------- المان‌ها ---------- */
      var galleryPage = document.getElementById("gallery-page");
      var track = document.getElementById("gtrack");
      var pauseBtn = document.getElementById("gpauseBtn");
      var playBtn = document.getElementById("gplayBtn");
      var galleryWindow = document.querySelector("#gallery-page .gallery-window");

      if (!galleryPage || !track || !pauseBtn || !playBtn) return;

      var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      /* ---------- ساخت کارت ---------- */
      function createCard(item) {
        var card = document.createElement("div");
        card.className = "gallery-card";
        card.style.setProperty("--glow", item.glow || "255,255,255");

        /* دسترس‌پذیری */
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.setAttribute("aria-label", "بزرگ‌نمایی " + item.title);
        card.setAttribute("aria-expanded", "false");

        var img = document.createElement("img");
        img.src = item.src;
        img.alt = item.title;
        img.loading = "lazy";
        img.decoding = "async";
        img.draggable = false;

        var glow = document.createElement("span");
        glow.className = "card-glow";
        glow.setAttribute("aria-hidden", "true");

        var glare = document.createElement("span");
        glare.className = "card-glare";
        glare.setAttribute("aria-hidden", "true");

        var shine = document.createElement("span");
        shine.className = "card-shine";
        shine.setAttribute("aria-hidden", "true");

        var info = document.createElement("div");
        info.className = "card-info";
        info.innerHTML =
          '<span class="ci-tag">' + item.tag + '</span>' +
          "<h3>" + item.title + "</h3>";

        card.appendChild(img);
        card.appendChild(glow);
        card.appendChild(glare);
        card.appendChild(shine);
        card.appendChild(info);

        card.addEventListener("pointermove", function (e) {
          var rect = card.getBoundingClientRect();
          var nx = (e.clientX - rect.left) / rect.width;
          var ny = (e.clientY - rect.top) / rect.height;
          card.style.setProperty("--mx", (nx * 100).toFixed(2) + "%");
          card.style.setProperty("--my", (ny * 100).toFixed(2) + "%");
        });

        return card;
      }

      galleryImages.forEach(function (item) {
        track.appendChild(createCard(item));
      });

      /* ---------- کپی برای حرکت بی‌نهایت ---------- */
      var originalCards = Array.prototype.slice.call(track.children);

      originalCards.forEach(function (card) {
        var clone = card.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.setAttribute("tabindex", "-1");
        var cloneImg = clone.querySelector("img");
        if (cloneImg) cloneImg.alt = "";
        track.appendChild(clone);
      });


      /* ================================================================
         ⬇⬇⬇  سیستم حرکت نوار با شتاب اسکرول  ⬇⬇⬇
         ================================================================ */
      var strip = {
        x: 0,
        cycle: 0,
        velocity: 0,
        mult: 1,
        baseSpeed: 0.55,
        scrollBoost: 0.15,
        damp: 0.92,
        maxBoost: 60,
        paused: false,
        isHovering: false,
        isOpen: false,          /* وقتی تصویری باز است نوار کاملاً متوقف می‌شود */
        lastScrollY: window.scrollY || window.pageYOffset || 0,
        lastTime: 0,
        ready: false
      };

      function measureStrip() {
        var total = track.children.length;
        if (total < 2) return;
        var half = Math.floor(total / 2);
        var first = track.children[0];
        var clone = track.children[half];
        if (!first || !clone) return;
        var w = clone.offsetLeft - first.offsetLeft;
        if (w > 0) {
          strip.cycle = w;
          strip.ready = true;
          while (strip.x <= -strip.cycle) strip.x += strip.cycle;
          while (strip.x > 0) strip.x -= strip.cycle;
        }
      }

      if (galleryWindow) {
        galleryWindow.addEventListener("pointerenter", function () { strip.isHovering = true; });
        galleryWindow.addEventListener("pointerleave", function () { strip.isHovering = false; });
      }

      pauseBtn.addEventListener("click", function () { strip.paused = true; });
      playBtn.addEventListener("click", function () { strip.paused = false; });

      function stripLoop(now) {
        if (!strip.ready) {
          requestAnimationFrame(stripLoop);
          return;
        }

        if (!strip.lastTime) strip.lastTime = now;
        var dt = Math.min(50, now - strip.lastTime);
        strip.lastTime = now;
        var f = dt / 16;

        var sy = window.scrollY || window.pageYOffset || 0;
        var dy = sy - strip.lastScrollY;
        strip.lastScrollY = sy;

        if (strip.paused || strip.isOpen) {
          strip.velocity = 0;
        } else {
          strip.velocity *= Math.pow(strip.damp, f);
          strip.velocity += dy * strip.scrollBoost;
          if (strip.velocity > strip.maxBoost) strip.velocity = strip.maxBoost;
          if (strip.velocity < -strip.maxBoost) strip.velocity = -strip.maxBoost;
        }

        var targetMult = (strip.paused || strip.isHovering || strip.isOpen) ? 0 : 1;
        strip.mult += (targetMult - strip.mult) * Math.min(1, 0.18 * f);
        if (targetMult === 0 && strip.mult < 0.002) strip.mult = 0;
        if (targetMult === 1 && strip.mult > 0.998) strip.mult = 1;

        var dx = -(strip.baseSpeed + strip.velocity) * strip.mult * f;
        strip.x += dx;

        while (strip.x <= -strip.cycle) strip.x += strip.cycle;
        while (strip.x > 0) strip.x -= strip.cycle;

        track.style.transform = "translate3d(" + strip.x.toFixed(2) + "px,0,0)";

        requestAnimationFrame(stripLoop);
      }

      if (!reduceMotion) {
        measureStrip();
        if (strip.ready) {
          strip.x = -strip.cycle / 2;
          track.style.transform = "translate3d(" + strip.x.toFixed(2) + "px,0,0)";
        }
        requestAnimationFrame(stripLoop);

        window.addEventListener("resize", measureStrip);
        window.addEventListener("load", measureStrip);
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(measureStrip);
        }
        setTimeout(measureStrip, 700);
      }


      /* ================================================================
         ⬇⬇⬇  بزرگ‌نمایی درجا: کلیک روی کارت → باز شدن افقی همان‌جا
         ================================================================
         رویکرد FLIP:
           ۱. کارت اصلی پنهان می‌شود.
           ۲. یک کلون شناور دقیقاً روی موقعیت کارت قرار می‌گیرد.
           ۳. کلون با انیمیشن به یک قاب افقی در مرکز صفحه بزرگ می‌شود.
           ۴. با کلیک روی ضربدر / پرده / Esc، همان مسیر برعکس طی می‌شود.
         ================================================================ */
      var zoom = {
        open: false,
        card: null,
        overlay: null,
        veil: null,
        prevOverflow: "",
        prevPadding: "",
        keyHandler: null,
        timer: null
      };

      function openZoom(card) {
        if (zoom.open || !card) return;

        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;

        /* پرده‌ی پشت */
        var veil = document.createElement("div");
        veil.className = "zoom-veil";
        veil.setAttribute("aria-hidden", "true");

        /* کلون شناور کارت */
        var clone = card.cloneNode(true);
        clone.classList.add("zoom-card");
        clone.classList.remove("is-zoomed");
        clone.removeAttribute("role");
        clone.removeAttribute("tabindex");
        clone.removeAttribute("aria-label");
        clone.removeAttribute("aria-expanded");

        clone.style.position = "fixed";
        clone.style.margin = "0";
        clone.style.left = r.left + "px";
        clone.style.top = r.top + "px";
        clone.style.width = r.width + "px";
        clone.style.height = r.height + "px";
        clone.style.borderRadius = "14px";

        /* دکمه‌ی بستن */
        var closeEl = document.createElement("button");
        closeEl.type = "button";
        closeEl.className = "zoom-close";
        closeEl.setAttribute("aria-label", "بستن تصویر");
        closeEl.innerHTML = "&times;";
        closeEl.addEventListener("click", function (e) {
          e.stopPropagation();
          closeZoom();
        });
        clone.appendChild(closeEl);

        galleryPage.appendChild(veil);
        galleryPage.appendChild(clone);

        card.classList.add("is-zoomed");
        card.setAttribute("aria-expanded", "true");

        zoom.open = true;
        zoom.card = card;
        zoom.overlay = clone;
        zoom.veil = veil;
        strip.isOpen = true;

        /* قفل اسکرول صفحه تا موقعیت کارت جابه‌جا نشود */
        var sw = window.innerWidth - document.documentElement.clientWidth;
        zoom.prevOverflow = document.documentElement.style.overflow;
        zoom.prevPadding = document.documentElement.style.paddingRight;
        document.documentElement.style.overflow = "hidden";
        if (sw > 0) document.documentElement.style.paddingRight = sw + "px";

        /* محاسبه‌ی قاب افقی مقصد */
        var vw = window.innerWidth;
        var vh = window.innerHeight;
        var aspect = 16 / 10;
        var maxW = Math.min(vw * 0.9, 1040);
        var maxH = Math.min(vh * 0.74, maxW / aspect);
        var tw = maxW;
        var th = tw / aspect;
        if (th > maxH) { th = maxH; tw = th * aspect; }
        var left = (vw - tw) / 2;
        var top = (vh - th) / 2;

        /* اعمال با یک فریم تأخیر تا transition اجرا شود */
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            veil.classList.add("is-on");
            clone.style.left = left + "px";
            clone.style.top = top + "px";
            clone.style.width = tw + "px";
            clone.style.height = th + "px";
            clone.style.borderRadius = "16px";
          });
        });

        /* بستن با کلیک روی پرده */
        veil.addEventListener("click", closeZoom);

        /* بستن با Esc */
        zoom.keyHandler = function (e) {
          if (e.key === "Escape") closeZoom();
        };
        document.addEventListener("keydown", zoom.keyHandler);
      }

      function closeZoom() {
        if (!zoom.open) return;

        var clone = zoom.overlay;
        var veil = zoom.veil;
        var card = zoom.card;

        zoom.open = false;
        strip.isOpen = true; /* تا پایان انیمیشن بسته‌شدن، نوار ثابت بماند */

        if (zoom.keyHandler) {
          document.removeEventListener("keydown", zoom.keyHandler);
          zoom.keyHandler = null;
        }

        /* بازگرداندن اسکرول */
        document.documentElement.style.overflow = zoom.prevOverflow || "";
        document.documentElement.style.paddingRight = zoom.prevPadding || "";

        /* مسیر بازگشت به کارت اصلی */
        var r = card.getBoundingClientRect();
        clone.style.left = r.left + "px";
        clone.style.top = r.top + "px";
        clone.style.width = r.width + "px";
        clone.style.height = r.height + "px";
        clone.style.borderRadius = "14px";
        veil.classList.remove("is-on");

        var finished = false;
        function finish() {
          if (finished) return;
          finished = true;
          if (zoom.timer) { clearTimeout(zoom.timer); zoom.timer = null; }

          if (clone.parentNode) clone.parentNode.removeChild(clone);
          if (veil.parentNode) veil.parentNode.removeChild(veil);

          card.classList.remove("is-zoomed");
          card.setAttribute("aria-expanded", "false");

          zoom.card = null;
          zoom.overlay = null;
          zoom.veil = null;

          strip.isOpen = false;
          strip.lastScrollY = window.scrollY || window.pageYOffset || 0;
          measureStrip();
        }

        if (reduceMotion) {
          finish();
        } else {
          zoom.timer = setTimeout(finish, 620);
        }
      }

      /* کلیک روی نوار */
      track.addEventListener("click", function (event) {
        var card = event.target.closest(".gallery-card");
        if (!card) return;
        openZoom(card);
      });

      /* باز کردن با کیبورد */
      track.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        var card = event.target.closest(".gallery-card");
        if (!card) return;
        event.preventDefault();
        openZoom(card);
      });

      /* ⬆⬆⬆  پایان بزرگ‌نمایی درجا  ⬆⬆⬆ */
    })();
  

/* تیتراژ */

    (function () {
      "use strict";

      var section = document.getElementById("credits-page");
      if (!section) return;
      var crTrack = section.querySelector(".cr-track");
      if (!crTrack) return;

      var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) return;

      /* ⬇ سرعت خواندن: پیکسل بر ثانیه — کمتر = کندتر، بیشتر = سریع‌تر */
      var PX_PER_SECOND = 45;

      function setDuration() {
        var h = crTrack.scrollHeight;
        if (!h) return;
        var totalDistance = window.innerHeight + h;
        var duration = totalDistance / PX_PER_SECOND;
        if (duration < 20) duration = 20;
        if (duration > 300) duration = 300;
        crTrack.style.animationDuration = duration.toFixed(1) + "s";
      }

      crTrack.style.animationPlayState = "paused";

      setDuration();
      window.addEventListener("resize", setDuration);
      window.addEventListener("load", setDuration);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(setDuration);
      }
      setTimeout(setDuration, 700);

      if ("IntersectionObserver" in window) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            crTrack.style.animationPlayState = e.isIntersecting ? "running" : "paused";
          });
        }, { threshold: 0.01, rootMargin: "100px 0px" });
        obs.observe(section);
      } else {
        crTrack.style.animationPlayState = "running";
      }
    })();
