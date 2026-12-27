const { Sequelize } = require('sequelize');
const pg = require('pg');
require('dotenv').config();

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL belum diatur di file .env');
}

const dbUrl = new URL(process.env.DATABASE_URL);
dbUrl.searchParams.delete('sslmode');

const useSsl = process.env.DB_SSL !== 'false';

const sequelize = new Sequelize(dbUrl.toString(), {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  dialectOptions: useSsl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : {},
});

module.exports = sequelize;
