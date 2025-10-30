// test/setup-e2e.ts
import 'reflect-metadata';
const originalError = console.error;
console.error = (...args: any[]) => {
  if (typeof args[0] === 'string' && args[0].includes('Controller error')) {
    return; // Ignore les erreurs du controller
  }
  originalError(...args);
};
// console.log('E2E setup chargé');