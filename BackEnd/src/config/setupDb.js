import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));

async function setupDb() {
  // Connect WITHOUT specifying a database so we can create it
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT || '3306'),
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    console.log('📦 Running schema.sql...');
    const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
    await conn.query(schema);
    console.log('✅ Schema created successfully');

    console.log('🌱 Running seed.sql...');
    const seed = readFileSync(join(__dirname, 'seed.sql'), 'utf8');
    await conn.query(seed);
    console.log('✅ Seed data inserted successfully');

    console.log('\n🎉 DCMS database is ready!');
    console.log('   Database: DCMS');
    console.log('   Default password for all accounts: Password123!');
  } catch (err) {
    console.error('❌ Setup failed:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
}

setupDb();
