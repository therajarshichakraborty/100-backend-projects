import { authService } from './service.js';
class AuthController {
  async registerUser(name, userName, email, password) {
    try {
      const result = await authService.registerUser(name, userName, email, password);
      return result;
    } catch (error) {
      console.error(error);
      throw new Error('Failed to register user from controller');
    }
  }

  async loginUser(userName, email, password) {
    try {
      const result = await authService.loginUser(userName, email, password);

      return result;
    } catch (error) {
      console.error(error);
      throw new Error('Failed to login user from controller');
    }
  }

  async forgetPassword(email) {
    try {
      const result = await authService.forgetPassword(email);
      return result;
    } catch (error) {
      console.error(error);
      throw new Error('Failed to forget password from controller');
    }
  }
}

const authController = new AuthController();
export { authController };
