import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

function getEnv(key: string, defaultValue: string): string {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split('\n');
    for (const line of lines) {
      if (line.startsWith(`${key}=`)) {
        return line.split('=')[1].replace(/"/g, '').trim();
      }
    }
  }
  return process.env[key] || defaultValue;
}

const config = {
  host: getEnv('MYSQL_HOST', 'localhost'),
  user: getEnv('MYSQL_USER', 'root'),
  password: getEnv('MYSQL_PASSWORD', 'admin'),
  database: getEnv('MYSQL_DATABASE', 'pharma'),
  port: parseInt(getEnv('MYSQL_PORT', '3306')),
};

async function migrate() {
  const connection = await mysql.createConnection(config);
  try {
    const sqlPath = path.join(process.cwd(), 'scripts', 'add-address-id-to-orders.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Running migration with config:', { ...config, password: '***' });
    
    const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
    for (const statement of statements) {
      console.log('Executing:', statement);
      await connection.query(statement);
    }
    console.log('Migration successful: addresses table created.');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await connection.end();
  }
}

migrate();
