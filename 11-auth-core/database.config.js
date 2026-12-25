import dotenv from 'dotenv';
dotenv.config();

import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';

class DB {
  static database() {
    const sqlite = new Database('./data/auth.sqlite');
    return drizzle({ client: sqlite });
  }
}

const db = new DB();
db.database();

export { db };
