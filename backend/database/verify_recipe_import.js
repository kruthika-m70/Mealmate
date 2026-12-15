const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config();

async function verifyRecipes() {
    let db;

    try {
        db = await mysql.createConnection({
            host: process.env.DB_HOST || "localhost",
            user: process.env.DB_USER || "root",
            password: process.env.DB_PASSWORD || "",
            database: process.env.DB_NAME || "mealmate",
            port: Number(process.env.DB_PORT || 3306)
        });

        console.log("\n========== RECIPE COUNTS ==========\n");

        const [counts] = await db.query(
            "SELECT category, COUNT(*) AS total FROM recipes GROUP BY category"
        );

        console.table(counts);

        const [[total]] = await db.query(
            "SELECT COUNT(*) AS total FROM recipes"
        );

        console.log("Total recipes:", total.total);

        const [[ingredients]] = await db.query(
            "SELECT COUNT(*) AS total FROM ingredients"
        );

        console.log("Total ingredients:", ingredients.total);

        const [[links]] = await db.query(
            "SELECT COUNT(*) AS total FROM recipe_ingredients"
        );

        console.log("Recipe-ingredient links:", links.total);

        const [[missing]] = await db.query(
            "SELECT COUNT(*) AS total FROM recipes r " +
            "LEFT JOIN recipe_ingredients ri ON r.id = ri.recipe_id " +
            "WHERE ri.recipe_id IS NULL"
        );

        console.log("Recipes without ingredients:", missing.total);

        const [[duplicates]] = await db.query(
            "SELECT COUNT(*) AS total FROM (" +
            "SELECT name, category FROM recipes " +
            "GROUP BY name, category HAVING COUNT(*) > 1" +
            ") AS duplicate_recipes"
        );

        console.log("Duplicate recipe name/category groups:", duplicates.total);

        const [[unverified]] = await db.query(
            "SELECT COUNT(*) AS total FROM recipes " +
            "WHERE allergen_verification_status = 'Unverified'"
        );

        console.log("Unverified recipes:", unverified.total);

        const [[favorites]] = await db.query(
            "SELECT COUNT(*) AS total FROM user_favorites"
        );

        console.log("Existing favorite records:", favorites.total);

        console.log("\nDatabase verification completed successfully.");
        console.log("No database records were modified.");

    } catch (error) {
        console.error("VERIFICATION ERROR:", error.message);
    } finally {
        if (db) {
            await db.end();
        }
    }
}

verifyRecipes();