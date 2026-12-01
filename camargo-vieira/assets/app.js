(function () {
  "use strict";
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var body = document.body;
  var WA = "5548991326568";

  /* ---------- intro (once per session, skippable) ---------- */
  var intro = document.getElementById("intro");
  var seen = false;
  try { seen = sessionStorage.getItem("cv-intro") === "1"; } catch (e) {}
  var t1, t2;

  function endIntro() {
    clearTimeout(t1); clearTimeout(t2);
    body.classList.add("ready");
    body.classList.remove("locked");
    try { sessionStorage.setItem("cv-intro", "1"); } catch (e) {}
    if (!intro) return;
    intro.classList.add("out");
    setTimeout(function () { intro.remove(); intro = null; }, 650);
  }

  if (intro && !seen) {
    body.classList.add("locked");
    t1 = setTimeout(endIntro, 3100);
    document.getElementById("introSkip").addEventListener("click", endIntro);
    document.addEventListener("keydown", function k(e) {
      if (e.key === "Escape" && intro) { endIntro(); document.removeEventListener("keydown", k); }
    });
  } else {
    if (intro) intro.remove();
    intro = null;
    body.classList.add("ready");
  }

  /* ---------- scroll progress + nav ---------- */
  var spine = document.getElementById("spine");
  var nav = document.getElementById("nav");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      spine.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
      nav.classList.toggle("solid", scrollY > innerHeight * 0.6);
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveals (threshold 0, no margin: never stays hidden) ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0 });
  document.querySelectorAll(".rv,.cv").forEach(function (el) { io.observe(el); });

  /* ---------- play videos only while visible ---------- */
  var vio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.25 });
  document.querySelectorAll("video[data-play]").forEach(function (v) { vio.observe(v); });

  /* ---------- themes: the carpet unrolls over each change ---------- */
  var list = document.getElementById("themeList");
  var frame = document.getElementById("themeFrame");
  var imgs = frame.querySelectorAll(".t-img");
  var btns = list.querySelectorAll("button");
  var panel = frame.querySelector(".t-panel");
  var cur = 0, busy = false, userTouched = false, auto;

  function show(i) {
    if (i === cur || busy) return;
    busy = true;
    panel.className = "t-panel cover";
    setTimeout(function () {
      imgs[cur].classList.remove("is-on");
      btns[cur].classList.remove("is-on");
      btns[cur].removeAttribute("aria-current");
      cur = i;
      imgs[cur].classList.add("is-on");
      btns[cur].classList.add("is-on");
      btns[cur].setAttribute("aria-current", "true");
      panel.className = "t-panel uncover";
      setTimeout(function () { panel.className = "t-panel"; busy = false; }, 470);
    }, 400);
  }
  btns.forEach(function (b, i) {
    function pick() { userTouched = true; clearInterval(auto); show(i); }
    b.addEventListener("click", pick);
    b.addEventListener("mouseenter", function () { if (matchMedia("(hover:hover)").matches) pick(); });
    b.addEventListener("focus", pick);
  });
  var fio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      clearInterval(auto);
      if (en.isIntersecting && !userTouched) {
        auto = setInterval(function () { show((cur + 1) % imgs.length); }, 3600);
      }
    });
  }, { threshold: 0.35 });
  fio.observe(frame);

  /* ---------- RSVP -> WhatsApp ---------- */
  var form = document.getElementById("rsvp");
  var err = document.getElementById("err");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var nome = (f.get("nome") || "").toString().trim();
    if (!nome) { err.hidden = false; form.elements.nome.focus(); return; }
    err.hidden = true;
    var parts = ["Olá! Vim pelo site e quero confirmar presença em uma festa.", "Nome: " + nome, "Tipo: " + f.get("tipo")];
    if (f.get("conv")) parts.push("Convidados: " + f.get("conv"));
    if (f.get("data")) {
      var d = f.get("data").toString().split("-");
      parts.push("Data prevista: " + d[2] + "/" + d[1] + "/" + d[0]);
    }
    if (f.get("unid")) parts.push("Unidade: " + f.get("unid"));
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(parts.join("\n")), "_blank", "noopener");
  });
})();
