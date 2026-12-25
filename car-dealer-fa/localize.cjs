const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const phrases = require('./translations.json');
const normalize = s => s.replace(/\s+/g, ' ').trim();
function walk(d) {
  return fs.readdirSync(d, {withFileTypes: true}).flatMap(e =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
}
for (const file of walk(path.join(__dirname, 'src')).filter(f => /\.tsx?$/.test(f))) {
  const source = fs.readFileSync(file, 'utf8');
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const edits = [];
  function visit(n) {
    if (ts.isJsxText(n)) {
      const key = normalize(n.text);
      if (phrases[key]) {
        const leading = n.text.match(/^\s*/)[0], trailing = n.text.match(/\s*$/)[0];
        edits.push([n.pos, n.end, leading + phrases[key] + trailing]);
      }
    } else if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const p = n.parent;
      const attribute = ts.isJsxAttribute(p) && /^(placeholder|label|title|alt|description)$/.test(p.name.getText(tree));
      const expression = ts.isJsxExpression(p);
      const menuKey = ts.isPropertyAssignment(p) && ts.isCallExpression(p.parent.parent) && p.parent.parent.expression.getText(tree) === 'useMenu';
      const property = ts.isPropertyAssignment(p) && !menuKey && /^(label|title|message|placeholder|required)$/.test(p.name.getText(tree));
      const toastArgument = ts.isCallExpression(p) && /^toast\.(error|success|info)$/.test(p.expression.getText(tree));
      if ((attribute || expression || property || toastArgument) && phrases[normalize(n.text)]) {
        edits.push([n.getStart(tree), n.end, JSON.stringify(phrases[normalize(n.text)])]);
      }
    }
    ts.forEachChild(n, visit);
  }
  visit(tree);
  let result = source;
  for (const [start, end, replacement] of edits.sort((a,b) => b[0]-a[0]))
    result = result.slice(0,start) + replacement + result.slice(end);
  if (result !== source) fs.writeFileSync(file, result);
}
const dbFile = path.join(__dirname, 'mock-backend/db.json');
const db = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
function translate(value) {
  if (Array.isArray(value)) return value.map(translate);
  if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      if (key === 'title' && (value.menu_items || ['classicCars','sportCars'].includes(v))) continue;
      if (typeof v === 'string' && key === 'text' && v.startsWith('Lorem ipsum')) value[key] = 'با خدمات حرفه‌ای ما خودروی مناسب را آسان‌تر انتخاب کنید.';
      else if (typeof v === 'string' && ['title','description','excerpt','text','country','city','address','transmition'].includes(key) && phrases[normalize(v)])
        value[key] = phrases[normalize(v)];
      else value[key] = translate(v);
    }
  }
  return value;
}
const carDescriptions = require('./car-descriptions.json');
for (const car of db.cars) {
  const entry = carDescriptions[car.id];
  if (entry) [car.attributes.excerpt, car.attributes.description] = entry;
}
fs.writeFileSync(dbFile, JSON.stringify(translate(db), null, 2) + '\n');
