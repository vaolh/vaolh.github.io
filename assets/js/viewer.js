/*
 * Pictures open full screen, as on refereed.org's Art site: the picture at
 * its own proportions on a near-black ground, never cropped, and a museum
 * wall label in the bottom-right corner (under the picture on a phone).
 * Escape, the close button or a click off the picture closes it.
 *
 * Every <img> opens, except one inside a link, one smaller than 120px, or
 * one marked data-no-zoom.
 *
 * The wall label comes from the image's attributes, all optional:
 *
 *   <img src="/assets/img/map.jpg" alt="World map"
 *        data-artist="Abraham Ortelius"
 *        data-title="Theatrum Orbis Terrarum"
 *        data-year="1570"
 *        data-text="The first modern atlas."
 *        data-medium="Hand-coloured engraving"
 *        data-caption>
 *
 * data-caption also prints the title and the text under the picture on the
 * page itself. With no attributes the picture still opens, with no label.
 * A <figure> with a <figcaption> works too: the caption's HTML becomes the
 * label's text when data-text is absent.
 */
(function () {
  var CSS = [
    ".pv-zoom{cursor:pointer}",
    ".pv-caption{margin:.5em 0 1.2em;font-size:.88em;line-height:1.5;color:var(--date-color,#666)}",
    ".pv-caption-title{display:block;color:var(--text,inherit);font-style:italic}",
    ".pv{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;",
    "padding:48px calc(96px + 20rem) 48px 48px;background:rgba(8,9,11,.97);",
    "font-family:-apple-system,'Inter',sans-serif;animation:pv-in .2s ease-out}",
    ".pv-img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;",
    "box-shadow:0 30px 80px rgba(0,0,0,.6);animation:pv-img-in .2s ease-out}",
    ".pv-label{position:absolute;right:48px;bottom:48px;width:20rem;max-height:calc(100vh - 152px);",
    "overflow-y:auto;color:#f5f5f5;line-height:1.5;text-align:left}",
    ".pv-label p{margin:0}",
    ".pv-artist{font-size:17px;font-weight:600}",
    ".pv-title{font-size:17px}",
    ".pv-title cite{font-style:italic}",
    ".pv-text{margin-top:20px;font-size:14px;color:#d4d4d4;line-height:1.6}",
    ".pv-text p+p{margin-top:.8em}",
    ".pv-text a{color:inherit;text-decoration:underline}",
    ".pv-medium{margin-top:20px !important;font-size:12px;color:#9a9a9a}",
    ".pv-close{position:absolute;top:24px;right:24px;width:40px;height:40px;display:flex;",
    "align-items:center;justify-content:center;padding:0;border:none;border-radius:50%;",
    "background:rgba(255,255,255,.08);color:#9a9a9a;cursor:pointer;transition:background .15s,color .15s}",
    ".pv-close:focus{outline:none}",
    ".pv-save{right:72px}",
    ".pv-close:focus-visible{outline:2px solid #fff;outline-offset:2px}",
    ".pv:focus{outline:none}",
    ".pv-close:hover{background:rgba(255,255,255,.16);color:#fff}",
    ".pv-close svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}",
    "@keyframes pv-in{from{opacity:0}to{opacity:1}}",
    "@keyframes pv-img-in{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}",
    "@media (prefers-reduced-motion:reduce){.pv,.pv-img{animation:none}}",
    "@media (max-width:700px){",
    ".pv{flex-direction:column;justify-content:flex-start;gap:32px;",
    "padding:calc(env(safe-area-inset-top) + 76px) 20px 24px;overflow-y:auto;background:#08090b}",
    ".pv-img{max-height:65vh}",
    ".pv-label{position:static;width:100%;max-height:none;overflow:visible}",
    ".pv-close{top:calc(env(safe-area-inset-top) + 14px);right:20px;width:44px;height:44px}",
    ".pv-save{right:72px}}"
  ].join("");

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function data(img) {
    var d = img.dataset;
    var fig = img.closest("figure");
    var cap = fig && fig.querySelector("figcaption");
    return {
      artist: d.artist || "",
      title: d.title || "",
      year: d.year || "",
      text: d.text || "",
      html: !d.text && cap ? cap.innerHTML : "",
      medium: d.medium || ""
    };
  }

  function open(img) {
    var l = data(img);
    var trigger = document.activeElement;
    var room = el("div", "pv");
    room.setAttribute("role", "dialog");
    room.setAttribute("aria-modal", "true");
    room.setAttribute("aria-label", l.title || img.alt || "Picture");

    var big = el("img", "pv-img");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt || "";
    room.appendChild(big);

    if (l.artist || l.title || l.text || l.html || l.medium) {
      var label = el("aside", "pv-label");
      if (l.artist) label.appendChild(el("p", "pv-artist", l.artist));
      if (l.title) {
        var t = el("p", "pv-title");
        t.appendChild(el("cite", null, l.title));
        if (l.year) t.appendChild(document.createTextNode(", " + l.year));
        label.appendChild(t);
      }
      if (l.text) {
        var tx = el("div", "pv-text");
        l.text.split(/\n\s*\n/).forEach(function (para) {
          tx.appendChild(el("p", null, para.trim()));
        });
        label.appendChild(tx);
      } else if (l.html) {
        var h = el("div", "pv-text");
        h.innerHTML = l.html;
        label.appendChild(h);
      }
      if (l.medium) label.appendChild(el("p", "pv-medium", l.medium));
      room.appendChild(label);
    }

    var close = el("button", "pv-close");
    close.type = "button";
    close.setAttribute("aria-label", "Close");
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    room.appendChild(close);

    // Download, beside the close button: the file itself, under its own name.
    var save = el("a", "pv-close pv-save");
    save.href = big.src;
    save.setAttribute("download", decodeURIComponent(big.src.split("/").pop().split("?")[0]));
    save.setAttribute("aria-label", "Download");
    save.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" stroke-linejoin="round"/></svg>';
    room.appendChild(save);

    var overflow = document.body.style.overflow;
    function shut() {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      room.remove();
      if (trigger && trigger.focus) trigger.focus();
    }
    function onKey(e) {
      if (e.key === "Escape") shut();
    }
    close.addEventListener("click", shut);
    room.addEventListener("click", function (e) {
      if (e.target === room) shut();
    });
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    room.tabIndex = -1;
    document.body.appendChild(room);
    room.focus();
  }

  function eligible(img) {
    if (img.closest("a, button, .pv") || img.hasAttribute("data-no-zoom")) return false;
    var w = img.naturalWidth || img.width;
    return w === 0 || w >= 120;
  }

  function caption(img) {
    if (!img.hasAttribute("data-caption")) return;
    var l = data(img);
    if (!l.title && !l.text) return;
    var cap = el("div", "pv-caption");
    if (l.title) cap.appendChild(el("span", "pv-caption-title", l.title + (l.year ? ", " + l.year : "")));
    if (l.text) cap.appendChild(document.createTextNode(l.text));
    // After the picture's own box: a lone <img> in a <p>, or in a sized <div>, carries its caption with it.
    var host = img.parentElement && img.parentElement !== document.body && img.parentElement.children.length === 1
      ? img.parentElement
      : img;
    if (host === img) img.insertAdjacentElement("afterend", cap);
    else host.appendChild(cap);
  }

  function init() {
    var style = el("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    Array.prototype.forEach.call(document.querySelectorAll("img"), function (img) {
      caption(img);
      var mark = function () {
        if (eligible(img)) img.classList.add("pv-zoom");
      };
      if (img.complete) mark();
      else img.addEventListener("load", mark);
    });
    document.addEventListener("click", function (e) {
      var img = e.target.closest && e.target.closest("img.pv-zoom");
      if (img) open(img);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
