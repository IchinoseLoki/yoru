# Yoru

**[Run online →](https://ichinoseloki.github.io/yoru/)** &nbsp; · &nbsp; **[Download ZIP ↓](https://github.com/IchinoseLoki/yoru/archive/refs/heads/main.zip)**

[![Sunset over a mountain lake, made with the Ember palette](./example.svg)](https://ichinoseloki.github.io/yoru/)

Yoru turns a word into a mountain landscape. Change the word to move the ridges and trees, or keep it and change the colors. When you like the view, save it as a banner.

## Make the sunset above

1. [Open Yoru](https://ichinoseloki.github.io/yoru/). A purple mountain scene appears.
2. Under **Palette**, choose **Ember**. In **Scene seed**, type `Crimson` with a capital C.
3. Set **Moon radius** to **96**. Turn off **Shrine gate** and leave **Stars** on.
4. Clear both **Heading** and **Tagline**. You should now see the sunset above with no text over it.
5. Click **Save SVG**. Look for `yoru-ember.svg` in your downloads. You can open it in a browser to see the finished 1600 × 450 banner.

## Make it yours

Try changing just the palette to **Lagoon**. The sky and lake change color, but the mountains stay put. Click **Shuffle** to generate a different landscape.

If you want to come back to a scene, copy the seed and note the other settings. Capital letters matter. **Reset** brings back the original purple scene.

**Prefer the ZIP?** Extract the folder and open `index.html` in your browser. Keep `scene.js` beside it.

<details>
<summary><strong>Generate the same image from JavaScript</strong></summary>

With [Node.js](https://nodejs.org/en/download) 20 or newer installed, save the following as `sunset.cjs` next to `scene.js`.

```js
const fs = require('node:fs');
const Yoru = require('./scene.js');

const image = Yoru.render({
  seed: 'Crimson',
  theme: 'ember',
  moon: 96,
  gate: false
});

fs.writeFileSync('landscape.svg', image);
```

Open a terminal in that folder and run `node sunset.cjs`. It writes `landscape.svg` to the same folder, replacing any previous file with that name.

| Setting | What it changes |
| --- | --- |
| `seed` | The landscape. The default is `loki`. |
| `theme` | The colors. Choose `wisteria`, `ember`, `lagoon` or `cobalt`. |
| `moon` | The moon's radius, from 34 to 119. |
| `gate` and `stars` | Set either to `false` to hide it. |
| `title` and `subtitle` | Optional lettering. Fonts can look different across devices. |

</details>

<details>
<summary><strong>How the landscape is drawn and tested</strong></summary>

[The renderer](./scene.js) starts a ridge with a few points and inserts smaller slopes between them. Stars use their own sequence of random numbers so toggling them never moves the terrain.

Run `node --test scene.test.cjs` in the project folder. You should see six passing tests. One recreates the sunset and compares it with `example.svg`.

</details>
