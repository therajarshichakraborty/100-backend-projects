import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import morgan from 'morgan';
import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOG_DIR = process.env.LOG_DIR
  ? path.resolve(process.env.LOG_DIR)
  : path.resolve(__dirname, '..', 'logs');

fs.mkdirSync(LOG_DIR, { recursive: true });

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
};

const LOG_COLORS = {
  error: 'bold red',
  warn: 'bold yellow',
  info: 'bold green',
  http: 'bold magenta',
  verbose: 'bold cyan',
  debug: 'bold blue',
};

winston.addColors(LOG_COLORS);

const isProduction = process.env.NODE_ENV === 'production';
const DEFAULT_LEVEL = process.env.LOG_LEVEL || (isProduction ? 'http' : 'debug');

const onlyLevel = (targetLevel) =>
  winston.format((info) => (info.level === targetLevel ? info : false))();

const formatMetadata = (meta) => {
  const cleanMeta = { ...meta };
  delete cleanMeta[Symbol.for('level')];
  delete cleanMeta[Symbol.for('message')];
  delete cleanMeta[Symbol.for('splat')];

  const keys = Object.keys(cleanMeta);
  if (keys.length === 0) return '';

  try {
    return ` ${JSON.stringify(cleanMeta)}`;
  } catch {
    return '';
  }
};

const buildLine = ({ timestamp, level, message, stack, service, ...meta }) => {
  const serviceTag = service ? ` [${service}]` : '';
  const body = stack ? `${message}\n${stack}` : message;
  return `${timestamp} [${level}]${serviceTag}: ${body}${formatMetadata(meta)}`;
};

const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.colorize({ level: true }),
  winston.format.printf(buildLine),
);

const fileFormat = winston.format.combine(
  winston.format.uncolorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.printf(buildLine),
);

const createDailyTransport = ({ name, level, maxFiles = '14d', filterFormat = null }) => {
  const formats = filterFormat ? [filterFormat, fileFormat] : [fileFormat];

  return new DailyRotateFile({
    dirname: LOG_DIR,
    filename: `${name}-%DATE%.log`,
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles,
    level,
    auditFile: path.join(LOG_DIR, `.${name}-audit.json`),
    format: winston.format.combine(...formats),
  });
};

const logger = winston.createLogger({
  levels: LOG_LEVELS,
  level: DEFAULT_LEVEL,
  exitOnError: false,
  transports: [
    new winston.transports.Console({
      level: DEFAULT_LEVEL,
      format: consoleFormat,
    }),
    createDailyTransport({
      name: 'combined',
      level: DEFAULT_LEVEL,
      maxFiles: '14d',
    }),
    createDailyTransport({
      name: 'error',
      level: 'error',
      maxFiles: '30d',
      filterFormat: onlyLevel('error'),
    }),
    createDailyTransport({
      name: 'response',
      level: 'http',
      maxFiles: '14d',
      filterFormat: onlyLevel('http'),
    }),
  ],
});

const httpStream = {
  write: (message) => {
    logger.http(message.trim());
  },
};

const morganFormat = isProduction
  ? ':remote-addr :method :url :status :res[content-length] - :response-time ms'
  : ':method :url :status :res[content-length] - :response-time ms';

const morganMiddleware = morgan(morganFormat, { stream: httpStream });

export { logger, morganMiddleware, httpStream, LOG_LEVELS, LOG_COLORS, LOG_DIR };
export default logger;
