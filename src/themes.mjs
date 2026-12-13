/**
 * vast-themix — source unique des thèmes.
 *
 * Ajouter un thème = ajouter un objet ici, puis `npm run build`
 * (régénère dist/themes.css et dist/themix.js). Tout le reste en découle :
 * le CSS des deux sites, le sélecteur de thème et l'atelier.
 *
 * Jetons obligatoires : bg, deco, panel, panel2, ink, muted, line,
 *   accent, onAccent, ok, okBg, danger, shadow, pop, sombre.
 * Jetons facultatifs (repli automatique) :
 *   accent2 (dégradés, défaut = accent), touche (titres et icônes, défaut = accent),
 *   entete (en-tête plein, défaut = aucun).
 */

/** Thème par défaut (« Classique »), aussi utilisé en mode Auto quand le système est clair. */
const CLASSIQUE = {
  id: "classique", nom: "Classique", sombre: false,
  bg: "#f3ecdc", deco: "radial-gradient(1200px 600px at 10% -10%, #fff7e3 0%, transparent 60%)",
  panel: "#fffaf0", panel2: "#f7efdd", ink: "#2d2416", muted: "#7a6a52", line: "#dccfb4",
  accent: "#b5651d", onAccent: "#ffffff", ok: "#4c8a2f", okBg: "#e7f2dc", danger: "#c0392b",
  shadow: "0 1px 3px rgba(60, 40, 10, .12)", pop: "0 10px 30px rgba(60, 40, 10, .22)",
};

/** Mode Auto quand le système est sombre. */
export const AUTO_SOMBRE = {
  id: "auto-sombre", nom: "Auto (système sombre)", sombre: true,
  bg: "#1b1812", deco: "none",
  panel: "#26221a", panel2: "#2d281f", ink: "#eee4cf", muted: "#a8987c", line: "#3d3628",
  accent: "#e09a52", onAccent: "#1b1812", ok: "#8cc66a", okBg: "#26331c", danger: "#e57368",
  shadow: "none", pop: "0 10px 30px rgba(0, 0, 0, .5)",
};

