import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  schema: './schema.js',
  out: './data/migrations',
  dbCredentials: {
    url: 'file:auth.sqlite',
  },
});
