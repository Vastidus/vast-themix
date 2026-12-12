# vast-themix

Charte graphique partagée de **Famidex** et **Defidex** : thèmes de couleurs, polices Ysabeau,
socle CSS, castor et sélecteur de thème. Ajouter un thème ici le publie sur les deux sites.

L'**atelier** (`index.html`) permet d'essayer des thèmes sur des écrans des deux sites,
de retoucher les couleurs, de vérifier les contrastes et d'exporter un thème.

## Contenu

| Fichier | Rôle |
|---|---|
| `src/themes.mjs` | **Source unique des thèmes.** C'est ici qu'on ajoute ou modifie un thème. |
| `src/base.css` | Socle : polices, fond, barres de défilement, castor (`.vx-castor`, `.vx-tonneau`), arrondis `--vx-r-*`. |
| `src/picker.js` | API `VastThemix` et sélecteur `<vx-theme-picker>`. |
| `src/polices.css` | Import Google Fonts d'Ysabeau (inutile si le site les héberge lui-même). |
| `src/assets/castor/` | Images du castor. |
| `dist/` | **Généré** par `npm run build`, et committé : c'est ce que les sites utilisent. |
| `index.html`, `atelier/` | L'atelier. |
| `exemples/statique.html` | Intégration minimale dans un site statique. |

## Ajouter ou modifier un thème

1. Dans l'atelier, partir d'un thème (bouton « Dupliquer »), le retoucher, puis « Générer le CSS » :
   l'export est un objet prêt à coller.
2. Le coller dans le tableau `THEMES` de `src/themes.mjs`.
3. `npm run build`, vérifier dans l'atelier, committer **avec** `dist/`, pousser.

Le build refuse un thème incomplet, une couleur mal écrite ou un identifiant en double.

## Variables

Chaque thème définit, sur `:root[data-theme="…"]` :

| Variable | Usage |
|---|---|
| `--vx-bg`, `--vx-bg-deco` | Fond de page et son décor (dégradés) |
| `--vx-panel`, `--vx-panel-2` | Cartes, panneaux secondaires |
| `--vx-ink`, `--vx-muted`, `--vx-line` | Texte, texte atténué, bordures |
| `--vx-accent`, `--vx-on-accent` | Couleur principale et texte posé dessus |
| `--vx-ok`, `--vx-ok-bg`, `--vx-on-ok` | Validé, son fond, texte posé dessus |
| `--vx-danger` | Erreurs, interdits |
| `--vx-shadow`, `--vx-pop-shadow` | Ombre des cartes, des fenêtres |
| `--vx-accent-2` | Second accent (dégradés). Défaut : l'accent |
| `--vx-touche` | Mises en valeur (titres, icônes). Défaut : l'accent |
| `--vx-entete` | En-tête plein. Défaut : `transparent` |

Sans `data-theme`, le mode **Auto** suit le système (Classique clair ou sombre).

Quand un thème sombre est appliqué (par le sélecteur, `appliquerTheme` ou `scriptDemarrage`),
la page reçoit aussi l'attribut `data-vx-sombre` : de quoi cibler les thèmes sombres sans en tenir la liste
(variante `dark:` de Tailwind par exemple). En mode Auto, utiliser `prefers-color-scheme`.

## Intégration

### Site statique (Famidex)

Voir `exemples/statique.html` :

```html
<script>try{var t=localStorage.getItem("famidex:theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="/themix/polices.css">
<link rel="stylesheet" href="/themix/themes.css">
<link rel="stylesheet" href="/themix/base.css">
…
<vx-theme-picker storage-key="famidex:theme"></vx-theme-picker>
<script src="/themix/themix.js"></script>
```

### Next.js (Defidex)

```css
/* globals.css */
@import "vast-themix/themes.css";
@import "vast-themix/base.css";
```

```tsx
// Composant client : charge le sélecteur côté navigateur.
useEffect(() => { import("vast-themix"); }, []);
return <vx-theme-picker storage-key="defidex:theme" />;
```

Le script anti-flash : `scriptDemarrage("defidex:theme")` (exporté par `vast-themix`).

## Sélecteur `<vx-theme-picker>`

| Attribut | Rôle |
|---|---|
| `storage-key` | Clé localStorage (défaut `vx:theme`) |
| `align` | `right` (défaut) ou `left` : côté d'ouverture |
| `mode` | `document` (défaut) applique le thème à la page ; `evenement` émet seulement l'événement |
| `value` | Thème coché en mode `evenement` |

Événements : `vx-theme-change` (`detail.theme`) et `vx-theme-open` (pour fermer les autres menus du site).
Méthodes : `ouvrir()`, `fermer()`. Propriété `themes` : liste affichée (défaut : tous les thèmes).

## Publication

Le dépôt est public. Les sites suivent toujours la dernière version de la branche `main` ;
un push ici relance leur déploiement (Deploy Hooks Vercel).

## Redéploiement automatique des sites

À chaque push sur `main` qui touche `dist/` (ou `package.json`), le workflow
`.github/workflows/redeployer-sites.yml` vérifie `dist/` puis appelle les Deploy Hooks Vercel de Famidex et de
Defidex : chaque site se reconstruit avec la dernière charte. Les adresses des hooks sont dans les secrets du dépôt
`VERCEL_HOOK_FAMIDEX` et `VERCEL_HOOK_DEFIDEX`. On peut aussi le lancer à la main (onglet Actions → Run workflow).
