// The one place Komi edits. Everything on the site (next pop-up, countdown, calendar links, lists) reads from here.
// Times are Ottawa local. Source: Komi's Instagram and TikTok, read 22 Nov 2026.
export const POPUPS = [
  { id: 'oyf-aug', host: 'oyf rideau', start: '2026-08-08', place: 'OYF Rideau', addr: '165 Chapel St', note: 'the very first one',
    story: 'we announced it on a pink paper flyer taped to a pole, with tear-off tabs for 10% off.' },
  { id: 'kind', host: 'kind market', start: '2026-09-26', place: 'Springhurst Park', addr: '170 Lees Ave' },
  { id: 'oyf-sep', host: 'oyf rideau', start: '2026-09-27', place: 'OYF Rideau', addr: '165 Chapel St', note: "oyf's 20th anniversary" },
  { id: 'oyf-oct', host: 'oyf rideau', start: '2026-10-24', place: 'OYF Rideau', addr: '165 Chapel St', note: 'sold out of half the flavours' },
  { id: 'nrml', host: 'nrml fall market', start: '2026-11-14', place: 'NRML', addr: '184 Rideau St' },
  { id: 'axia', host: 'axia station', start: '2026-11-20', place: 'Axia Station', addr: '147 Rideau St' },
  { id: 'y2k', host: 'y2k market', start: '2026-11-21', place: 'Y2K Market', addr: '70B Beech St' },
  { id: 'vsa', host: 'komi x vsa', what: 'study sesh', start: '2026-11-27T17:30:00-05:00', end: '2026-11-27T20:00:00-05:00',
    place: 'DMS 1140', addr: '55 Laurier Ave E', q: 'Desmarais Building, 55 Laurier Ave E, Ottawa' },
  { id: 'smiles', host: 'komi x saving smiles', what: 'for the ottawa mission', start: '2026-12-01T10:00:00-05:00', end: '2026-12-01T16:00:00-05:00',
    place: 'UCU basement', addr: '85 University Private', q: 'University Centre, 85 University Private, Ottawa' },
];

export const MENU = [
  { id: 'og', name: 'the OG', note: 'original iced matcha sweetened with vanilla syrup', syrup: '#ead9a8' },
  { id: 'berry', name: 'strawberry lychee', note: 'our bestseller, with strawberry lychee puree', syrup: '#d2445a', tag: 'bestseller' },
  { id: 'earl', name: 'earl grey', note: 'for our tea lovers, made with steeped earl grey leaves', syrup: '#8f86b5' },
  { id: 'banana', name: 'cinnamon banana', note: 'our fall drink, baked banana syrup with cinnamon on top', syrup: '#e3b53c', tag: 'fall' },
];

export const FACTS = [
  ['$6 to $8, tax in', 'our cheapest matcha is $6 and the most expensive is capped at $8.'],
  ['12oz, 3g of matcha', 'so it actually tastes like matcha, not milk.'],
  ['hand-whisked', 'every drink, with a chawan and a bamboo chasen. the line can be a bit longer because of it.'],
  ['oat milk only', 'for inclusivity. and because it tastes better :)'],
  ['house syrups', 'made by us with real ingredients. no monin syrups here :3'],
  ['first flush yabukita', 'our matcha comes from shizuoka, japan.'],
];

// email is blank until Komi gives one. When it is set, the host form offers "email it to us" as well as Instagram.
export const LINKS = { instagram: 'https://www.instagram.com/komi_cafe/', tiktok: 'https://www.tiktok.com/@komi.cafe', dm: 'https://ig.me/m/komi_cafe', email: null };
// A past pop-up only gets a recap page link once it has something to show (a story line, later photos).
export const hasRecap = p => !!(p.story || p.photos);

// Questions hosts ask. An answer of null shows as a blank for Komi to fill in.
export const HOST_FAQ = [
  ['what do you bring?', 'the matcha, the bowls and whisks, the cups, the oat milk and our house syrups. we set up and whisk every drink by hand.'],
  ['how long do you stay?', 'a few hours. our pop-ups so far have run anywhere from two and a half to six hours.'],
  ['what kind of spaces have you done?', 'shops, markets and campus clubs so far: oyf rideau, nrml, axia station, y2k market, kind market and clubs at uottawa. if people walk through it, we are interested.'],
  ['who handles payment?', 'we do. people order and pay at our table by card or tap.'],
  ['will you tell people about it?', 'yes. every pop-up goes on our instagram and tiktok, and your space goes on this site with directions.'],
  ['does it cost anything to host?', null],
  ['what do you need from the space?', null],
  ['how far ahead should we ask?', null],
];

// Little things the cat says when you tap it. All from Komi's own posts.
export const TIDBITS = [
  'hi!! we are komi, an ottawa matcha pop-up. come find us :3',
  'bring a reusable cup and get 10% off!!',
  'every cup is whisked by hand. the line is worth it, promise',
  'oat milk only. it just tastes better :)',
  '$6 to $8, tax in. always',
  'our syrups are made by us. no monin here :3',
];
