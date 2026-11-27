# komi cafe

A prototype site for Komi Cafe, an Ottawa matcha pop-up. One long page: the next pop-up up top, a matcha made in 3D as you scroll, the menu, hosts so far, how to host, and where to find the table.

This is a pitch prototype. Some copy is a stand-in, and the photos are from Komi's own posts.

## Run it

Open `index.html`, or serve the folder:

```
npx serve .
```

## Change it

Everything lives in `src/`:

- `data.js`: pop-ups and the menu. The next pop-up rolls over by itself.
- `body.html`: the page.
- `style.css`: the look.
- `models.js`: the 3D cup, bowl, whisk and toppings (three.js).
- `app.js`: scroll, pointer, and the 3D scenes.
- `logo.json`: Komi's logo, traced.
- `map.json`: the streets and buildings around the pop-ups, in metres. Map data © OpenStreetMap contributors.

Then rebuild the page:

```
node build.mjs
```

## Built with

three.js, Lenis, and the Patrick Hand typeface.
