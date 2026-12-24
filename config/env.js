import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const emptyToUndefined = (value) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalString = () => z.preprocess(emptyToUndefined, z.string().min(1).optional());

const optionalPort = () =>
  z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(65535).optional());

const optionalUrl = (protocols, label) => {
  const schema = protocols
    ? z.url({ protocol: protocols, error: label || 'Invalid URL protocol' })
    : z.url();
  return z.preprocess(emptyToUndefined, schema.optional());
};

const requiredUrl = (protocols, label) =>
  z.preprocess(emptyToUndefined, z.url({ protocol: protocols, error: label }));

const optionalEmail = () => z.preprocess(emptyToUndefined, z.email().optional());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(65535).default(4001)),
  APP_NAME: z.preprocess(emptyToUndefined, z.string().min(1).default('100-backend-projects')),

  LOG_LEVEL: z.preprocess(
    emptyToUndefined,
    z.enum(['error', 'warn', 'info', 'http', 'verbose', 'debug']).optional(),
  ),
  LOG_DIR: optionalString(),

  DATABASE_URL: requiredUrl(/^postgres(ql)?$/, 'DATABASE_URL must be a valid postgres:// URL'),
  DATABASE_SSL: z
    .preprocess(emptyToUndefined, z.stringbool().optional())
    .transform((value) => value ?? false),
  REDIS_URL: optionalUrl(/^rediss?$/, 'REDIS_URL must be a valid redis:// URL').transform(
    (value) => value ?? 'redis://localhost:6379',
  ),

  POSTGRES_URL: optionalUrl(/^postgres(ql)?$/, 'POSTGIS_URL must be a valid postgres:// URL'),

  MONGO_URI: optionalUrl(
    /^mongodb(\+srv)?$/,
    'MONGO_URI must be a valid mongodb:// or mongodb+srv:// URL',
  ),

  RABBITMQ_URL: optionalUrl(/^amqps?$/, 'RABBITMQ_URL must be a valid amqp:// URL'),

  KAFKA_BROKERS: optionalString(),

  MINIO_ENDPOINT: optionalUrl(/^https?$/, 'MINIO_ENDPOINT must be a valid http(s):// URL'),
  MINIO_ACCESS_KEY: optionalString(),
  MINIO_SECRET_KEY: optionalString(),
  MINIO_BUCKET: optionalString(),

  MEILISEARCH_HOST: optionalUrl(/^https?$/, 'MEILISEARCH_HOST must be a valid http(s):// URL'),
  MEILISEARCH_API_KEY: optionalString(),

  SMTP_HOST: optionalString(),
  SMTP_PORT: optionalPort(),
  SMTP_USER: optionalString(),
  SMTP_PASS: optionalString(),
  SMTP_FROM: optionalEmail(),

  OTEL_EXPORTER_OTLP_ENDPOINT: optionalUrl(
    /^https?$/,
    'OTEL_EXPORTER_OTLP_ENDPOINT must be a valid http(s):// URL',
  ),
  JAEGER_URL: optionalUrl(/^https?$/, 'JAEGER_URL must be a valid http(s):// URL'),
  PROMETHEUS_URL: optionalUrl(/^https?$/, 'PROMETHEUS_URL must be a valid http(s):// URL'),
  GRAFANA_URL: optionalUrl(/^https?$/, 'GRAFANA_URL must be a valid http(s):// URL'),
});

/* type Env = z.infer<typeof envSchema>; */

const formatIssues = (error)=>
  error.issues
    .map((issue) => {
      const key = issue.path.length > 0 ? issue.path.join('.') : 'env';
      return `  - ${key}: ${issue.message}`;
    })
    .join('\n');

const parseEnv = (source = process.env) => {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    console.error('Invalid environment variables:\n' + formatIssues(result.error));
    process.exit(1);
  }

  return result.data;
};

const env = parseEnv(process.env);

const isDev = env.NODE_ENV === 'development';
const isProd = env.NODE_ENV === 'production';
const isTest = env.NODE_ENV === 'test';

export { env, envSchema, parseEnv, isDev, isProd, isTest };
export default env;
