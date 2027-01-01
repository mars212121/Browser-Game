const fs = require('node:fs');
const read = (f) => fs.readFileSync(__dirname + '/' + f);
const html = read('shell.html')
  .toString()
  .replace('FONTDATA', read('LilitaOne.ttf').toString('base64'))
  .replace('ARTDATA', read('dock.webp').toString('base64'))
  .replace('/* CODE */', () =>
    ['game.js', 'art.js', 'main.js'].map((f) => read(f).toString()).join('\n'),
  )
  .replace('</head>', () => '<!-- Lilita One\n' + read('OFL.txt').toString() + '-->\n</head>');
fs.writeFileSync(__dirname + '/index.html', html);
