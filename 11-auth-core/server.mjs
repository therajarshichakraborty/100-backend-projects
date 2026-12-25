import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'node:http';
import path from 'node:path';
import compression from 'compression';
import helmet from 'helmet';
import cors from 'cors';
import db from './database.config.mjs';

class InitServer {
  static PORT = Number(process.env.PORT || 7000);
  static HOST = String(process.env.HOST || 'localhost');

  static async initServer() {
    const expressApplication = express();
    const server = http.createServer(expressApplication);

    await db.database();

    expressApplication
      .use(express.json({ limit: '50kb' }))
      .use(express.urlencoded({ extended: true, limit: '50kb' }))
      .use(express.static(path.resolve(__dirname, '../public')))
      .use(compression({ threshold: 0 }))
      .use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
      .use(cors({ origin: '*' }))
      .use((_req, res) => {
        res.status(404).json({ message: 'Not Found' });
      })
      .get('/health', (_req, res) => {
        res.status(200).json({ message: 'OK' });
      });

    return server ?? null;
  }

  static startServer() {
    const server = this.initServer();

    server.listen(this.PORT, this.HOST, function () {
      console.log(`Server is running on port http://${this.HOST}:${this.PORT}`);
    });
  }
}

const initServer = new InitServer();
initServer.startServer();
