import { authService } from './service.mjs';
class AuthController {
  async registerUser(name, userName, email, password) {
    try {
      return await authService.registerUser(name, userName, email, password);
    } catch (error) {
      console.error(error);
      throw new Error('Failed to register user from controller');
    }
  }

  async loginUser(userName, email, password) {
    try {
      return await authService.loginUser(userName, email, password);
    } catch (error) {
      console.error(error);
      throw new Error('Failed to login user from controller');
    }
  }

  forgetPassword(email) {
    try {
      return authService.forgetPassword(email);
    } catch (error) {
      console.error(error);
      throw new Error('Failed to forget password from controller');
    }
  }
}

const authController = new AuthController();
export { authController };
