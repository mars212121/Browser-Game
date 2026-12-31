const fs = require('node:fs');
const source = (f) => fs.readFileSync(__dirname + '/' + f, 'utf8');
const bytes = (f) => fs.readFileSync(__dirname + '/' + f).toString('base64');
const html = source('shell.html')
  .replace('FONTDATA', bytes('LilitaOne.ttf'))
  .replace('ATLASDATA', bytes('knights.webp'))
  .replace('/* GAME */', () => ['rules.js', 'art.js', 'game.js'].map(source).join('\n'))
  .replace('</head>', () => '<!-- Lilita One\n' + source('OFL.txt') + '-->\n</head>');
fs.writeFileSync(__dirname + '/index.html', html);
