const fs = require('fs');
const path = require('path');

const ROOT = 'C:\\Users\\KRUTHIKA M\\OneDrive\\文档';

function scan(dir) {
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      if (!item.name.includes('OpenBCI') && !item.name.includes('major project')) {
        scan(full);
      }
    } else if (/\.(jpg|jpeg|png|webp)$/i.test(item.name)) {
      console.log(`${item.name} | ${full}`);
    }
  }
}

scan(ROOT);
