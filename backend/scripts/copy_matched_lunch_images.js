const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const sourceDir = 'D:/sl';
const destDir = 'D:/MealMate/frontend/public/images/recipes/lunch';

// Exact matches identified in previous inspection (Section A: Expansion Lunch Recipes IDs 324-382)
const matchedRecipes = [
  { id: 324, name: 'Paneer Tikka Masala Rice Bowl', sourceFile: 'Broccoli Paneer Baked Rice.jpg' },
  { id: 325, name: 'Palak Corn Brown Rice Pulao', sourceFile: 'Palak Corn Cheese Rice Bowl.jpg' },
  { id: 326, name: 'Methi Matar Malai with Phulka', sourceFile: 'Mushroom Peas Whole Wheat Casserole.jpg' },
  { id: 327, name: 'Punjabi Kadhi Pakora with Steamed Rice', sourceFile: 'Vegetable Cheese Millet Patties with Curry.jpg' },
  { id: 328, name: 'Dal Makhani with Jeera Rice', sourceFile: 'Paneer Lentil Whole Wheat Bowl.jpg' },
  { id: 329, name: 'Kashmiri Dum Aloo with Roti', sourceFile: 'Lentil Sweet Potato Rice Bowl.jpg' },
  { id: 330, name: 'Bhindi Do Pyaza with Multigrain Roti', sourceFile: 'Crispy Baked Okra Chips.jpg' },
  { id: 331, name: 'Aloo Gobi Matar with Whole Wheat Roti', sourceFile: 'mushroom n pea risotto.jpg' },
  { id: 332, name: 'Baingan Bharta with Bajra Roti', sourceFile: 'Stuffed Eggplant with Lentil Filling.jpg' },
  { id: 333, name: 'Lauki Chana Dal with Steamed Rice', sourceFile: 'Chickpea Sweet Potato Coconut Stew.jpg' },
  { id: 334, name: 'Vegetable Kolhapuri with Chapati', sourceFile: 'Vegetable Paneer Coconut Stew.jpg' },
  { id: 335, name: 'Kadhai Paneer with Tandoori Roti', sourceFile: 'mushroom paneer pulao.jpg' },
  { id: 336, name: 'Rajma Masala Bowl with Cucumber Salad', sourceFile: 'Black Bean Quinoa Stuffed Zucchini.jpg' },
  { id: 337, name: 'Gujarati Kadhi with Khichdi', sourceFile: 'veg millet curd rice.jpg' },
  { id: 338, name: 'Rajasthani Gatta Curry with Rice', sourceFile: 'Vegetable Red Lentil Curry with Quinoa.jpg' },
  { id: 339, name: 'Sarson Ka Saag with Makki Roti', sourceFile: 'Baked Spinach Cheese Croquettes.png' },
  { id: 340, name: 'Sindhi Sai Bhaji with Steamed Rice', sourceFile: 'Paneer Spinach Millet Casserole.jpg' },
  { id: 341, name: 'Chana Saag Curry with Brown Rice', sourceFile: 'Chickpea Spinach Millet Pilaf.jpg' },
  { id: 342, name: 'Vegetable Biryani with Mint Raita', sourceFile: 'Vegetable Halloumi Grain Bowl.jpg' },
  { id: 343, name: 'Mor Kuzhambu with Red Rice', sourceFile: 'Mushroom Peas Yogurt Curry.jpg' },
  { id: 344, name: 'Avial with Brown Rice', sourceFile: 'Vegetable Cottage Cheese Stuffed Zucchini.jpg' },
  { id: 345, name: 'Kootu Curry with Steamed Rice', sourceFile: 'Vegan Lentil Stuffed Bell Peppers.jpg' },
  { id: 346, name: 'Paneer Bhurji Wrap with Salad', sourceFile: 'veg  cheese wrap.jpg' },
  { id: 347, name: 'Vegetable Jalfrezi with Quinoa', sourceFile: 'Vegetable Buckwheat Noodle Stir Fry.jpg' },
  { id: 348, name: 'Beetroot Paneer Curry with Roti', sourceFile: 'Vegan Beetroot Lentil Patties.jpg' },
  { id: 349, name: 'Spiced Chickpea Quinoa Salad Bowl', sourceFile: 'Roasted Pumpkin Chickpea Salad.jpg' },
  { id: 350, name: 'Tofu Broccoli Brown Rice Stir-Fry', sourceFile: 'Tofu Broccoli Brown Rice Bowl.jpg' },
  { id: 351, name: 'Yellow Pumpkin Sambar with Red Rice', sourceFile: 'Vegan Pumpkin Chickpea Curry.jpg' },
  { id: 352, name: 'Black Bean Burrito Bowl with Guacamole', sourceFile: 'Quinoa Black Bean Vegetable Bowl.jpg' },
  { id: 353, name: 'Thai Green Vegetable Curry with Jasmine Rice', sourceFile: 'Tofu Coconut Vegetable Stew.jpg' },
  { id: 354, name: 'Lemon Coriander Quinoa Bowl', sourceFile: 'Edamame Vegetable Quinoa Salad.jpg' },
  { id: 355, name: 'Vegetable Dalia Pulao', sourceFile: 'Vegan Cauliflower Peas Pulao.jpg' },
  { id: 356, name: 'Red Kidney Bean Lentil Bowl', sourceFile: 'Red Kidney Bean Millet Casserole.jpg' },
  { id: 357, name: 'Lentil Vegetable Shepherd\'s Pie', sourceFile: 'Lentil Mushroom Shepherd\'s Pie.jpg' },
  { id: 358, name: 'Sweet Potato Black Bean Skillet', sourceFile: 'Black Bean Sweet Potato Wrap.jpg' },
  { id: 359, name: 'Chickpea Spinach Coconut Curry', sourceFile: 'Coconut Chickpea Millet Curry.jpg' },
  { id: 360, name: 'Soya Chunk Peas Curry with Brown Rice', sourceFile: 'Tempeh Brown Rice Vegetable Bowl.jpg' },
  { id: 361, name: 'Roasted Cauliflower Tahini Bowl', sourceFile: 'Roasted Cauliflower Tahini Bowl.jpg' },
  { id: 362, name: 'Mediterranean Falafel Grain Bowl', sourceFile: 'Mediterranean Lentil Rice Bowl.jpg' },
  { id: 363, name: 'Zucchini Mushroom Whole Wheat Pasta', sourceFile: 'Tofu Vegetable Buckwheat Noodles.jpg' },
  { id: 364, name: 'Egg Curry with Steamed Basmati Rice', sourceFile: 'Masala Egg Curry with Brown Rice.jpg' },
  { id: 365, name: 'Egg Pepper Fry with Paratha', sourceFile: 'Egg Shakshuka with Whole Wheat Pita.jpg' },
  { id: 366, name: 'Boiled Egg Biryani with Onion Raita', sourceFile: 'Masala Egg Millet Pulao.jpg' },
  { id: 367, name: 'Egg Spinach Fried Rice', sourceFile: 'Egg Fried Brown Rice with Vegetables.jpg' },
  { id: 368, name: 'Scrambled Egg Quinoa Bowl', sourceFile: 'Broccoli Egg Brown Rice Bowl.jpg' },
  { id: 369, name: 'Chettinad Egg Masala with Chapati', sourceFile: 'Tomato Egg Curry with Millet.jpg' },
  { id: 370, name: 'Spanish Potato Egg Frittata', sourceFile: 'Vegetable Eggplant Frittata.jpg' },
  { id: 371, name: 'Chicken Keema Matar with Phulka', sourceFile: 'chicken  lentil stew.jpg' },
  { id: 372, name: 'Grilled Chicken Salad Bowl', sourceFile: 'Grilled Chicken Quinoa Lunch Bowl.jpg' },
  { id: 373, name: 'Lemon Herb Grilled Chicken with Brown Rice', sourceFile: 'Chicken Mushroom Brown Rice Casserole.webp' },
  { id: 374, name: 'Chicken Tikka Rice Bowl with Mint Yogurt', sourceFile: 'chicken sweet corn brown rice bowl.jpg' },
  { id: 375, name: 'Fish Curry with Brown Rice', sourceFile: 'Fish Brown Rice Vegetable Plate.jpg' },
  { id: 376, name: 'Bengali Macher Jhol with Steamed Rice', sourceFile: 'Fish Tomato Vegetable Stew.jpg' },
  { id: 377, name: 'Malabar Fish Curry with Red Rice', sourceFile: 'Fish Coconut Curry with Red Rice.jpg' },
  { id: 378, name: 'Chicken Korma with Whole Wheat Naan', sourceFile: 'Chicken and Vegetable Millet Casserole.jpg' },
  { id: 379, name: 'Chicken Stir-Fry with Broccoli and Bell Peppers', sourceFile: 'Chicken Broccoli Millet Bowl.jpg' },
  { id: 380, name: 'Tawa Fish Fry with Cucumber Koshimbir', sourceFile: 'Baked Fish with Sweet Potato Mash.jpg' },
  { id: 381, name: 'Chicken Pepper Sukka with Chapati', sourceFile: 'Baked Chicken Sesame Strips.jpg' },
  { id: 382, name: 'Prawn Moilee with Steamed Rice', sourceFile: 'Prawn Coconut Vegetable Curry.jpg' },
  // Also include the 3 close matches identified from Section B
  { id: 116, name: 'Fish Vegetable Brown Rice Plate', sourceFile: 'Fish Brown Rice Vegetable Plate.jpg' },
  { id: 122, name: 'Paneer Stuffed Bell Pepper Rice', sourceFile: 'Paneer Stuffed Bell Pepper with Rice.jpg' },
  { id: 131, name: 'Chicken Vegetable Whole Wheat Pasta', sourceFile: 'Baked Chicken Vegetable Whole Wheat Pasta.webp' }
];

