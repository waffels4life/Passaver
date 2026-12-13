import { cpSync } from 'node:fs';
cpSync('public', 'dist', { recursive: true });
console.log('Static files copied to dist/');
