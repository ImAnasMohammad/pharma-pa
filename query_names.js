
const mysql = require('mysql2/promise');

async function checkData() {
  const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'admin',
    database: 'pharma',
    port: 3306,
  });

  try {
    const [categories] = await pool.query('SELECT name FROM categories');
    console.log('Categories:', categories.map(c => c.name));
    const [medicines] = await pool.query('SELECT name FROM medicines LIMIT 5');
    console.log('Medicines:', medicines.map(m => m.name));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkData();
