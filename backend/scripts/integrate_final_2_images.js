const fs = require('fs');
const path = require('path');

const src1 = 'C:/Users/KRUTHIKA M/.gemini/antigravity/brain/ee916f05-d67e-4703-b4da-266041b40acc/.user_uploaded/media_1795272213411_05ce4f8d.jpg';
const src2 = 'C:/Users/KRUTHIKA M/.gemini/antigravity/brain/ee916f05-d67e-4703-b4da-266041b40acc/.user_uploaded/media_1795272228395_612dbb32.jpg';

const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'snacks');

const dest1 = path.join(destDir, 'Masala Makhana Roasted Lotus Seeds.jpg');
const dest2 = path.join(destDir, 'Boiled Peanut Chaat with Raw Mango.jpg');

function checkImageHeader(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    if (bytesRead < 4) return false;
    return buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
  } catch (e) {
    return false;
  }
}

console.log('Copying Image 1 for Recipe ID 443...');
fs.copyFileSync(src1, dest1);
console.log(`Copied: ${dest1}`);
console.log(`Size: ${fs.statSync(dest1).size} bytes, Valid JPEG: ${checkImageHeader(dest1)}`);

console.log('\nCopying Image 2 for Recipe ID 469...');
fs.copyFileSync(src2, dest2);
console.log(`Copied: ${dest2}`);
console.log(`Size: ${fs.statSync(dest2).size} bytes, Valid JPEG: ${checkImageHeader(dest2)}`);
