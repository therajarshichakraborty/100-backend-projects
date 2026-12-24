import dotenv from 'dotenv';
dotenv.config();

import express, { json, urlencoded } from 'express';
import { createServer } from 'node:http';
import compression from 'compression';
import helmet from 'helmet';
import cors from 'cors';

const PORT = Number(process.env.PORT || 7000);
const HOST = String(process.env.HOST || 'localhost');

class InitServer {
  initServer() {
    const expressApplication = express();
    const server = createServer(expressApplication);

    expressApplication
      .use(json({ limit: '50kb' }))
      .use(urlencoded({ extended: true, limit: '50kb' }))
      .use(compression({ threshold: 0 }))
      .use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
      .use(cors({ origin: '*' }))
      .get('/health', function (_req, res) {
        res.status(200).json({ message: 'OK' });
      })
      .use(function (_req, res) {
        res.status(404).json({ message: 'Not Found' });
      });

    return server;
  }

  startServer() {
    const server = this.initServer();

    server.listen(PORT, HOST, function () {
      console.log(`Server is running on port http://${HOST}:${PORT}`);
    });
  }
}

const initServer = new InitServer();
initServer.startServer();
