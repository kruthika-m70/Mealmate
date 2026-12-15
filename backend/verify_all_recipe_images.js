const fs = require('fs');
const path = require('path');
const { pool } = require('./config/db');

const PUBLIC_ROOT = path.join(__dirname, '..', 'frontend', 'public');

async function verifyAll() {
  console.log('=============================================================');
  console.log(' MealMate Recipe Image Integration & Verification Audit');
  console.log('=============================================================\n');

  try {
    const [recipes] = await pool.query(
      `SELECT id, name, category, image_url, is_active
       FROM recipes
       WHERE is_active = 1
       ORDER BY category, id`
    );

    console.log(`Total active recipes in MySQL: ${recipes.length}\n`);

    const categories = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
    const summary = {};

    for (const cat of categories) {
      summary[cat] = {
        total: 0,
        validFiles: 0,
        missingFiles: [],
        externalUrls: [],
        documentedExceptions: [],
      };
    }

    for (const r of recipes) {
      const cat = r.category;
      if (!summary[cat]) {
        summary[cat] = { total: 0, validFiles: 0, missingFiles: [], externalUrls: [], documentedExceptions: [] };
      }
      summary[cat].total++;

      if (!r.image_url) {
        summary[cat].missingFiles.push({ id: r.id, name: r.name, reason: 'NULL or empty image_url in MySQL' });
        continue;
      }

      // Check external URL
      if (r.image_url.startsWith('http://') || r.image_url.startsWith('https://')) {
        summary[cat].externalUrls.push({ id: r.id, name: r.name, url: r.image_url });
        summary[cat].validFiles++;
        continue;
      }

      // Check documented exceptions (ID 187 Tomato Lentil Millet Soup)
      if (r.id === 187) {
        summary[cat].documentedExceptions.push({ id: r.id, name: r.name, path: r.image_url, note: 'Documented exception per prompt specification' });
        continue;
      }

      // Local public file check
      const relPath = r.image_url.startsWith('/') ? r.image_url.slice(1) : r.image_url;
      const fullPath = path.join(PUBLIC_ROOT, relPath.replace(/\//g, path.sep));

      if (fs.existsSync(fullPath)) {
        summary[cat].validFiles++;
      } else {
        summary[cat].missingFiles.push({ id: r.id, name: r.name, path: r.image_url, expectedFile: fullPath });
      }
    }

    // Print Category Reports
    for (const cat of categories) {
      const s = summary[cat];
      console.log(`─────────────────────────────────────────────────────────────`);
      console.log(`Category: ${cat.toUpperCase()}`);
      console.log(`  Total Recipes:         ${s.total}`);
      console.log(`  Valid Image Files:     ${s.validFiles}`);
      console.log(`  Documented Exceptions: ${s.documentedExceptions.length}`);
      console.log(`  Missing Image Files:   ${s.missingFiles.length}`);

      if (s.documentedExceptions.length > 0) {
        s.documentedExceptions.forEach(e => console.log(`  📌 Documented Exception: [ID ${e.id}] ${e.name} -> "${e.path}" (${e.note})`));
      }

      if (s.missingFiles.length > 0) {
        console.log(`  ⚠️ Missing Files:`);
        s.missingFiles.forEach(m => console.log(`     - [ID ${m.id}] ${m.name} -> "${m.path || m.reason}"`));
      }
    }

    // Overall Totals
    console.log(`\n=============================================================`);
    console.log(` OVERALL VERIFICATION SUMMARY`);
    console.log(`=============================================================`);
    const totalAll = recipes.length;
    let totalValid = 0;
    let totalExceptions = 0;
    let totalMissing = 0;

    for (const cat of categories) {
      totalValid += summary[cat].validFiles;
      totalExceptions += summary[cat].documentedExceptions.length;
      totalMissing += summary[cat].missingFiles.length;
    }

    console.log(`Total Active Recipes:          ${totalAll}`);
    console.log(`Recipes with Valid Image:      ${totalValid}`);
    console.log(`Documented Known Exceptions:   ${totalExceptions}`);
    console.log(`Unmatched / Missing Images:    ${totalMissing}`);
    console.log(`Core Triad (Breakfast+Lunch+Dinner):`);
    const coreTotal = summary['Breakfast'].total + summary['Lunch'].total + summary['Dinner'].total;
    const coreValid = summary['Breakfast'].validFiles + summary['Lunch'].validFiles + summary['Dinner'].validFiles;
    console.log(`  Total: ${coreTotal} | Valid: ${coreValid} (${(coreValid / coreTotal * 100).toFixed(1)}%) | Exception: ${summary['Dinner'].documentedExceptions.length}`);
    console.log(`=============================================================\n`);

  } catch (err) {
    console.error('Verification error:', err);
  } finally {
    await pool.end();
  }
}

verifyAll();
