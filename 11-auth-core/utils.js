import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const salt = Number(process.env.SALT) || 12;
const jwtSecret = String(process.env.JWT_SECRET);

class Core {
  async hashPassword(password) {
    try {
      return await bcrypt.hash(password, salt);
    } catch (error) {
      console.error(error);
      throw new Error('Failed to hash password');
    }
  }

  async verifyPassword(password, hash) {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      console.error(error);
      throw new Error('Failed to verify password');
    }
  }

  generateToken(payload, secret = jwtSecret) {
    try {
      if (!secret) throw new Error('JWT secret is not defined');
      return jwt.sign(payload, secret, { expiresIn: '1h' });
    } catch (error) {
      console.error(error);
      throw new Error('Failed to generate token');
    }
  }

  verifyToken(token, secret = jwtSecret) {
    try {
      if (!secret) throw new Error('JWT secret is not defined');
      return jwt.verify(token, secret);
    } catch (error) {
      console.error(error);
      throw new Error('Failed to verify token');
    }
  }
}

const core = new Core();
export { core };
