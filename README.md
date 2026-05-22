# Orion4D Generative Paint

<img width="913" height="1092" alt="image" src="https://github.com/user-attachments/assets/1e536835-82e8-42d7-b003-7856b25082db" />
<img width="1444" height="989" alt="image" src="https://github.com/user-attachments/assets/e14260a0-d6de-4859-ac37-ab8f4eb9dc67" />

**Orion4D Generative Paint** est un custom node pour **ComfyUI** qui ajoute une interface de peinture avancée directement utilisable depuis le navigateur.

Il permet de créer, modifier, composer et exporter une image en couches, avec des outils proches d’un mini éditeur graphique : calques, pinceaux, formes, sélections, dégradés, remplissage, palettes, images importées, transformations et sauvegarde de projets.

Le node est pensé pour les workflows créatifs où l’on veut préparer rapidement :

- une image de base ;
- un masque ;
- une composition graphique ;
- une texture ;
- une silhouette ;
- une zone de travail pour l’inpainting ;
- une base visuelle avant génération ou post-traitement dans ComfyUI.

---

## Objectif du projet

**Generative Paint** n’a pas vocation à remplacer Photoshop, Krita ou GIMP.

Son objectif est différent : proposer un éditeur graphique léger, local, intégré à ComfyUI, utilisable rapidement pendant la construction d’un workflow.

Il sert à créer ou modifier une image sans quitter ComfyUI, puis à renvoyer directement le résultat dans le node sous forme de sorties exploitables.

---

## Fonctionnalités principales

### Interface de peinture intégrée

- Interface HTML ouverte dans le navigateur.
- Canvas interactif.
- Zoom.
- Déplacement de la vue.
- Grille optionnelle.
- Accrochage à la grille.
- Formats prédéfinis.
- Dimensions manuelles.
- Sauvegarde de projet.
- Récupération de l’image finale dans ComfyUI.
- Prévisualisation du projet directement dans le node.

---

## Sorties du node

Le node renvoie plusieurs sorties utilisables dans ComfyUI :

| Sortie | Description |
|---|---|
| `image` | Image RGB avec fond appliqué selon le réglage choisi |
| `rgba` | Image RGBA avec transparence conservée |
| `mask` | Masque généré à partir de la transparence |

Ces sorties permettent d’utiliser Generative Paint pour préparer aussi bien des images finales que des masques ou des calques intermédiaires.

---

## Gestion des projets

Generative Paint utilise un système de projet local.

Chaque projet sauvegardé contient :

- les calques ;
- les paramètres de canvas ;
- les informations de couleurs ;
- les palettes ;
- les images importées ;
- la composition éditable ;
- une image PNG de prévisualisation et de sortie.

Les formats définis dans le node servent à créer un **nouveau projet**.  
Lorsqu’un projet existant est rouvert, il conserve sa taille originale enregistrée dans le fichier projet.

Exemple :

```text
Projet créé en 1500 × 1500 px
→ il reste en 1500 × 1500 px au prochain chargement,
même si le node est ensuite réglé sur 2048 × 2048 ou 16:9.
```

---

## Calques

Le système de calques permet de travailler de manière souple et non destructive.

Fonctions disponibles :

- création de calque ;
- nouveau calque placé au-dessus du calque actif ;
- duplication ;
- suppression ;
- fusion ;
- renommage ;
- visibilité ;
- verrouillage de transparence ;
- opacité ;
- modes de fusion ;
- déplacement dans la pile ;
- sélection du calque actif ;
- bouton **Mute/Solo** pour isoler rapidement un calque.

Les opérations de copier, couper et coller créent automatiquement un nouveau calque au-dessus du calque actif.

---

## Outils de dessin

Generative Paint propose plusieurs outils de dessin et de composition.

### Outils principaux

- Brush ;
- Eraser ;
- Fill ;
- Shapes ;
- Gradient ;
- Move ;
- Rotate ;
- Scale ;
- Lasso ;
- Rectangle selection ;
- Ellipse selection ;
- Zoom ;
- Pan.

### Formes disponibles

- ligne ;
- cercle ;
- ellipse ;
- rectangle ;
- triangle ;
- étoile ;
- hexagone ;
- octogone ;
- texte ;
- image importée.

---

## Paramètres génératifs

L’outil repose sur un système de paramètres qui permet de produire des formes répétées, symétriques ou aléatoires.

Paramètres disponibles selon les outils :

- rotation ;
- opacité ;
- branches ;
- offset ;
- épaisseur de ligne ;
- taille ;
- step ;
- smoothing ;
- couleur fixe ;
- couleur aléatoire ;
- couleurs depuis palette ;
- variation HSL ;
- symétrie.

Plusieurs paramètres peuvent être randomisés pour obtenir des effets graphiques rapidement.

---

## Sélections

