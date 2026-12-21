// Společná hlavička, menu, postranní panel a patička stránek Sokola.
// Volá se přímo v místě, kam se má část vložit: <script>sokolHlavicka()</script>
(function () {
  const MENU = [
    ["aktuality", "./", "Aktuality"],
    ["valna-hromada", "zpravy-z-valne-hromady.html", "Zprávy z Valné hromady"],
    ["pronajem", "pronajem-sportovist.html", "Pronájem sportovišť"],
    ["o-nas", "o-nas.html", "O nás"],
    ["kontakt", "kontakt.html", "Kontakt"],
    ["rozpis", "rozpis-hodin.html", "Rozpis hodin"],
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
          <p>Sokolská 290/16, Vratimov 739 32</p>
          <a href="https://mapy.cz/zakladni?source=firm&amp;id=2137848&amp;ds=2&amp;x=18.3085003&amp;y=49.7733036&amp;z=17" target="_blank" rel="noopener">
            <img src="img/mapa.webp" alt="Mapa – Sokolovna Vratimov" width="280" height="450" loading="lazy">
          </a>
          <img src="img/img-4820.webp" alt="Děti na akci Sokola" width="768" height="512" loading="lazy">
          <img src="img/20220903-153209.webp" alt="Areál Sokola Vratimov" width="576" height="768" loading="lazy">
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

  // Markdown -> bezpečné HTML (vyžaduje marked a DOMPurify načtené na stránce)
  window.sokolMarkdown = md => DOMPurify.sanitize(marked.parse(md || ""));

  window.sokolPaticka = function () {
    vlozit(`<footer class="site-footer">&copy; ${new Date().getFullYear()} TJ Sokol Vratimov</footer>`);
  };
})();
