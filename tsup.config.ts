import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    'react-router-dom',
    'react-i18next',
    'lucide-react',
    'zustand',
    '@fefehun/react-plugin-core',
    '@fefehun/react-frontend-core',
    '@fefehun/react-innonest-ui-kit',
    '@fefehun/react-innonest-documents-core',
    '@fefehun/react-innonest-employees-plugin',
    '@fefehun/react-innonest-worksheets-plugin',
  ],
});
