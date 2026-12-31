// Společná hlavička, menu, postranní panel a patička stránek Sokola.
// Volá se přímo v místě, kam se má část vložit: <script>sokolHlavicka()</script>
(function () {
  const MENU = [
    ["aktuality", "./", "Aktuality"],
    ["pronajem", "pronajem-sportovist.html", "Pronájem sportovišť"],
    ["rozpis", "rozpis-hodin.html", "Rozpis hodin"],
    ["kontakt", "kontakt.html", "Kontakty"],
    ["o-nas", "o-nas.html", "O nás"],
    ["fotogalerie", "fotogalerie.html", "Fotogalerie"],
    ["historie", "historie.html", "Historie Sokola"]
  ];

  function vlozit(html) {
    document.currentScript.insertAdjacentHTML("beforebegin", html);
  }

  window.sokolHlavicka = function () {
    const aktivni = document.body.dataset.stranka;
    const polozky = MENU.map(([id, href, nazev]) =>
      `<li><a href="${href}"${id === aktivni ? ' aria-current="page"' : ""}>${nazev}</a></li>`).join("");
    vlozit(`
      <header class="site-header">
        <div class="brand-row">
          <a class="back" href="../" aria-label="Zpět na rozcestník" title="Rozcestník">&larr;</a>
          <a class="brand" href="./">
            <img src="img/sokol-logo.png" alt="" width="38" height="38">
            <span>TJ Sokol Vratimov</span>
          </a>
          <a class="fb-icon" href="https://www.facebook.com/tjsokolvratimov" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M24 12a12 12 0 1 0-13.9 11.85v-8.38H7.08V12h3.02V9.36c0-2.99 1.79-4.64 4.52-4.64 1.31 0 2.68.24 2.68.24v2.95h-1.51c-1.49 0-1.96.93-1.96 1.87V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z"/></svg>
          </a>
        </div>
        <nav class="main-nav" aria-label="Hlavní menu">
          <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu"><span class="menu-ikona" aria-hidden="true"></span>Menu</button>
          <ul id="menu">${polozky}</ul>
        </nav>
      </header>`);
    const nav = document.currentScript.previousElementSibling.querySelector(".main-nav");
    const btn = nav.querySelector(".menu-toggle");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  };

  window.sokolPanel = function () {
    vlozit(`
      <aside class="sidebar">
        <div class="box">
          <h2>Tělocvičná jednota Sokol Vratimov</h2>
          <address class="adresa">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>
            <span><strong>Sokolská 290/16</strong><br>739 32 Vratimov</span>
          </address>
          <a class="mapa" href="https://mapy.cz/zakladni?source=firm&amp;id=2137848&amp;ds=2&amp;x=18.3085003&amp;y=49.7733036&amp;z=17" target="_blank" rel="noopener">
            <img src="img/mapa.webp" alt="Mapa – Sokolovna Vratimov" width="280" height="450" loading="lazy">
            <span>Otevřít v Mapy.cz &rarr;</span>
          </a>
        </div>
      </aside>`);
  };

  // Prohlížeč fotek na celou obrazovku. fotky = [{ src, popis }], vrací funkci otevri(index).
  window.sokolProhlizec = function (fotky) {
    let dlg = document.getElementById("lightbox");
    if (!dlg) {
      document.body.insertAdjacentHTML("beforeend", `
        <dialog class="lightbox" id="lightbox" aria-label="Prohlížeč fotek">
          <div class="lb-inner">
            <img alt="">
            <div class="lb-caption"></div>
            <button class="lb-btn lb-close" type="button" aria-label="Zavřít">&#10005;</button>
            <button class="lb-btn lb-prev" type="button" aria-label="Předchozí fotka">&#8249;</button>
            <button class="lb-btn lb-next" type="button" aria-label="Další fotka">&#8250;</button>
          </div>
        </dialog>`);
      dlg = document.getElementById("lightbox");
    }
    const img = dlg.querySelector("img");
    const cap = dlg.querySelector(".lb-caption");
    const prev = dlg.querySelector(".lb-prev");
    const next = dlg.querySelector(".lb-next");
    let cur = 0;
    function ukaz(i) {
      cur = (i + fotky.length) % fotky.length;
      img.src = fotky[cur].src;
      img.alt = fotky[cur].popis || "";
      cap.textContent = [fotky[cur].popis, `${cur + 1} / ${fotky.length}`].filter(Boolean).join(" · ");
      prev.hidden = next.hidden = fotky.length < 2;
    }
    // Ovládání se při každém volání přepojí na aktuální sadu fotek
    dlg.querySelector(".lb-close").onclick = () => dlg.close();
    prev.onclick = () => ukaz(cur - 1);
    next.onclick = () => ukaz(cur + 1);
    dlg.onclick = e => { if (e.target === dlg || e.target.classList.contains("lb-inner")) dlg.close(); };
    dlg.onkeydown = e => {
      if (e.key === "ArrowLeft") ukaz(cur - 1);
      else if (e.key === "ArrowRight") ukaz(cur + 1);
    };
    let startX = null;
    dlg.ontouchstart = e => { startX = e.touches[0].clientX; };
    dlg.ontouchend = e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) ukaz(dx > 0 ? cur - 1 : cur + 1);
      startX = null;
    };
    return function otevri(i) {
      ukaz(i);
      if (!dlg.open) dlg.showModal();
    };
  };

  window.sokolEsc = s => String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  window.sokolDatum = iso => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    return m ? `${+m[3]}. ${+m[2]}. ${m[1]}` : "";
  };

  window.sokolMeta = a =>
    `<time datetime="${sokolEsc(a.datum)}">${sokolDatum(a.datum)}</time>` +
    (a.autor ? ` autor: ${sokolEsc(a.autor)}` : "");

  // Telefonní čísla v textu udělá klikací (autor je nemusí zadávat jako odkaz)
  const TELEFON_RE = /(\+420(?:[ \u00a0]?\d{3}){3})/;
  function odkazyNaTelefon(koren) {
    const texty = [];
    const projit = document.createTreeWalker(koren, NodeFilter.SHOW_TEXT);
    while (projit.nextNode()) {
      const n = projit.currentNode;
      if (!n.parentElement?.closest("a") && TELEFON_RE.test(n.textContent)) texty.push(n);
    }
    texty.forEach(n => n.replaceWith(...n.textContent.split(TELEFON_RE).map((cast, i) => {
      if (i % 2 === 0) return cast;
      const a = document.createElement("a");
      a.href = `tel:${cast.replace(/\s/g, "")}`;
      a.textContent = cast;
      return a;
    })));
  }

  // Markdown -> bezpečné HTML (vyžaduje marked a DOMPurify načtené na stránce)
  window.sokolMarkdown = md => {
    const t = document.createElement("template");
    // Editor může v adrese uložit podtržítko jako \_, což by odkaz rozbilo
    const text = (md || "").replace(/https?:\/\/\S+/g, u => u.replace(/\\_/g, "_"));
    t.innerHTML = DOMPurify.sanitize(marked.parse(text));
    // Samotný odkaz na Rajče (na vlastním řádku) se zobrazí jako tlačítko
    const konecRadku = (n, hrana) => !n || n.nodeName === "BR" || (n.nodeType === 3 && hrana.test(n.textContent));
    t.content.querySelectorAll('a[href*="rajce.idnes.cz"]').forEach(a => {
      const href = a.getAttribute("href");
      if ((a.textContent !== href && encodeURI(a.textContent) !== href) || !konecRadku(a.previousSibling, /\n\s*$/) || !konecRadku(a.nextSibling, /^\s*\n/)) return;
      const album = /\/album\/([^/?#]+)/.exec(href);
      a.textContent = "Fotky na Rajčeti" + (album ? `: ${album[1].replace(/[-_]/g, " ")}` : "") + " \u2192";
      a.className = "tlacitko";
      a.title = href;
    });
    odkazyNaTelefon(t.content);
    return t.innerHTML;
  };

  window.sokolPaticka = function () {
    vlozit(`<footer class="site-footer">&copy; ${new Date().getFullYear()} TJ Sokol Vratimov</footer>`);
  };
})();
