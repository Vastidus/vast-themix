/* =====================================================================
   vast-themix — API et sélecteur de thème partagé.
   Ce fichier est enveloppé par scripts/generer.mjs, qui y injecte
   THEMES et AUTO_SOMBRE (depuis src/themes.mjs) : ne pas le charger tel quel.
   ===================================================================== */

/** Identifiants des thèmes sombres : la page reçoit alors l'attribut data-vx-sombre
    (sert par exemple à la variante dark: de Tailwind, sans liste de thèmes à tenir à jour). */
const SOMBRES = THEMES.filter((t) => t.sombre).map((t) => t.id);

/** Applique un thème à la page ("" = Auto) et le mémorise sous `cle`. */
function appliquerTheme(id, cle) {
  if (typeof document === "undefined") return;
  const racine = document.documentElement;
  if (id) racine.setAttribute("data-theme", id);
  else racine.removeAttribute("data-theme");
  if (SOMBRES.includes(id)) racine.setAttribute("data-vx-sombre", "");
  else racine.removeAttribute("data-vx-sombre");
  try {
    if (id) localStorage.setItem(cle, id);
    else localStorage.removeItem(cle);
  } catch (e) {}
}

/** Script à placer dans le <head>, avant le rendu, pour éviter un flash de thème. */
function scriptDemarrage(cle) {
  return `try{var t=localStorage.getItem(${JSON.stringify(cle)});if(t){var d=document.documentElement;d.dataset.theme=t;if(${JSON.stringify(SOMBRES)}.indexOf(t)>=0)d.setAttribute("data-vx-sombre","")}}catch(e){}`;
}

const API = { THEMES, AUTO_SOMBRE, SOMBRES, appliquerTheme, scriptDemarrage };
globalThis.VastThemix = API;

/* ---------------------------------------------------------------------
   <vx-theme-picker>
   Attributs :
     storage-key  clé localStorage (défaut « vx:theme »)
     align        « right » (défaut) ou « left » : côté d'ouverture de la fenêtre
     mode         « document » (défaut) : applique le thème à la page
                  « evenement » : se contente d'émettre l'événement (aperçus, atelier)
     value        thème coché en mode « evenement »
   Événements (bubbles + composed) :
     vx-theme-change   detail.theme : thème choisi
     vx-theme-open     la fenêtre s'ouvre (pour fermer les autres menus du site)
   Méthodes : ouvrir(), fermer().
   --------------------------------------------------------------------- */
const STYLE = `
  :host { position: relative; display: inline-block; font-family: var(--vx-font, system-ui, sans-serif); color: var(--vx-ink); }
  button { font: inherit; color: inherit; }
  .btn {
    display: grid; place-items: center; width: 40px; height: 40px; padding: 0; cursor: pointer;
    border: 1px solid var(--vx-line); border-radius: var(--vx-r-md, 7px);
    background: var(--vx-panel); color: var(--vx-accent); box-shadow: var(--vx-shadow);
    transition: border-color .15s;
  }
  .btn:hover, .btn[aria-expanded="true"] { border-color: var(--vx-accent); }
  .btn:focus-visible, .sw:focus-visible { outline: 2px solid var(--vx-accent); outline-offset: 2px; }
  .btn svg { width: 22px; height: 22px; fill: currentColor; }
  .pop {
    position: absolute; top: calc(100% + 10px); right: 0; z-index: 50; width: min(300px, calc(100vw - 32px)); box-sizing: border-box;
    padding: 12px; border: 1px solid var(--vx-line); border-radius: var(--vx-r-xl, 14px);
    background: var(--vx-panel); box-shadow: var(--vx-pop-shadow);
  }
  :host([align="left"]) .pop { right: auto; left: 0; }
  .pop[hidden] { display: none; }
  .titre {
    margin: 0 0 8px; font-family: var(--vx-font-titre, inherit); font-size: 12px;
    letter-spacing: .08em; text-transform: uppercase; color: var(--vx-muted);
  }
  .grille { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .sw {
    display: flex; flex-direction: column; gap: 6px; padding: 6px; cursor: pointer; text-align: left;
    border: 2px solid transparent; border-radius: var(--vx-r-sm, 4px); background: none;
  }
  .sw:hover { border-color: var(--vx-line); }
  .sw[aria-checked="true"] { border-color: var(--vx-accent); }
  .apercu { position: relative; display: block; height: 46px; overflow: hidden; border-radius: 2px; border: 1px solid rgba(0, 0, 0, .15); }
  .apercu i { position: absolute; display: block; }
  .nom { padding-left: 2px; font-size: 12px; font-weight: 600; }
  .nom b { color: var(--vx-accent); }
`;

