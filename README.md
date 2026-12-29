# Yoru

![Example of a warm sunset scene with a mountain lake](./example.svg)

Yoru turns a short word into a night sky, layered mountains and reflections on a lake. The same seed always brings back the same landscape. Try the **loki** seed with the **Wisteria** palette to recreate my GitHub banner, then save your own scene as an SVG.

## Try it

1. Choose **Code → Download ZIP**, then extract the folder.
2. Open `index.html` in a recent desktop browser. Leave `scene.js` next to it.
3. Change the seed or choose **Shuffle**. Pick a palette and adjust the moon.
4. Clear both text fields for a landscape without lettering. Choose **Save SVG** to download a 1600 × 450 vector image.

No account, dependencies or network access are required. The exported file uses system fonts, so lettering can vary slightly across devices.

## How it works

`scene.js` builds an SVG from paths and reusable tree and star shapes. Each ridge starts with a few points. Subdividing the segments and nudging their midpoints creates smaller slopes. Separate random sequences keep the terrain steady when stars are toggled. The seed controls the geometry, while the palette controls the light.

The same renderer works in Node.js. Run this in the project folder to reproduce the example.

```js
const fs = require('node:fs');
const Yoru = require('./scene.js');
const svg = Yoru.render({ seed: 'Crimson', theme: 'ember', moon: 96, gate: false });
fs.writeFileSync('landscape.svg', svg);
```

### Settings

| Option | Values |
| --- | --- |
| `theme` | `wisteria`, `ember`, `lagoon` or `cobalt` |
| `seed` | Text, initially `loki` |
| `moon` | Radius from 34 to 119 |
| `gate`, `stars` | Boolean switches, both on by default |
| `title`, `subtitle` | Optional text. Short headings fit best. |

## Checks

Run `node --test scene.test.cjs` with Node 20 or newer. Tests cover repeatability, input handling, toggles and the example file.
