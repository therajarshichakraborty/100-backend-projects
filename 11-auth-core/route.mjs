import { Router } from 'express';
import { authController } from './controller.mjs';
import { middleware } from './middleware.js';

class AuthRouter {
  router = new Router();

  constructor() {
    this.setupRoutes();
  }

  setupRoutes() {
    this.router.post('/register', authController.registerUser);
    this.router.post('/login', authController.loginUser);
    this.router.post('/forget-password', authController.forgetPassword);
    this.router.get('/dashboard', middleware.requireAuth);
  }
}

const authRouter = new AuthRouter();
export { authRouter };
