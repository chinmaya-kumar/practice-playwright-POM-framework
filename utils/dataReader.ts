import * as fs from 'fs';
import * as path from 'path';

export function readTestData<T = any>(fileName = 'testData.json'): T {
  const filePath = path.resolve(__dirname, '../test-data', fileName);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
}