const rep = require('./missing_images_inspection_report.json');
const missing = rep.results.missing;

console.log('| Recipe ID | Recipe Name | Category | Source Image | Match Status |');
console.log('|:---:|---|:---:|:---:|:---:|');
missing.forEach(m => {
  console.log('| ' + m.id + ' | ' + m.name + ' | ' + m.category + ' | None | No matching source image |');
});