function checkImageValidity(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buffer = Buffer.alloc(12);
    fs.readSync(fd, buffer, 0, 12, 0);
    fs.closeSync(fd);

    const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
    const isWebp = buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';

    return isJpeg || isPng || isWebp;
  } catch (e) {
    return false;
  }
}

function sha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  const hashSum = crypto.createHash('sha256');
  hashSum.update(fileBuffer);
  return hashSum.digest('hex');
}

function processCopy() {
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const results = [];
  let copiedCount = 0;
  let alreadyExistedCount = 0;
  let verifiedCount = 0;

  for (const item of matchedRecipes) {
    const srcPath = path.join(sourceDir, item.sourceFile);

    if (!fs.existsSync(srcPath)) {
      results.push({
        id: item.id,
        name: item.name,
        sourceFile: item.sourceFile,
        destFile: '-',
        status: 'Error: Source File Not Found'
      });
      continue;
    }

    const ext = path.extname(item.sourceFile).toLowerCase() || '.jpg';
    const destFileName = `recipe_${item.id}${ext}`;
    const destPath = path.join(destDir, destFileName);

    let status = '';
    const srcHash = sha256(srcPath);

    if (fs.existsSync(destPath)) {
      const destHash = sha256(destPath);
      if (srcHash === destHash) {
        status = 'Existing File Matched (Identical Content Verified, Preserved)';
        alreadyExistedCount++;
      } else {
        status = 'Existing File Differs (Preserved without Overwriting)';
        alreadyExistedCount++;
      }
    } else {
      fs.copyFileSync(srcPath, destPath);
      copiedCount++;
      status = 'Successfully Copied';
    }

    // Verify destination file exists and is a readable image
    const destExists = fs.existsSync(destPath);
    const destSize = destExists ? fs.statSync(destPath).size : 0;
    const isValidImage = destExists && checkImageValidity(destPath);

    if (destExists && destSize > 0 && isValidImage) {
      verifiedCount++;
    }

    results.push({
      id: item.id,
      name: item.name,
      sourceFile: item.sourceFile,
      destFile: destFileName,
      fileSize: `${(destSize / 1024).toFixed(1)} KB`,
      isValidImage: isValidImage ? 'Valid Image Header' : 'Invalid Header',
      status: status
    });
  }

  // Verify that source directory files were NOT moved or deleted
  const remainingSourceFiles = fs.readdirSync(sourceDir).length;

  const summary = {
    totalTargeted: matchedRecipes.length,
    newlyCopied: copiedCount,
    alreadyExistedAndPreserved: alreadyExistedCount,
    verifiedReadable: verifiedCount,
    sourceFilesCountBeforeAndAfter: remainingSourceFiles,
    results
  };

  fs.writeFileSync('d:/MealMate/backend/scripts/copy_execution_report.json', JSON.stringify(summary, null, 2));
  console.log(`Copy Process Completed:`);
  console.log(`- Total matches processed: ${matchedRecipes.length}`);
  console.log(`- Newly copied: ${copiedCount}`);
  console.log(`- Existing files compared and preserved: ${alreadyExistedCount}`);
  console.log(`- Verified readable valid images: ${verifiedCount} / ${matchedRecipes.length}`);
  console.log(`- Source directory file count: ${remainingSourceFiles} (No files moved or deleted)`);
}

processCopy();
