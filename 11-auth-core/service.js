import { authRepository } from './repository';
import { core } from './utils';
class AuthService {
  async registerUser(name, userName, email, password) {
    try {
      const [existingEmail, existingUserName] = await Promise.all([
        authRepository.findByEmail(email.trim().toLowerCase()),
        authRepository.findByUserName(userName.trim().toLowerCase()),
      ]);

      if (existingEmail || existingUserName) throw new Error('User already exists');

      const hashedPassword = await core.hashPassword(password);
      const newUser = await authRepository.createUser(
        name,
        normalizedUserName,
        normalizedEmail,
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

  async loginUser(userName, email, password) {
    try {
      const [existingEmail, existingUserName] = await Promise.all([
        authRepository.findByEmail(email.trim().toLowerCase()),
        authRepository.findByUserName(userName.trim().toLowerCase()),
      ]);

      if (!existingEmail || !existingUserName)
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

  async forgetPassword(email) {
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