<img width="764" height="790" alt="image" src="https://github.com/user-attachments/assets/626ddd86-4879-42c4-b75a-de9973293f68" />

L’application dispose de plusieurs outils de sélection :

- lasso ;
- sélection rectangulaire ;
- sélection elliptique.

Comportements disponibles :

- sélection active visible avec contour animé ;
- clic hors sélection pour désélectionner ;
- double-clic sur l’outil de sélection pour désactiver la sélection ;
- suppression des pixels sélectionnés ;
- copie ;
- découpe ;
- collage sur un nouveau calque ;
- déplacement des pixels sélectionnés ;
- rotation des pixels sélectionnés ;
- mise à l’échelle des pixels sélectionnés ;
- déplacement de la sélection seule avec clic droit maintenu ;
- ajout à la sélection ;
- soustraction de la sélection ;
- cercle parfait ;
- carré parfait.

Les sélections combinées conservent leur masque réel.  
Une soustraction au lasso dans une sélection rectangulaire produit donc une vraie forme découpée, et non simplement un rectangle englobant.

---

## Dégradés

<img width="288" height="1278" alt="image" src="https://github.com/user-attachments/assets/e7e8259c-857e-4409-ad7a-fe7f25d0631b" />

L’outil Gradient permet d’appliquer différents types de dégradés sur le calque actif.

Modes disponibles :

- 1 couleur vers transparent ;
- 2 couleurs ;
- 3 couleurs ;
- gradient eraser.

Types de dégradés :

- linéaire ;
- radial ;
- angulaire ;
- réfléchi ;
- losange.

Options disponibles :

- aperçu miniature ;
- inversion rapide des couleurs ;
- édition des stops ;
- couleurs sélectionnables depuis la palette Gradient ;
- double-clic sur une couleur pour ouvrir le sélecteur natif ;
- option **Existing pixels only** pour limiter l’effet aux pixels déjà présents ;
- intensité réglable pour le mode eraser.

---

## Palettes

<img width="298" height="842" alt="image" src="https://github.com/user-attachments/assets/95d314e3-a7d4-4182-8b22-8c932c9b9901" />

Generative Paint inclut un système de palettes locales.

Fonctions disponibles :

- palette de couleurs principale ;
- palette dédiée aux dégradés ;
- sélection directe depuis le nuancier ;
- import de palette ;
- export de palette ;
- sauvegarde locale ;
- chargement de palettes enregistrées ;
- suppression de palettes.

Les palettes sont stockées dans le dossier :

```text
palettes/
```

---

## Images utilisateur

<img width="302" height="798" alt="image" src="https://github.com/user-attachments/assets/47ffc343-e6aa-48d9-91fc-8708eaafe280" />

Il est possible d’utiliser des images externes dans l’éditeur.

Les images utilisateur peuvent être placées dans le dossier :

```text
user_images/
```

Elles peuvent ensuite être utilisées comme éléments graphiques dans l’interface.

---

## Polices

Le dossier `fonts/` permet d’ajouter des polices utilisables par l’outil texte.

```text
fonts/
```

Formats recommandés :

```text
.ttf
.otf
.woff
.woff2
```

---

## Effets personnalisés

<img width="442" height="649" alt="image" src="https://github.com/user-attachments/assets/75cad875-c788-4cc7-a6f3-015195b84779" />

Generative Paint peut charger des effets personnalisés depuis le dossier du custom node ou depuis le dossier :

```text
effects/
```

Les scripts d’effets peuvent être écrits en JavaScript ou en Python selon leur intégration.

Exemples de noms reconnus :

```text
effect_example.js
effect_example.py
my_effect.gp_effect.js
my_effect.gp_effect.py
```

Cette approche permet d’étendre l’éditeur sans modifier directement le cœur de l’application.

---

## Installation

1. Fermer ComfyUI.

2. Copier le dossier du custom node dans :

```text
ComfyUI/custom_nodes/Orion4D_generative_paint/
```

3. Vérifier que la structure ressemble à ceci :

```text
Orion4D_generative_paint/
├── __init__.py
├── node.py
├── web/
│   ├── generative_paint_comfy.html
│   ├── generative-paint-web.js
│   └── generative_paint_node.js
├── effects/
├── fonts/
├── gradient/
├── palettes/
├── presets/
├── projects/
└── user_images/
```

4. Redémarrer ComfyUI.

5. Ajouter le node :

```text
Orion4D Generative Paint Projects
```

dans un workflow.

---

## Utilisation rapide

Flux typique :

1. Ajouter le node **Orion4D Generative Paint Projects** dans ComfyUI.
2. Choisir un projet existant ou sélectionner `__new__`.
3. Définir un nom de projet.
4. Choisir un format prédéfini ou manuel.
5. Cliquer sur **Open App**.
6. Peindre, composer ou modifier l’image.
7. Sauvegarder depuis l’interface.
8. Revenir dans ComfyUI.
9. L’image est mise à jour dans le node.

