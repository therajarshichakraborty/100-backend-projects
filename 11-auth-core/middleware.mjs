class Middleware {
  static jwtSecret = String(process.env.JWT_SECRET);

  static requireAuth(req, res, next) {
    const token = req.headers['authorization'];

    if (!token) return res.status(401).json({ message: 'Authorization token is required' });

    const parts = token.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer')
      return res.status(401).json({ message: 'Authorization token is malformed' });

    const jwtToken = parts[1];

    try {
      const decoded = jwt.verify(jwtToken, this.jwtSecret);
      req.user = decoded;
      next();
    } catch (error) {
      res.status(401).json({
        message: 'Invalid authorization token',
        error: error.message,
      });
    }
  }
}

const middleware = new Middleware();
export { middleware };
