import path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  define: {
    __DEV__: JSON.stringify(true),
    global: 'window',
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'development'),
  },
  resolve: {
    extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js', '.json'],
    alias: [
      {
        find: 'react-native/Libraries/Utilities/codegenNativeComponent',
        replacement: path.resolve(__dirname, 'src/web-shims.ts'),
      },
      {
        find: 'react-native/Libraries/ReactNative/AppContainer',
        replacement: path.resolve(__dirname, 'src/web-shims.ts'),
      },
      {
        find: /^react-native$/,
        replacement: path.resolve(__dirname, 'src/web-rn-wrapper.ts'),
      },
      { find: '@app', replacement: path.resolve(__dirname, 'src/app') },
      { find: '@navigation', replacement: path.resolve(__dirname, 'src/navigation') },
      { find: '@screens', replacement: path.resolve(__dirname, 'src/screens') },
      { find: '@components', replacement: path.resolve(__dirname, 'src/components') },
      { find: '@ui', replacement: path.resolve(__dirname, 'src/ui') },
      { find: '@hooks', replacement: path.resolve(__dirname, 'src/hooks') },
      { find: '@auth', replacement: path.resolve(__dirname, 'src/auth') },
      { find: '@services', replacement: path.resolve(__dirname, 'src/services') },
      { find: '@platform', replacement: path.resolve(__dirname, 'src/platform') },
      { find: '@store', replacement: path.resolve(__dirname, 'src/store') },
      { find: '@database', replacement: path.resolve(__dirname, 'src/database') },
      { find: '@domain', replacement: path.resolve(__dirname, 'src/domain') },
      { find: '@types', replacement: path.resolve(__dirname, 'src/types') },
      { find: '@utils', replacement: path.resolve(__dirname, 'src/utils') },
      { find: '@i18n', replacement: path.resolve(__dirname, 'src/i18n') },
    ],
  },
});