/** Thèmes proposés aux visiteurs, dans l'ordre d'affichage du sélecteur. */
export const THEMES = [
  CLASSIQUE,
  { id: "d3-nuit", nom: "Dofus 3 — Nuit", sombre: true,
    bg: "#121417", deco: "radial-gradient(900px 500px at 50% -20%, #232a31 0%, transparent 70%)",
    panel: "#1d2126", panel2: "#252a30", ink: "#ece3cf", muted: "#9a9384", line: "#3a3324",
    accent: "#d9a648", onAccent: "#17140d", ok: "#9ccc5a", okBg: "#1f2a1a", danger: "#e57368",
    shadow: "0 0 0 1px rgba(217, 166, 72, .08), 0 4px 12px rgba(0, 0, 0, .35)", pop: "0 12px 32px rgba(0, 0, 0, .6)" },
  { id: "d3-bois", nom: "Dofus 3 — Bois", sombre: true,
    bg: "#1c140e", deco: "radial-gradient(1000px 600px at 0% 0%, #2f2116 0%, transparent 65%)",
    panel: "#2a1f16", panel2: "#33261b", ink: "#f1e2c6", muted: "#b39b7a", line: "#4d3a28",
    accent: "#e8913a", onAccent: "#1c140e", ok: "#a9c75b", okBg: "#2c2e17", danger: "#e57368",
    shadow: "inset 0 1px 0 rgba(255, 220, 170, .05), 0 3px 10px rgba(0, 0, 0, .4)", pop: "0 12px 32px rgba(0, 0, 0, .6)" },
  { id: "incarnam", nom: "Incarnam", sombre: false,
    bg: "#e6f0f7", deco: "radial-gradient(800px 400px at 80% -10%, #ffffff 0%, transparent 70%), radial-gradient(600px 300px at 0% 30%, #f6fbff 0%, transparent 70%)",
    panel: "#ffffff", panel2: "#f1f7fb", ink: "#1f3244", muted: "#64788a", line: "#c9dbe8",
    accent: "#2f86c4", onAccent: "#ffffff", ok: "#3f9a5a", okBg: "#e2f4e7", danger: "#c0392b",
    shadow: "0 2px 8px rgba(47, 134, 196, .12)", pop: "0 12px 30px rgba(31, 50, 68, .2)" },
  { id: "amakna", nom: "Amakna", sombre: true,
    bg: "#161d14", deco: "radial-gradient(1000px 500px at 100% 0%, #24321e 0%, transparent 65%)",
    panel: "#1f281b", panel2: "#273222", ink: "#e8eed9", muted: "#9aa98a", line: "#34442c",
    accent: "#d6bf5a", onAccent: "#161d14", ok: "#8fd16a", okBg: "#22361b", danger: "#e57368",
    shadow: "0 3px 10px rgba(0, 0, 0, .35)", pop: "0 12px 32px rgba(0, 0, 0, .6)" },
  { id: "frigost", nom: "Frigost", sombre: true,
    bg: "#0d1822", deco: "radial-gradient(900px 500px at 50% -10%, #1b3347 0%, transparent 70%)",
    panel: "#142433", panel2: "#1a2e40", ink: "#e3f1fb", muted: "#8eaabf", line: "#24405a",
    accent: "#7fd0f0", onAccent: "#0d1822", ok: "#8be0c4", okBg: "#133430", danger: "#e57368",
    shadow: "0 0 0 1px rgba(127, 208, 240, .06), 0 4px 14px rgba(0, 0, 0, .4)", pop: "0 12px 32px rgba(0, 0, 0, .6)" },
  { id: "otomai", nom: "Otomaï", sombre: false,
    bg: "#efe4cc", deco: "radial-gradient(900px 500px at 100% 0%, #d8efe9 0%, transparent 60%)",
    panel: "#fbf5e7", panel2: "#f3ead4", ink: "#2b2a1f", muted: "#7b7660", line: "#d9cba6",
    accent: "#178a83", onAccent: "#ffffff", ok: "#5a8f2b", okBg: "#e5f0d3", danger: "#c0392b",
    shadow: "0 1px 4px rgba(70, 55, 20, .14)", pop: "0 12px 30px rgba(70, 55, 20, .25)" },
  { id: "sufokia", nom: "Sufokia", sombre: true,
    bg: "#0b1d24", deco: "radial-gradient(1000px 600px at 85% -10%, #134a55 0%, transparent 65%), radial-gradient(700px 500px at -10% 100%, #0f3340 0%, transparent 60%)",
    panel: "#11303a", panel2: "#163a46", ink: "#e4f4f1", muted: "#8fb5b3", line: "#22505c",
    accent: "#3fd1b4", onAccent: "#082028", accent2: "#f2c35b", ok: "#9be07a", okBg: "#173b2c", danger: "#ff7a6b",
    shadow: "0 0 0 1px rgba(63, 209, 180, .07), 0 6px 18px rgba(0, 0, 0, .35)", pop: "0 14px 36px rgba(0, 0, 0, .6)" },
  { id: "krosmoz", nom: "Krosmoz", sombre: true,
    bg: "#100d1f", deco: "radial-gradient(900px 520px at 15% -10%, #2c2160 0%, transparent 65%), radial-gradient(800px 500px at 100% 30%, #3a1747 0%, transparent 60%)",
    panel: "#1a1630", panel2: "#211c3c", ink: "#ece8ff", muted: "#a39cc8", line: "#352d5e",
    accent: "#a98bff", onAccent: "#120e24", accent2: "#ff8bd1", ok: "#7de0b0", okBg: "#153328", danger: "#ff6b81",
    shadow: "0 0 0 1px rgba(169, 139, 255, .10), 0 6px 20px rgba(0, 0, 0, .45)", pop: "0 16px 40px rgba(0, 0, 0, .65)" },
];
