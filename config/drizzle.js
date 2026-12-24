import dotenv from 'dotenv';
dotenv.config();

import { drizzle } from 'drizzle-orm/postgres';

const db = drizzle({
  connection: {
    url: process.env.DATABASE_URL,
    ssl: 'require',
  },
});
