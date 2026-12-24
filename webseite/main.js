"use strict";
(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => Array.from(document.querySelectorAll(sel));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const header = $("header"), hero = $(".hero"), panels = $(".list");
  const langBtn = $("#lang"), languages = $("#langs");
  const sections = all("main section, footer");
  const emails = "info@academiaberlin.de";
  const mailto = (subject, body) => "mailto:" + emails + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  const scenes = ["angebote","lerncamps","freizeit"];
  const photos = all(".photographs img");
  const imageFor = {mathe:"foto-lerncafe",freizeit:"foto-freizeit-snapshot",studium:"foto-studenten-academia",mentoring:"foto-mentoring",lerncamps:"foto-lerncamps",eltern:"foto-hausbesuche",schule:"foto-msa-und-abiturvorbereitung",leseeulen:"foto-die-leseeulen-alt"};
  let lang = "de", frame = 0, selected = "mentoring";
  let words = content[lang];
  function toggleLanguages(open) {
    languages.hidden = !open;
    langBtn.setAttribute("aria-expanded",String(open));
  }
  langBtn.addEventListener("click", () => toggleLanguages(languages.hidden));
  document.addEventListener("click", e => {
    if (!e.target.closest(".language")) toggleLanguages(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!languages.hidden) {toggleLanguages(false);langBtn.focus();}
    }
    if ($("#finder").open || window.scrollY > hero.offsetHeight / 2 || !languages.hidden || header.classList.contains("open") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector(".kino-scroll:not(.kino-off)")) return;
    if (e.key === "ArrowRight") change(1);
    if (e.key === "ArrowLeft") change(-1);
  });

  function showScene(animate = false) {
    const [top, ink, description, label] = words.scenes[frame];
    $(".line").textContent = top;
    $(".ink span").textContent = ink;
    $(".intro p").textContent = description;
    $(".primary span").textContent = label;
    $(".primary").href = "#" + scenes[frame];
    $(".number").textContent = "0" + (frame + 1);
    $(".track i").style.transform = "translateX(" + (100 * frame) + "%)";
    photos.forEach((img,i) => img.classList.toggle("show", i === frame));
    if (animate && !motion.matches && !document.documentElement.classList.contains("reise-ruhig") && $(".intro").animate) {
      $(".intro").animate([{opacity:0,transform:"translateY(17px)"},{opacity:1,transform:"translateY(0)"}],{duration:480,easing:"ease-out"});
      $(".ink svg").animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],{delay:160,duration:540,fill:"backwards"});
    }
  }
  function change(step) {
    frame = (frame + step + scenes.length) % scenes.length;
    showScene(true);
  }
  $(".prev").addEventListener("click", () => change(-1));
  $(".next").addEventListener("click", () => change(1));
  let start;
  hero.addEventListener("touchstart", e => {start = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
  hero.addEventListener("touchend", e => {
    if (!start || document.querySelector(".kino-scroll:not(.kino-off)")) {start=null;return;}
    const dx = e.changedTouches[0].clientX - start.clientX, dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)*1.8) change(dx < 0 ? 1 : -1);
    start = null;
  }, {passive:true});

  const groups = [
    ["mentoring","schule","lerncamps","freizeit","studium","eltern","leseeulen"],
    ["schule","mentoring","lerncamps","leseeulen"],["freizeit","lerncamps","leseeulen"],["studium"],["eltern","mentoring"]
  ];
  let group = 0;
  function showGroup(key, select = true) {
    group = key;
    all(".choose button").forEach((el,i) => el.setAttribute("aria-pressed", String(key===i)));
    all(".row").forEach(row => {
      row.hidden = !groups[key].includes(row.id);
    });
    groups[key].forEach(id => panels.append(document.getElementById(id)));
    if(select) selectOffer(groups[key][0]);
  }
  all(".choose button").forEach((el,i) => el.addEventListener("click",()=>showGroup(i)));
  function renderList() {
    const labels = {de:["Alle Angebote","Schule","Freizeit","Studium","Familie"], en:["All activities","School","Leisure","University","Family"], tr:["Tüm etkinlikler","Okul","Boş zaman","Üniversite","Aile"]};
    all(".choose button").forEach((el,i) => el.textContent = labels[lang][i]);
    panels.replaceChildren();
    for (const [id, item] of Object.entries(words.items)) {
      const row = document.createElement("div");
      row.id = id;
      row.className = "row";
      row.innerHTML = '<h3><button type="button" aria-expanded="false"></button></h3><div class="answer" hidden><p></p><p></p><a class="link"><span></span><svg class="ico" aria-hidden="true"><use href="#up"/></svg></a></div>';
      const button = row.querySelector("button");
      button.textContent = item[0];
      button.setAttribute("aria-controls","details-" + id);
      row.querySelector(".answer").id = "details-" + id;
      row.querySelector("p").textContent = item[1];
      row.querySelector("p+p").textContent = item[2];
      row.querySelector("a span").textContent = words.inquiry;
      row.querySelector("a").href = mailto(words.topic + " – " + item[0], words.letter + "\n" + item[0] + "\n\n" + words.dates);
      const more = document.createElement("a");
      const pages = {mentoring:"mentoring",schule:"msa-und-abiturvorbereitung",lerncamps:"lerncamps",freizeit:"freizeitgestaltungen",studium:"studenten-academia",eltern:"beratung",leseeulen:"die-leseeulen-alt"};
      more.href = pages[id]+".html";
      more.className = "page-link";
      more.textContent = words.details;
      row.querySelector(".answer").append(more);
      button.addEventListener("click", () => {
        selectOffer(selected === id ? null : id);
        if (button.getBoundingClientRect().top < header.offsetHeight) button.scrollIntoView({block:"start"});
      });
      panels.append(row);
    }
    showGroup(group,false);
    selectOffer(selected);
  }
  function selectOffer(id) {
    if(id && !groups[group].includes(id)) showGroup(0,false);
    selected = id;
    all(".row").forEach(row => {
      const active = row.id === id;
      row.querySelector("button").setAttribute("aria-expanded",String(active));
      row.querySelector(".answer").hidden = !active;
    });
    const card = id || groups[group][0];
    $(".poster img").src = "assets/" + imageFor[card] + ".webp";
    $(".poster span").textContent = words.items[card][3];
  }
  function translate(code) {
    lang = code;
    words = content[lang];
    document.documentElement.lang = lang;
    $(".glass-entry").href="mosaik.html?lang="+lang;
    document.title = "Academia Berlin e.V. – " + words.scenes[0].slice(0,2).join(" ");
    all("[data-t]").forEach(el => {el.textContent = words[el.dataset.t];});
    for (const [selector,key] of Object.entries({"#lang":"language","#menu":"menu",".prev":"prev",".next":"next",".top":"top","#copyEmail":"copy"})) {
      $(selector).setAttribute("aria-label",words[key]);
    }
    $("#lang span").textContent = lang.toUpperCase();
    all("#langs button").forEach(b => b.setAttribute("aria-pressed",String(b.lang === lang)));
    $("[data-mail=participate]").href = mailto(words.participate,words.mailStart);
    $("[data-mail=volunteer]").href = mailto(words.volunteer,words.mailVolunteer);
    $(".email [role]").textContent = "";
    showScene();
    renderList();
  }
  all("#langs button").forEach(btn => btn.addEventListener("click", () => {
    const current = sections.filter(s => s.getBoundingClientRect().top <= header.offsetHeight + 20).pop();
    const before = current?.getBoundingClientRect().top;
    translate(btn.lang);
    if (current) window.scrollBy({top:current.getBoundingClientRect().top - before,behavior:"instant"});
    toggleLanguages(false);
    langBtn.focus({preventScroll:true});
  }));
  function jumpToOffer() {
    const id = location.hash.slice(1);
    if (!Object.hasOwn(words.items,id)) return;
    selectOffer(id);
    document.getElementById(id).scrollIntoView({block:"start"});
  }
  $(".primary").addEventListener("click", e => {
    const id = scenes[frame];
    if (id !== "angebote") selectOffer(id);
    else showGroup(0);
    if (location.hash === "#" + id) {
      e.preventDefault();
      document.getElementById(id).scrollIntoView({block:"start"});
    }
  });
  window.addEventListener("hashchange",jumpToOffer);
  let copyTimer;
  $("#copyEmail").addEventListener("click", async () => {
    const output = $(".email [role]");
    let done = false;
    try {await navigator.clipboard.writeText(emails);done = true;}
    catch {
      const range = document.createRange();
      range.selectNodeContents($(".email a"));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      try {done = document.execCommand("copy");} catch {}
      if (done) sel.removeAllRanges();
    }
    output.textContent = done ? words.copied : words.manual;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {output.textContent = "";}, 3500);
  });
  translate(lang);
  jumpToOffer();

  // Calm landing page: no continuous particle animation or pointer parallax.
  function scrollState() {
    header.classList.toggle("solid",window.scrollY > 32);
    let current = sections.filter(section => section.getBoundingClientRect().top <= 130).pop();
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight-4) current = $("footer");
    all(".join").forEach(a => {
      if (current && a.hash === "#"+current.id) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll",scrollState,{passive:true});
  scrollState();
})();