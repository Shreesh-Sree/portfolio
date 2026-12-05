import { env } from 'cloudflare:workers';
import type { RuntimeEnv } from './strapi';

export const runtimeEnv = env as unknown as RuntimeEnv;
