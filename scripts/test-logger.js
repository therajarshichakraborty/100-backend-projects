import logger, { LOG_DIR, httpStream } from '../config/logger.js';

logger.error('Sample database connection error', new Error('ECONNREFUSED 127.0.0.1:5432'));
logger.warn('High memory usage detected', { usagePercent: 84 });
logger.info('Server initialized successfully', { port: 4001, env: process.env.NODE_ENV || 'dev' });
httpStream.write('GET /api/v1/health 200 42 - 3.412 ms');
logger.verbose('Cache miss for key users:profile:42', { ttl: 300 });
logger.debug('Loaded configuration payload', { logDir: LOG_DIR });

// Wait briefly for daily rotate file streams to flush before exiting
setTimeout(() => {
  logger.end();
}, 200);