---

## Raccourcis clavier

| Raccourci | Action |
|---|---|
| `B` | Brush |
| `G` | Eraser |
| `F` | Fill |
| `L` | Lasso |
| `V` | Move |
| `R` | Rotate |
| `E` | Clear active layer |
| `Ctrl + C` | Copier la sélection |
| `Ctrl + X` | Couper la sélection |
| `Ctrl + V` | Coller sur un nouveau calque |
| `Ctrl + D` | Désélectionner |
| `Delete` / `Suppr` | Supprimer les pixels sélectionnés ou supprimer le calque selon le contexte |
| `Alt + sélection` | Ajouter à la sélection active |
| `Ctrl + sélection` | Soustraire de la sélection active |
| `Maj + ellipse` | Cercle parfait |
| `Maj + rectangle` | Carré parfait |
| Clic droit maintenu | Déplacer la sélection active |

---

## Dossiers du projet

### `web/`

Contient l’interface et la logique côté navigateur.

```text
web/generative_paint_comfy.html
web/generative-paint-web.js
web/generative_paint_node.js
```

### `projects/`

Contient les projets sauvegardés.

```text
projects/
```

Chaque projet utilise un nom sécurisé dérivé du nom saisi dans le node.

### `palettes/`

Contient les palettes de couleurs.

```text
palettes/
```

### `gradient/`

Contient les dégradés sauvegardés.

```text
gradient/
```

### `presets/`

Contient les presets utilisés par l’interface.

```text
presets/
```

### `user_images/`

Contient les images utilisateur disponibles dans l’application.

```text
user_images/
```

### `fonts/`

Contient les polices ajoutées par l’utilisateur.

```text
fonts/
```

### `effects/`

Contient les effets personnalisés.

```text
effects/
```

---

## Conseils d’utilisation

- Utiliser plusieurs calques pour garder un workflow flexible.
- Dupliquer un calque avant une transformation importante.
- Utiliser les sélections pour limiter les remplissages, dégradés et transformations.
- Utiliser `Alt + sélection` et `Ctrl + sélection` pour construire des masques complexes.
- Utiliser le bouton **Mute/Solo** pour isoler rapidement un calque pendant le travail.
- Garder les projets importants dans le dossier `projects/`.
- Éviter les noms de projets trop longs ou contenant des caractères spéciaux.
- Recharger la liste des projets dans le node si un projet nouvellement créé n’apparaît pas immédiatement.

---

## Développement

Le projet repose principalement sur trois fichiers :

```text
node.py
web/generative_paint_comfy.html
web/generative-paint-web.js
```

Le fichier suivant gère l’intégration du node dans l’interface ComfyUI :

```text
web/generative_paint_node.js
```

---

## Dépannage

### Le projet ne s’ouvre pas

Vérifier que le fichier projet est bien présent dans :

```text
projects/
```

Vérifier aussi que ComfyUI a bien été redémarré après installation ou remplacement des fichiers.

---

### Le navigateur garde une ancienne version de l’interface

Faire un rechargement dur :

```text
Ctrl + F5
```

ou vider le cache du navigateur pour l’adresse locale de ComfyUI.

---

### Le projet n’apparaît pas dans la liste

Cliquer sur :

```text
Refresh Projects
```

dans le node.

Si besoin, redémarrer ComfyUI.

---

### L’image affichée dans le node n’est pas à jour

Cliquer sur :

```text
Refresh Projects
```

ou relancer le workflow.

---

### Le canvas n’a pas la taille attendue

Pour un nouveau projet, la taille vient des réglages du node.

Pour un projet existant, la taille vient du projet sauvegardé.  
C’est volontaire afin d’éviter de déformer une image existante.

---

## Compatibilité

Le custom node est conçu pour ComfyUI et un navigateur moderne.

Navigateurs recommandés :

- Chrome ;
- Edge ;
- Firefox récent.

Le projet a été pensé pour une utilisation locale avec ComfyUI.

---

## Limitations actuelles

Cette première version est fonctionnelle, mais certaines limites peuvent encore exister :

- l’interface dépend du navigateur ;
- certains raccourcis peuvent être capturés différemment selon le système ;
- les très grands canvas peuvent consommer beaucoup de mémoire ;
- les effets personnalisés demandent une structure de script correcte ;
- le système de projet est local au dossier du custom node.

---
<div align="center">

<h3>🌟 <strong>Show Your Support</strong></h3>
<p>If this project helped you, please consider giving it a ⭐ on GitHub!</p>
<p><strong>Made with ❤️ for the ComfyUI community</strong></p>
<p><strong>by Orion4D</strong></p>
<a href="https://ko-fi.com/orion4d">
<img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Buy Me A Coffee" height="41" width="174">
</a>

</div>