const ICONE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.9 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3zm-5.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>`;

const echapper = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Vignette : [fond, panneau, accent, validé, texte] ; « Auto » coupe le fond en deux. */
function vignette(t, auto) {
  const fond = auto ? `linear-gradient(135deg, ${t.bg} 50%, ${AUTO_SOMBRE.bg} 50%)` : t.bg;
  const panneau = auto ? AUTO_SOMBRE.panel : t.panel;
  return `<span class="apercu" style="background:${fond}">
    <i style="inset:8px 8px 0 8px;border-radius:2px 2px 0 0;background:${panneau}"></i>
    <i style="top:15px;left:14px;height:8px;width:34px;border-radius:4px;background:${t.accent}"></i>
    <i style="top:28px;left:14px;height:8px;width:20px;border-radius:4px;background:${t.ok}"></i>
    <i style="top:15px;right:14px;left:52px;height:4px;border-radius:2px;opacity:.6;background:${t.ink}"></i>
    <i style="top:30px;right:22px;left:40px;height:4px;border-radius:2px;opacity:.35;background:${t.ink}"></i>
  </span>`;
}

if (typeof HTMLElement !== "undefined" && typeof customElements !== "undefined" && !customElements.get("vx-theme-picker")) {
  class VxThemePicker extends HTMLElement {
    static get observedAttributes() { return ["value"]; }

    connectedCallback() {
      // Propriété posée avant que la balise soit reconnue (clone de <template>, React…) :
      // elle masque l'accesseur de la classe, on la récupère.
      if (Object.prototype.hasOwnProperty.call(this, "themes")) {
        const liste = this.themes;
        delete this.themes;
        this.#liste = liste;
      }
      if (!this.shadowRoot) this.#rendre();
      this.#surClicDehors = (e) => { if (!e.composedPath().includes(this)) this.fermer(); };
      this.#surTouche = (e) => { if (e.key === "Escape" && this.#ouvert()) { this.fermer(); this.#btn.focus(); } };
      document.addEventListener("click", this.#surClicDehors);
      document.addEventListener("keydown", this.#surTouche);
      if (this.#modeDocument()) {
        // Plusieurs sélecteurs sur la page (mobile + ordinateur) restent synchronisés.
        this.#observateur = new MutationObserver(() => this.#cocher());
        this.#observateur.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      }
      this.#cocher();
    }

    disconnectedCallback() {
      document.removeEventListener("click", this.#surClicDehors);
      document.removeEventListener("keydown", this.#surTouche);
      this.#observateur?.disconnect();
    }

    attributeChangedCallback() { if (this.shadowRoot) this.#cocher(); }

    /** Liste de thèmes affichée (défaut : THEMES). Sert à l'atelier pour ajouter ses propositions. */
    get themes() { return this.#liste; }
    set themes(liste) {
      this.#liste = liste;
      if (this.shadowRoot) { this.#rendre(); this.#cocher(); }
    }

    ouvrir() {
      if (this.#ouvert()) return;
      this.dispatchEvent(new CustomEvent("vx-theme-open", { bubbles: true, composed: true }));
      this.#pop.hidden = false;
      this.#btn.setAttribute("aria-expanded", "true");
      (this.shadowRoot.querySelector('[aria-checked="true"]') || this.shadowRoot.querySelector(".sw")).focus();
    }

    fermer() {
      if (!this.#pop || !this.#ouvert()) return;
      this.#pop.hidden = true;
      this.#btn.setAttribute("aria-expanded", "false");
    }

    /* ----- interne ----- */
    #btn; #pop; #observateur; #surClicDehors; #surTouche; #liste = THEMES;

    #modeDocument() { return this.getAttribute("mode") !== "evenement"; }
    #ouvert() { return this.#pop && !this.#pop.hidden; }
    #actuel() {
      return this.#modeDocument() ? document.documentElement.getAttribute("data-theme") || "" : this.getAttribute("value") || "";
    }

    #rendre() {
      const racine = this.shadowRoot || this.attachShadow({ mode: "open" });
      const entrees = [{ id: "", nom: "Auto", t: THEMES[0], auto: true }, ...this.#liste.map((t) => ({ id: t.id, nom: t.nom, t }))];
      racine.innerHTML = `<style>${STYLE}</style>
        <button class="btn" type="button" aria-haspopup="true" aria-expanded="false" title="Changer de thème" aria-label="Changer de thème">${ICONE}</button>
        <div class="pop" role="dialog" aria-label="Choix du thème" hidden>
          <p class="titre">Thème</p>
          <div class="grille" role="radiogroup">
            ${entrees.map((e) => `<button class="sw" type="button" role="radio" aria-checked="false" data-id="${echapper(e.id)}">
              ${vignette(e.t, e.auto)}<span class="nom">${echapper(e.nom)}</span></button>`).join("")}
          </div>
        </div>`;
      this.#btn = racine.querySelector(".btn");
      this.#pop = racine.querySelector(".pop");
      this.#btn.addEventListener("click", () => (this.#ouvert() ? this.fermer() : this.ouvrir()));
      racine.querySelector(".grille").addEventListener("click", (e) => {
        const sw = e.target.closest(".sw");
        if (sw) this.#choisir(sw.dataset.id);
      });
    }

    #choisir(id) {
      if (this.#modeDocument()) appliquerTheme(id, this.getAttribute("storage-key") || "vx:theme");
      else this.setAttribute("value", id);
      this.#cocher();
      this.dispatchEvent(new CustomEvent("vx-theme-change", { bubbles: true, composed: true, detail: { theme: id } }));
    }

    #cocher() {
      const actuel = this.#actuel();
      this.shadowRoot?.querySelectorAll(".sw").forEach((sw) => {
        const coche = sw.dataset.id === actuel;
        sw.setAttribute("aria-checked", String(coche));
        sw.querySelector(".nom").innerHTML = echapper(sw.dataset.id === "" ? "Auto" : (this.#liste.find((t) => t.id === sw.dataset.id) || {}).nom || "") + (coche ? " <b>✓</b>" : "");
      });
    }
  }
  customElements.define("vx-theme-picker", VxThemePicker);
}
