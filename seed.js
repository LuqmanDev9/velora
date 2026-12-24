import "dotenv/config";
import pg from "pg";
import { products } from "./data/products.js";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function seed() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const product of products) {
      const slug = product.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      await client.query(
        `
        INSERT INTO "Product" (
          "name",
          "slug",
          "brand",
          "description",
          "price",
          "category",
          "image",
          "stock",
          "family",
          "notes",
          "size",
          "concentration",
          "mood",
          "occasions",
          "createdAt",
          "updatedAt"
        )
        VALUES (
          $1, $2, $3, $4,
          $5, $6, $7, $8,
          $9, $10, $11, $12,
          $13, $14, NOW(), NOW()
        )
        ON CONFLICT ("slug")
        DO UPDATE SET
          "name" = EXCLUDED."name",
          "description" = EXCLUDED."description",
          "price" = EXCLUDED."price",
          "category" = EXCLUDED."category",
          "image" = EXCLUDED."image",
          "family" = EXCLUDED."family",
          "notes" = EXCLUDED."notes",
          "size" = EXCLUDED."size",
          "concentration" = EXCLUDED."concentration",
          "mood" = EXCLUDED."mood",
          "occasions" = EXCLUDED."occasions",
          "updatedAt" = NOW()
        `,
        [
          product.name,
          slug,
          "VELORA",
          product.description,
          product.price,
          product.category,
          product.image,
          20,
          product.family,
          product.notes,
          product.size,
          product.concentration,
          product.mood,
          product.occasions,
        ]
      );

      console.log(`Imported: ${product.name}`);
    }

    await client.query("COMMIT");

    console.log("All products imported successfully.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();