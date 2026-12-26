import { serial, sqliteTable, text, timestamp } from 'drizzle-orm/sqlite-core';

class AuthSchema {
  
  static usersSchema() {
    const usersTable = sqliteTable('users', {
      id: serial('id', { mode: 'number' }).primaryKey(),
      name: text('name').notNull(),
      email: text('email').notNull().unique(),
      username: text('username').notNull().unique(),
      password: text('password').notNull(),
      createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
      updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
    });

    return usersTable;
  }

  static sessionsSchema(usersTable) {
    const sessionsTable = sqliteTable('sessions', {
      id: serial('id', { mode: 'number' }).primaryKey(),
      userId: serial('user_id', { mode: 'number' })
        .notNull()
        .references(() => usersTable.id, { onDelete: 'cascade' }),
      refreshToken: text('refresh_token').notNull(),
      createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
      expiresAt: timestamp('expires_at', { mode: 'date' }).notNull(),
    });

    return sessionsTable;
  }
}

const authSchema = new AuthSchema();
export { authSchema, usersSchema, sessionsSchema };
