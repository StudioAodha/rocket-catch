# A giant catches a rocket, and every bit of it is typed

<img src="media/rocket-catch.webp" width="320" alt="A rocket made of typed letters lifts off. A giant in a sequined coat and star glasses catches it, then throws it across space">

The picture is 135 letters wide and 108 tall, drawn in JavaScript. The code under the picture is the code drawing it, all 811 lines.

## Run it
1. Download this repo: **Code**, then **Download ZIP**, and unzip it.
2. Open `index.html` in your browser.
3. Press **Pause** and drag the slider to look at any moment.

There is nothing to install, and it works offline.

**It will look choppy while it plays.** Every letter is worked out again for every frame, and the scenes with the giant can take half a second each. The posted film is smooth because its frames were drawn one at a time and then joined into a video.

## Change something
Open `giant.js` and find this line near the top:

```js
const RED = [1, .1, .06], GOLD = [1, .7, .2], BLUE = [.13, .32, 1];
```

The three numbers are red, green and blue. Change `RED` to `[.1, .9, .3]`, save and reload the page. The rocket turns green, and the code on screen shows your new line too.

## What's in here
| File | What it does |
|---|---|
| `giant.js` | The whole picture: the rocket, the giant, the stars and every move |
| `film.js` | Which lines of code are on screen, and the small labels |
| `editor.js` | Draws the scrolling code. Works on its own in other projects. |
| `play.js` | The button and the slider |

For a sharper picture, add `?out=1080` to the end of the address.

## Credits and license
- Code and film by Studio Aodha, under the [MIT license](LICENSE).
- The font, JetBrains Mono, keeps its own license, the SIL Open Font License. It's in `assets/fonts`.
