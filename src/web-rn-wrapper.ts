import React from 'react';
import { View } from 'react-native-web';

export * from 'react-native-web';

export const TurboModuleRegistry = {
  get: () => null,
  getEnforcing: () => ({}),
};

export function codegenNativeComponent() {
  return ({ children, style, ...rest }: any) =>
    React.createElement(View, { style: [{ flex: 1 }, style], ...rest }, children);
}

export function codegenNativeCommands() {
  return {};
}
