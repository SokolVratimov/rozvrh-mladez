// Vykreslení volejbalové aktuality, společné pro volejbal.html a náhled v editoru (/admin/).
// Vyžaduje marked, DOMPurify a sokol/layout.js (sokolMarkdown, sokolDatum).
(() => {
  const TELEFON_RE = /(\+420(?:[ \u00a0]?\d{3}){3})/;

  // Telefonní čísla v textu udělá klikací (autor je nemusí zadávat jako odkaz)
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

  // a = data aktuality, obrazek = funkce pro úpravu adresy obrázku (náhledy)
  window.volejbalAktualita = (a, obrazek = src => src) => {
    const prvek = (tag, trida, text) => {
      const e = document.createElement(tag);
      if (trida) e.className = trida;
      if (text) e.textContent = text;
      return e;
    };
    const clanek = prvek("article", "news-item");
    clanek.append(prvek("h3", "", a.nadpis), prvek("div", "news-date", sokolDatum(a.datum)));
    if (a.obrazek) {
      const tlacitko = prvek("button", "zoom");
      tlacitko.type = "button";
      tlacitko.dataset.full = obrazek(a.obrazek);
      tlacitko.dataset.caption = a.nadpis || "";
      tlacitko.setAttribute("aria-label", "Zvětšit obrázek");
      const img = prvek("img");
      img.src = obrazek(a.obrazek);
      img.alt = a.nadpis || "";
      tlacitko.append(img);
      clanek.append(tlacitko);
    }
    const text = prvek("div", "news-text");
    text.innerHTML = sokolMarkdown(a.text);
    text.querySelectorAll("img").forEach(i => i.setAttribute("src", obrazek(i.getAttribute("src"))));
    odkazyNaTelefon(text);
    clanek.append(text);
    return clanek;
  };
})();
