import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const browserChannels = { chrome: 'chrome', edge: 'msedge' } as const;
type BrowserName = keyof typeof browserChannels;

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing config value: ${name}`);
  return value;
}

const browser = (process.env.BROWSER || 'chrome').toLowerCase() as BrowserName;
if (!(browser in browserChannels)) {
  throw new Error(`Unsupported BROWSER "${browser}". Use chrome or edge.`);
}

export const ENV = {
  browser,
  channel: browserChannels[browser],
  baseUrl: required('BASE_URL'),
  username: required('APP_USERNAME'),
  password: required('APP_PASSWORD'),
  headless: (process.env.HEADLESS || 'true') === 'true',
};

export const STORAGE_STATE = path.resolve(__dirname, '../.auth/user.json');