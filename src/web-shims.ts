import React from 'react';
import { View } from 'react-native-web';

export default function codegenNativeComponent() {
  return ({ children, style, ...rest }: any) =>
    React.createElement(View, { style: [{ flex: 1 }, style], ...rest }, children);
}

export const AppContainer = ({ children }: { children?: unknown }) => children;
