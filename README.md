# Cat Game

Application Vue 3 avec Vite, Pinia et Tailwind CSS 3.

## Démarrage

Utiliser Node.js `^22.18.0` ou `>=24.12.0`, conformément à `package.json`.

```sh
npm install
npm run dev
```

```sh
npm run build
npm run preview
```

## Styles

La configuration reprend celle de `rpg-animaux` : Tailwind 3 via PostCSS et
Autoprefixer, styles de base dans `src/assets/main.css`, polices Share Tech,
DynaPuff et Silkscreen chargées depuis Google Fonts dans `index.html`.
Les polices système prennent le relais sans connexion.

`tailwind.config.cjs` utilise l’extension `.cjs` car cette configuration est
écrite en CommonJS et le projet utilise les modules ES. Le plugin de couleurs
pour les cadres SVG est conservé.

## GameLayout

`src/components/ui/layout/GameLayout.vue` reprend la disposition responsive
et la navigation par catégories du projet source. `src/App.vue` en montre
une utilisation minimale.

Slots disponibles :

- `screen` : zone d’affichage occupant toute la hauteur et la largeur disponibles.
- `panel` : bandeau superposé en bas de l’écran, limité à 50 % de sa hauteur et défilable.
- `screen-menu` : commandes superposées au bord inférieur de l’écran.
- `fullPanel` : contenu occupant toute la surface à la place du duo écran/panneau.
- `overlay` : indicateurs libres superposés en haut ; ajouter `pointer-events-auto`
  aux contrôles interactifs.

Le parent doit fournir une hauteur définie, comme dans `App.vue`.
L’écran reste derrière le bandeau, qui ne réserve aucune place dans la mise en page.
Le cadre de l’application utilise `100svh` et les marges `safe-area-inset-*`
pour protéger le contenu des encoches et de la zone de gestes des smartphones,
avec un minimum de 8 px en haut et en bas.

Pour la navigation, utiliser `showCategoryNav`, `categories` (objets avec `label`
et éventuellement `key` ou `value`) et `activeCategoryIndex`. Le parent met à
jour l’index en réponse à `select-category` (index) et `select-relative-category`
(direction : -1 ou 1). Les gestes tactiles et le stylet déclenchent également
ce dernier événement. Les props `animateCategoryScreen`, `animateCategoryPanel`
et `animateCategoryFullPanel` activent les transitions correspondantes.

Les indicateurs de ressources et d’exploration spécifiques au jeu source ont
été remplacés par `overlay`. L’icône du menu est un SVG intégré, sans dépendance
à un système d’icônes.

## Chat animé et page Test

`CatCharacter.vue` dans `src/components/characters` est indépendant de la page Test.
Il accepte `animation` (`stand`, `walk` ou `lying`), `furColor`, `innerEarColor`, `eyeColor`,
`speed` (1 par défaut) et `label` pour son nom accessible. Donner une taille à son
conteneur pour régler sa taille d’affichage.

```vue
<CatCharacter animation="walk" fur-color="#c9a078" :speed="1.2" />
```

`src/characters/catArtwork.js` extrait les parties du SVG local une seule fois,
ignore les états de visibilité de l’éditeur et isole les identifiants par chat.
Le SVG source reste intact. `catAnimations.js` décrit les points d’attache,
échelles, couches et décalages des quatre pattes. Les mouvements CSS sont dans
`CatCharacter.vue` et respectent la préférence de réduction des animations.
`stand` utilise le corps assis ; `walk` marche sur place avec le corps de profil.

`src/components/test/CatPlayground.vue` contient uniquement les contrôles de test
et leurs valeurs : choix d’animation et couleurs. La page `/test` l’affiche dans
`GameLayout`.

### Regard

Le chat regarde automatiquement autour de lui par défaut (`staring=false`).
Il choisit une direction différente toutes les 1,2 à 3,6 secondes et déplace
ses pupilles en 140 ms, indépendamment de la marche et du clignement.

```vue
<CatCharacter staring gaze-direction="up-right" />
```

`gazeDirection` accepte `center`, `up`, `down`, `left`, `right`, `up-left`,
`up-right`, `down-left` et `down-right`. Les directions sont celles de l’écran.
Le mode fixe conserve le clignement. Le mode automatique suspend ses temporisateurs
quand la page est masquée ou lorsque la réduction des animations est demandée.
Les amplitudes se règlent dans `src/characters/catGaze.js`.
La page Test propose ces réglages dans Animation → Regard.

### Pose couchée

`animation="lying"` réutilise le corps, la jambe, la patte et la queue de
`side_view`. Les placements de `lyingPose` dans `catAnimations.js` reproduisent
le repère `side_lay` dessiné dans Inkscape. Aucune géométrie de ce repère n’est
embarquée dans les définitions du chat. La tête reste au même emplacement et
conserve sa respiration, son regard et son clignement. La pose est accessible
dans Test → Animation → Mouvement.

## Comparaison SVG / PIXI

La page Test propose deux catégories supplémentaires, SVG et PIXI. Chacune affiche
les cinquante mêmes spécimens définis dans `src/components/test/comparisonCats.js` :
palettes variées, poses stand/walk/lying et vitesses différentes. Les regards
et clignements restent aléatoires et ne sont pas synchronisés entre les moteurs.
Les chats se chevauchent sur cinq lignes de sol. Les lignes hautes sont dessinées
derrière les lignes basses, avec une légère réduction de taille en profondeur.
Le placement, la vitesse et le décalage initial de chaque individu sont partagés
entre les deux moteurs et conservés lors des changements d’onglet.

- `SvgCatComparison.vue` utilise cinquante composants `CatCharacter`.
- `PixiCatComparison.vue` charge PixiJS à la demande et affiche les chats en WebGL.
- `src/characters/pixi/svgParts.js` convertit les formes du SVG en textures
  partagées lorsqu’elles sont identiques, en conservant les groupes et clones.
- `src/characters/pixi/createPixiCat.js` assemble les poses et anime les parties,
  avec compensation des pieds, respiration, queue, clignement et regard.

Un seul moteur est monté à la fois. Quitter PIXI arrête la boucle de rendu et
libère le canvas et ses textures. Les textures GPU sont recréées au prochain montage, en réutilisant les images
décodées encore en cache ; cette préparation ne doit pas être confondue avec
le coût des animations.
Le rendu est suspendu quand la page est masquée et respecte la préférence de
réduction des animations. La résolution du canvas suit la densité réelle de l’écran, notamment sur iPhone
Retina. Les images SVG décodées sont conservées dans un cache limité à environ
16 Mio et 128 entrées ; les textures GPU restent propres à chaque scène.

Cette scène permet une première comparaison visuelle ; elle ne constitue pas
encore une mesure de performances sur iPhone. Les animations CSS SVG et les
courbes JavaScript PIXI sont proches mais ne sont pas strictement identiques.

Le composant SVG accepte aussi `animationOffset` (secondes, zéro par défaut) :
un délai négatif avance les animations de marche, queue et respiration sans
attendre au démarrage. PIXI applique le même décalage à son horloge de mouvement,
sans avancer les temporisateurs du regard et du clignement.

Dans les scènes de comparaison, les chats sont réduits à un dixième de leur
taille initiale. Les marcheurs parcourent leur ligne de sol dans les deux sens,
avec des durées et positions de départ individuelles. Le calcul du trajet est
partagé entre SVG et PIXI (`comparisonMotion`). Le retournement inverse seulement
le groupe du corps autour de l’axe x=425 ; la tête reste de face. Le composant
SVG expose `facingLeft` pour réutiliser cette orientation ailleurs.
