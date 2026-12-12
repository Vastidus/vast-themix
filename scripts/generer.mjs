/**
 * Génère dist/ à partir de src/ :
 *   dist/themes.css   variables --vx-* de chaque thème
 *   dist/themix.js    API + sélecteur <vx-theme-picker> (script classique, thèmes intégrés)
 *   dist/themix.mjs   même chose pour les bundlers (import ESM)
 *   dist/base.css, dist/polices.css, dist/assets/  copiés tels quels
 *
 * `node scripts/generer.mjs --verifier` échoue si dist/ n'est pas à jour (pour la CI).
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AUTO_SOMBRE, THEMES } from "../src/themes.mjs";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (f) => join(racine, "src", f);
const dist = (f) => join(racine, "dist", f);
const verifier = process.argv.includes("--verifier");

/* ---------- Contrôles ---------- */
const OBLIGATOIRES = ["id", "nom", "sombre", "bg", "deco", "panel", "panel2", "ink", "muted", "line",
  "accent", "onAccent", "ok", "okBg", "danger", "shadow", "pop"];
const COULEURS = ["bg", "panel", "panel2", "ink", "muted", "line", "accent", "onAccent", "ok", "okBg", "danger", "accent2", "touche", "entete"];
const erreurs = [];
const ids = new Set();
for (const t of [AUTO_SOMBRE, ...THEMES]) {
  for (const k of OBLIGATOIRES) if (t[k] === undefined) erreurs.push(`${t.id ?? "?"} : jeton « ${k} » manquant`);
  for (const k of COULEURS) if (t[k] !== undefined && !/^#[0-9a-f]{6}$/i.test(t[k])) erreurs.push(`${t.id} : « ${k} » doit être une couleur #rrggbb`);
  if (!/^[a-z0-9-]+$/.test(t.id ?? "")) erreurs.push(`${t.id} : identifiant invalide (minuscules, chiffres, tirets)`);
  if (ids.has(t.id)) erreurs.push(`${t.id} : identifiant en double`);
  ids.add(t.id);
}
if (erreurs.length) {
  console.error("Thèmes invalides :\n  " + erreurs.join("\n  "));
  process.exit(1);
}

/* ---------- themes.css ---------- */
function jetons(t, indent = "  ") {
  const lignes = [
    `--vx-bg: ${t.bg};`,
    `--vx-bg-deco: ${t.deco};`,
    `--vx-panel: ${t.panel};`,
    `--vx-panel-2: ${t.panel2};`,
    `--vx-ink: ${t.ink};`,
    `--vx-muted: ${t.muted};`,
    `--vx-line: ${t.line};`,
    `--vx-accent: ${t.accent};`,
    `--vx-on-accent: ${t.onAccent};`,
    `--vx-ok: ${t.ok};`,
    `--vx-ok-bg: ${t.okBg};`,
    // Texte posé sur « validé » : blanc en thème clair, couleur du fond en thème sombre.
    `--vx-on-ok: ${t.sombre ? t.bg : "#ffffff"};`,
    `--vx-danger: ${t.danger};`,
    `--vx-shadow: ${t.shadow};`,
    `--vx-pop-shadow: ${t.pop};`,
  ];
  if (t.accent2) lignes.push(`--vx-accent-2: ${t.accent2};`);
  if (t.touche) lignes.push(`--vx-touche: ${t.touche};`);
  if (t.entete) lignes.push(`--vx-entete: ${t.entete};`);
  lignes.push(`color-scheme: ${t.sombre ? "dark" : "light"};`);
  return lignes.map((l) => indent + l).join("\n");
}

const [classique, ...autres] = THEMES;
const css = `/* =====================================================================
   vast-themix — thèmes. FICHIER GÉNÉRÉ par scripts/generer.mjs :
   modifier src/themes.mjs puis lancer « npm run build ».
   Sans data-theme : « Auto », ${classique.nom} clair ou sombre selon le système.
   ===================================================================== */

:root {
${jetons(classique)}
  /* Jetons facultatifs : repli sur l'accent, pas d'en-tête plein. */
  --vx-accent-2: var(--vx-accent);
  --vx-touche: var(--vx-accent);
  --vx-entete: transparent;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
${jetons(AUTO_SOMBRE, "    ")}
  }
}
:root[data-theme="${classique.id}"] { color-scheme: light; }
${autres.map((t) => `\n/* ${t.nom} */\n:root[data-theme="${t.id}"] {\n${jetons(t)}\n}`).join("\n")}
`;

/* ---------- themix.js / themix.mjs ---------- */
const picker = readFileSync(src("picker.js"), "utf8");
const js = `/* vast-themix — FICHIER GÉNÉRÉ par scripts/generer.mjs à partir de src/picker.js et src/themes.mjs. */
(function () {
"use strict";
const THEMES = ${JSON.stringify(THEMES, null, 2)};
const AUTO_SOMBRE = ${JSON.stringify(AUTO_SOMBRE, null, 2)};
${picker}
})();
`;
const mjs = `/* vast-themix — FICHIER GÉNÉRÉ. Point d'entrée pour les bundlers. */
import "./themix.js";
const api = globalThis.VastThemix;
export const THEMES = api.THEMES;
export const AUTO_SOMBRE = api.AUTO_SOMBRE;
export const SOMBRES = api.SOMBRES;
export const appliquerTheme = api.appliquerTheme;
export const scriptDemarrage = api.scriptDemarrage;
export default api;
`;

/* ---------- Écriture ou vérification ---------- */
const sorties = {
  "themes.css": css,
  "themix.js": js,
  "themix.mjs": mjs,
  "base.css": readFileSync(src("base.css"), "utf8"),
  "polices.css": readFileSync(src("polices.css"), "utf8"),
};

if (verifier) {
  const perimes = Object.entries(sorties).filter(([f, c]) => !existsSync(dist(f)) || readFileSync(dist(f), "utf8") !== c);
  if (perimes.length) {
    console.error(`dist/ n'est pas à jour (${perimes.map(([f]) => f).join(", ")}) : lancer « npm run build » et committer.`);
    process.exit(1);
  }
  console.log("dist/ est à jour.");
} else {
  rmSync(dist(""), { recursive: true, force: true });
  mkdirSync(dist(""), { recursive: true });
  for (const [f, c] of Object.entries(sorties)) writeFileSync(dist(f), c);
  cpSync(src("assets"), dist("assets"), { recursive: true });
  console.log(`dist/ généré : ${THEMES.length} thèmes (+ Auto).`);
}
