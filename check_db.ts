
import pool from './src/lib/db';

async function checkData() {
  try {
    const [categories] = await pool.query('SELECT * FROM categories');
    console.log('Categories:', categories);
    const [sliders] = await pool.query('SELECT * FROM sliders');
    console.log('Sliders:', sliders);
    const [medicines] = await pool.query('SELECT * FROM medicines LIMIT 5');
    console.log('Medicines:', medicines);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkData();
