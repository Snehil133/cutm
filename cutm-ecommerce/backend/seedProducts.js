import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'cutm_ecommerce',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'yourpassword',
});

const products = [
  { slug: 'centurion-fab-unit', name: 'Premium Steel Almirah', description: 'A sleek and durable steel almirah perfect for modern bedrooms and secure storage.', price: 15600, stock: 12, image_url: '/images/steel_almirah.png' },
  { slug: 'centurion-fab-unit', name: 'Wrought Iron Main Gate', description: 'Beautifully crafted wrought iron main gate with intricate designs, providing security and elegance.', price: 45000, stock: 3, image_url: '/images/wrought_iron_gate.png' },
  { slug: 'centurion-woodworks', name: 'Executive Teak Office Chair', description: 'An executive teak wood office chair with premium leather upholstery for long hours of comfortable working.', price: 8500, stock: 15, image_url: '/images/teak_chair.png' },
  { slug: 'centurion-woodworks', name: 'Ergonomic Study Table', description: 'A spacious and ergonomic wooden study table with neat compartments.', price: 6200, stock: 20, image_url: '/images/study_table.png' },
  { slug: 'gram-tarang-garments', name: 'University Gala Uniform Set', description: 'Premium stitched university uniform set with perfectly fitted shirt and trousers.', price: 1200, stock: 150, image_url: '/images/uniform_set.png' },
  { slug: 'susmita-enterprises', name: 'Upcycled Denim Tote Bag', description: 'A stylish, eco-friendly tote bag made from premium upcycled denim fabric.', price: 850, stock: 45, image_url: '/images/denim_tote.png' },
  { slug: 'centurion-crafts', name: 'Handcrafted Ceramic Mug Set', description: 'A set of four beautiful handcrafted ceramic mugs perfect for your morning coffee.', price: 1100, stock: 25, image_url: '/images/ceramic_mug.png' },
  { slug: 'centurion-crafts', name: 'Artisan Terracotta Vase', description: 'An artisan terracotta vase with beautiful symmetric patterns to enhance your interior decor.', price: 1800, stock: 8, image_url: '/images/terracotta_vase.png' }
];

async function seed() {
  for (const p of products) {
    const res = await pool.query('SELECT id FROM units WHERE slug = $1', [p.slug]);
    if (res.rows.length > 0) {
      const unitId = res.rows[0].id;
      // Check if product already exists to avoid duplicates
      const exists = await pool.query('SELECT id FROM products WHERE name = $1', [p.name]);
      if (exists.rows.length === 0) {
        await pool.query(
          `INSERT INTO products (unit_id, name, description, price, stock, image_url)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [unitId, p.name, p.description, p.price, p.stock, p.image_url]
        );
        console.log(`Inserted: ${p.name}`);
      } else {
        console.log(`Skipped existing: ${p.name}`);
      }
    } else {
      console.error(`Unit not found for slug: ${p.slug}`);
    }
  }
  console.log('Done padding products. Exiting.');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
