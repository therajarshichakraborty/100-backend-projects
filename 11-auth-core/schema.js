import { serial, sqliteTable, text, timestamp } from 'drizzle-orm/sqlite-core';

class AuthSchema {
  usersTable = sqliteTable('users', {
    id: serial('id', { mode: 'number' }).primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    username: text('username').notNull().unique(),
    password: text('password').notNull(),
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
  });

  sessionsTable = sqliteTable('sessions', {
    id: serial('id', { mode: 'number' }).primaryKey(),
    userId: serial('user_id', { mode: 'number' })
      .notNull()
      .references(() => this.usersTable.id, { onDelete: 'cascade' }),
    refreshToken: text('refresh_token').notNull(),
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
    expiresAt: timestamp('expires_at', { mode: 'date' }).notNull(),
  });
}

const authSchema = new AuthSchema();
export { authSchema, usersTable, sessionsTable };
