# CSS Filter effects collection for Generative Paint

Cette collection contient des effets JavaScript compatibles avec le système d'effets de Generative Paint V3.3+.

## Installation

Option recommandée :

1. Décompresse le ZIP à la racine du custom node Generative Paint.
2. Tu dois obtenir un dossier `effects/` contenant les fichiers `.gp_effect.js`.
3. Redémarre ComfyUI si nécessaire.
4. Ouvre Generative Paint.
5. Va dans `Effects`.
6. Clique sur `Refresh`.

## Contenu

- `CSS Filter — Custom string` : champ libre pour écrire une chaîne CSS, par exemple :
  - `contrast(130%) saturate(180%)`
  - `grayscale(100%) contrast(160%)`
  - `sepia(50%) hue-rotate(-12deg) brightness(110%)`
- `CSS Filter — Full stack` : tous les réglages principaux sous forme de sliders.
- Filtres séparés :
  - brightness / contrast
  - saturation / hue
  - grayscale
  - sepia
  - invert
  - blur
  - opacity
- Presets :
  - Vintage warm
  - Neon boost
  - Noir contrast
  - Faded matte
  - X-Ray
  - Dream blur
  - Bleach bypass
  - Pop color

## Notes

Ces effets utilisent `CanvasRenderingContext2D.filter`, donc ils reproduisent la logique CSS filter directement dans le navigateur.

Les effets s'appliquent au calque actif. Si une sélection existe, elle est respectée par Generative Paint.
Si le verrouillage de transparence du calque est actif, l'alpha original est préservé après application.
