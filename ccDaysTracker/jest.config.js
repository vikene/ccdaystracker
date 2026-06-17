module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(' +
    [
      '@react-native',
      '@react-native-community',
      '@react-navigation',
      '@rneui',
      'react-native',
      'react-native-.*',
    ].join('|') +
    ')/)',
  ],
};
