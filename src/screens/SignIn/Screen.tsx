import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Button,
  Card,
  FadeInView,
  Icon,
  ScreenContainer,
  TextField,
} from '@components';
import { useAuth } from '@hooks';
import { useTheme } from '@ui/theme';

export interface SignInScreenProps {
  onSkip?: () => void;
  onSuccess?: () => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({
  onSkip,
  onSuccess,
}) => {
  const theme = useTheme();
  const { signIn, signInWithEmail, isLoading } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | undefined>();

  const handleEmailAuth = async () => {
    setError(undefined);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    await signInWithEmail(trimmedEmail, mode === 'signup' ? name : undefined);
    onSuccess?.();
  };

  const handleGoogleSignIn = async () => {
    setError(undefined);
    const result = await signIn();
    if (result) {
      onSuccess?.();
    }
  };

  return (
    <ScreenContainer>
      <FadeInView delay={40}>
        <View style={styles.brandHeader}>
          <View
            style={[
              styles.emblem,
              {
                backgroundColor: theme.colors.primary,
                shadowColor: theme.colors.primary,
              },
            ]}>
            <Icon name="lock" size={26} color={theme.colors.textInverse} focused />
          </View>
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: theme.colors.textPrimary }]}>
            {mode === 'signin' ? 'Sign In to Water' : 'Create Your Account'}
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {mode === 'signin'
              ? 'Authenticate to sync preferences and track your daily hydration.'
              : 'Set up your profile for personalized daily hydration goals.'}
          </Text>
        </View>
      </FadeInView>

      <FadeInView delay={120}>
        <View
          style={[
            styles.modeSwitch,
            { backgroundColor: theme.colors.surfaceMuted },
          ]}>
          {(['signin', 'signup'] as const).map(tab => {
            const active = mode === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => {
                  setMode(tab);
                  setError(undefined);
                }}
                style={[
                  styles.modeTab,
                  active && {
                    backgroundColor: theme.colors.surface,
                    shadowColor: theme.colors.shadow,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.08,
                    shadowRadius: 6,
                    elevation: 2,
                  },
                ]}>
                <Text
                  style={{
                    color: active
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                    fontWeight: theme.typography.weight.semibold,
                    fontSize: theme.typography.size.sm,
                  }}>
                  {tab === 'signin' ? 'Sign In' : 'Create Account'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </FadeInView>

      <FadeInView delay={180}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          {mode === 'signup' ? (
            <TextField
              label="Full Name"
              placeholder="Alex Morgan"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          ) : null}

          <TextField
            label="Email Address"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextField
            label="Password"
            placeholder="Enter password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            errorText={error}
          />

          <Button
            label={mode === 'signin' ? 'Sign In' : 'Create Account'}
            onPress={handleEmailAuth}
            loading={isLoading}
            testID="auth-submit-button"
          />

          <View style={styles.dividerRow}>
            <View
              style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
            />
            <Text
              style={[
                styles.dividerText,
                { color: theme.colors.textSecondary },
              ]}>
              OR
            </Text>
            <View
              style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
            />
          </View>

          <Button
            label="Continue with Google"
            variant="ghost"
            leftIcon={<Icon name="google" size={20} />}
            onPress={handleGoogleSignIn}
            loading={isLoading}
          />
        </Card>
      </FadeInView>

      {onSkip ? (
        <FadeInView delay={240}>
          <View style={styles.skipWrap}>
            <Button
              label="Continue Without Signing In"
              variant="secondary"
              onPress={onSkip}
              testID="auth-skip-button"
            />
            <Text
              style={[styles.offlineNote, { color: theme.colors.textSecondary }]}>
              Offline-first: your hydration logs stay private on this device.
            </Text>
          </View>
        </FadeInView>
      ) : null}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  brandHeader: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  emblem: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    maxWidth: 300,
  },
  modeSwitch: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    marginBottom: 16,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '600',
    marginHorizontal: 12,
  },
  skipWrap: {
    gap: 10,
  },
  offlineNote: {
    fontSize: 12,
    textAlign: 'center',
  },
});
