// Builds index.html from src/. Run: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url).pathname, src = here + 'src/';
const LG = JSON.parse(readFileSync(src + 'logo.json', 'utf8'));
const { POPUPS, MENU } = await import(src + 'data.js');
const data = { logo: { bodyc: LG.bodyc.d, komi: LG.komi.d, cafe: LG.cafe.d, face: LG.face.d }, POPUPS, MENU, MAP: JSON.parse(readFileSync(src + 'map.json', 'utf8')) };
const body = readFileSync(src + 'body.html', 'utf8').replace('%%FACE%%', LG.face.d).replace('%%P1%%', 'src/img/p1.jpg').replace('%%P2%%', 'src/img/p2.jpg');
const out = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>komi cafe · ottawa matcha pop-up</title>
<meta name="description" content="komi cafe: hand-whisked matcha, popping up around ottawa. find the next pop-up.">
<meta name="theme-color" content="#f4f1e6">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap">
<style>${readFileSync(src + 'style.css', 'utf8')}</style>
</head>
<body>
${body}
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/0.158.0/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script>window.__KOMI=${JSON.stringify(data)};</script>
<script>${readFileSync(src + 'models.js', 'utf8')}
${readFileSync(src + 'app.js', 'utf8')}</script>
</body>
</html>
`;
writeFileSync(here + 'index.html', out);
console.log('index.html', (out.length / 1024).toFixed(1) + 'KB');
