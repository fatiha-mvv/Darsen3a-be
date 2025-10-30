import * as fs from 'fs';
import * as path from 'path';

export const loadJson = <T>(fileName: string): T => {
  const filePath = path.join(__dirname, '../data', fileName);
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
};