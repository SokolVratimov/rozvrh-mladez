// Vykreslení volejbalové aktuality, společné pro volejbal.html a náhled v editoru (/admin/).
// Vyžaduje marked, DOMPurify a sokol/layout.js (sokolMarkdown, sokolDatum).
(() => {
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
    clanek.append(text);
    return clanek;
  };
})();
