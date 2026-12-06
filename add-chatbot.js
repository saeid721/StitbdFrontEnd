// Run once from your project root:  node add-chatbot.js
const fs = require('fs');
const CSS = '<link rel="stylesheet" href="css/chatbot.css">';
const JS = '<script src="js/chatbot.js" defer></script>';
fs.readdirSync('.').filter((f) => f.endsWith('.html')).forEach((f) => {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('chatbot.js')) return console.log('skip   ', f);
  const eol = s.includes('\r\n') ? '\r\n' : '\n';
  const cssRe = /([ \t]*)<link rel="stylesheet" href="css\/animations\.css">/;
  const jsRe = /([ \t]*)<script src="js\/app\.js"><\/script>/;
  if (!cssRe.test(s) || !jsRe.test(s)) return console.log('MANUAL ', f);
  s = s.replace(cssRe, (m, i) => m + eol + i + CSS).replace(jsRe, (m, i) => m + eol + i + JS);
  fs.writeFileSync(f, s);
  console.log('patched ', f);
});
