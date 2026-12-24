import { eq } from 'drizzle-orm';
import logger from './config/logger.config.js';
import db from './database.config.js';
import { authSchema } from './schema.js';
class AuthRepository {
  static async findByName(name) {
    try {
      const [user] = await db
        .database()
        .select()
        .from(authSchema.usersTable)
        .where(eq(authSchema.usersTable.name, name));
      return user ?? null;
    } catch (error) {
      logger.error('Error occurred while searching user by name', error);
      throw new Error('Failed to find user by name');
    }
  }
  static async findByEmail(email) {
    try {
      const [user] = await db
        .database()
        .select()
        .from(authSchema.usersTable)
        .where(eq(authSchema.usersTable.email, email))
        .limit(1);
      return user ?? null;
    } catch (error) {
      logger.error('Error occurred while searching user by email', error);
      throw new Error('Failed to find user by email');
    }
  }

  static async findByUsername(username) {
    try {
      const [user] = await db
        .database()
        .select()
        .from(authSchema.usersTable)
        .where(eq(authSchema.usersTable.username, username))
        .limit(1);
      return user ?? null;
    } catch (error) {
      logger.error('Error occurred while searching user by username', error);
      throw new Error('Failed to find user by username');
    }
  }

  static async createUser(data) {
    try {
      const [createdUser] = await db
        .database()
        .insert(authSchema.usersTable)
        .values(data)
        .returning();
      return createdUser;
    } catch (error) {
      logger.error('failed to create user', error);
      throw new Error('Failed to create user');
    }
  }
}

const authRepository = new AuthRepository();
export { authRepository };
