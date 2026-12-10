module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@app': './src/app',
          '@navigation': './src/navigation',
          '@screens': './src/screens',
          '@components': './src/components',
          '@ui': './src/ui',
          '@hooks': './src/hooks',
          '@auth': './src/auth',
          '@services': './src/services',
          '@platform': './src/platform',
          '@store': './src/store',
          '@database': './src/database',
          '@domain': './src/domain',
          '@types': './src/types',
          '@utils': './src/utils',
          '@i18n': './src/i18n',
        },
      },
    ],
  ],
};
