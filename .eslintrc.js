const AI_SDKS = [
  '@google/genai',
  '@google/generative-ai',
  'openai',
  '@anthropic-ai/sdk',
];

const IDENTITY_SDKS = ['@react-native-google-signin/google-signin'];

module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          ...AI_SDKS.map(name => ({
            name,
            message: 'AI SDKs may only be imported inside src/platform/ai/.',
          })),
          ...IDENTITY_SDKS.map(name => ({
            name,
            message:
              'Google Sign-In SDK may only be imported inside src/platform/identity/.',
          })),
        ],
      },
    ],
  },
  overrides: [
    {
      files: ['src/screens/**/*.{ts,tsx}', 'src/components/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@database',
                  '@database/*',
                  '**/database/**',
                  '**/database',
                  '@platform',
                  '@platform/*',
                  '**/platform/**',
                  '**/platform',
                  '@services',
                  '@services/*',
                  '**/services/**',
                  '**/services',
                  '@notifee/*',
                  'op-sqlite',
                  'react-native-sqlite-*',
                  ...AI_SDKS,
                  ...IDENTITY_SDKS,
                ],
                message:
                  'screens/ and components/ cannot import from database/, platform/, services/, or vendor SDKs.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/domain/**/*.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@app*',
                  '@navigation*',
                  '@screens*',
                  '@components*',
                  '@ui*',
                  '@hooks*',
                  '@auth*',
                  '@services*',
                  '@platform*',
                  '@store*',
                  '@database*',
                  '@types*',
                  '@utils*',
                  '@i18n*',
                  'react*',
                  'zustand*',
                  '@notifee/*',
                  'op-sqlite',
                  'react-native-*',
                  '../../../*',
                  ...AI_SDKS,
                  ...IDENTITY_SDKS,
                ],
                message: 'domain/ must be pure TypeScript and cannot import anything outside domain/.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/platform/ai/**/*.ts'],
      rules: {
        'no-restricted-imports': 'off',
      },
    },
    {
      files: ['src/platform/identity/**/*.ts'],
      rules: {
        'no-restricted-imports': 'off',
      },
    },
  ],
};
