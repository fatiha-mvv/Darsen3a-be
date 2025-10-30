// test/test-ebook/utils/upload-files.ts
import * as path from 'path';
import type { Test } from 'supertest';

export const uploadFiles = (
  req: Test,
  files: Record<string, string>
): Test => {
  Object.entries(files).forEach(([field, filename]) => {
    const mappedField = field === 'miniatureFile' ? 'miniature_ebook' : 'ebook_file';
    req.attach(mappedField, path.join(__dirname, '../assets', filename));
  });
  return req;
};