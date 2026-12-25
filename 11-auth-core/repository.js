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
        .from(authSchema.usersSchema())
        .where(eq(authSchema.usersSchema().name, name));
      return user ?? null;
    } catch (error) {
      console.error('Error occurred while searching user by name', error);
      throw new Error('Failed to find user by name');
    }
  }


  static async findByEmail(email) {
    try {
      const [user] = await db
        .database()
        .select()
        .from(authSchema.usersSchema())
        .where(eq(authSchema.usersSchema().email, email))
        .limit(1);
      return user ?? null;
    } catch (error) {
      console.error('Error occurred while searching user by email', error);
      throw new Error('Failed to find user by email');
    }
  }

  static async findByUsername(username) {
    try {
      const [user] = await db
        .database()
        .select()
        .from(authSchema.usersSchema())
        .where(eq(authSchema.usersSchema().username, username))
        .limit(1);
      return user ?? null;
    } catch (error) {
      console.error('Error occurred while searching user by username', error);
      throw new Error('Failed to find user by username');
    }
  }

  static async createUser(data) {
    try {
      const [createdUser] = await db
        .database()
        .insert(authSchema.usersSchema())
        .values(data)
        .returning();
      return createdUser;
    } catch (error) {
      console.error('failed to create user', error);
      throw new Error('Failed to create user');
    }
  }
}

const authRepository = new AuthRepository();
export { authRepository };
