import { authRepository } from './repository.mjs';
import { core } from './utils.mjs';

async function validateEmailAndUsername(email, userName) {
  const [existingEmail, existingUserName] = await Promise.all([
    authRepository.findByEmail(email.trim().toLowerCase()),
    authRepository.findByUserName(userName.trim().toLowerCase()),
  ]);

  return { existingEmail, existingUserName };
}

class AuthService {
  static async registerUser(name, password) {
    try {
      const { existingEmail, existingUserName } = await validateEmailAndUsername();

      if (existingEmail && existingUserName) throw new Error('User already exists');

      const hashedPassword = await core.hashPassword(password);
      const newUser = await authRepository.createUser(
        name,
        existingUserName,
        existingEmail,
        hashedPassword,
      );

      const token = core.generateToken({ id: newUser.id, email: newUser.email });
      const { password: _password, ...safeUser } = newUser;

      return {
        user: safeUser,
        token: token,
      };
    } catch (error) {
      console.error(error);
      throw new Error('Failed to register user from service');
    }
  }

  static async loginUser(password) {
    try {
      const { existingEmail, existingUserName } = await validateEmailAndUsername();

      if (!existingEmail && !existingUserName)
        throw new Error('User does not already exists  in the database');

      const comparePassword = core.comparePassword(password, existingEmail.password);
      if (!comparePassword) throw new Error('Invalid password');

      const token = core.generateToken({ id: existingEmail.id, email: existingEmail.email });
      const { password: _password, ...safeUser } = existingEmail;

      return {
        user: safeUser,
        token: token,
      };
    } catch (error) {
      console.error(error);
      throw new Error('Failed to login user from service');
    }
  }

  forgetPassword(email) {
    try {
      console.log('hello');
    } catch (error) {
      console.error(error);
      throw new Error('Failed to forget password from service');
    }
  }
}

const authService = new AuthService();
export { authService };
