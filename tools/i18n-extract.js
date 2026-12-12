/* Lists every English string passed to A.L(en, fr) in js/*.js (first argument, string literal). Usage: node tools/i18n-extract.js > keys.json */
var fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js'), seen = new Set(), out = [];
function lit(s, i) { // parse a JS string literal starting at i; returns [value, end] or null
  var q = s[i]; if (q !== "'" && q !== '"') return null; var v = '', j = i + 1;
  while (j < s.length && s[j] !== q) { if (s[j] === '\\') { var c = s[j + 1]; v += c === 'n' ? '\n' : c === 't' ? '\t' : c; j += 2; } else v += s[j++]; }
  return [v, j + 1];
}
fs.readdirSync(dir).filter(function (f) { return /\.js$/.test(f) && f !== 'i18n.js' && !/^example/.test(f); }).sort().forEach(function (f) {
  var s = fs.readFileSync(path.join(dir, f), 'utf8'), re = /(^|[^A-Za-z0-9_$])L\(\s*/g, m;
  while ((m = re.exec(s))) { var r = lit(s, re.lastIndex); if (!r) continue; var rest = s.slice(r[1]).match(/^\s*,/); if (!rest) continue; if (!seen.has(r[0]) && /[A-Za-z]/.test(r[0])) { seen.add(r[0]); out.push(r[0]); } }
});
module.exports = out;
if (require.main === module) console.log(JSON.stringify(out, null, 0));
