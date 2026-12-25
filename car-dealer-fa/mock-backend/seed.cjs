const fs = require('node:fs');
const path = require('node:path');
fs.copyFileSync(path.join(__dirname, 'seed-data.json'), path.join(__dirname, 'db.json'));
console.log('Persian sample data restored.');
