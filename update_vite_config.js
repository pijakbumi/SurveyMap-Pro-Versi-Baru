import fs from 'fs';

let content = fs.readFileSync('vite.config.ts', 'utf-8');
content = `import { nodePolyfills } from 'vite-plugin-node-polyfills';\n` + content;
content = content.replace('plugins: [react(), tailwindcss()],', 'plugins: [react(), tailwindcss(), nodePolyfills()],');

fs.writeFileSync('vite.config.ts', content);
