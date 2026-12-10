import React from 'react';
import { TextField } from '@components/common';
import { formatTime12h } from '@utils';

export interface TimePickerFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  errorText?: string;
}

export const TimePickerField: React.FC<TimePickerFieldProps> = ({
  label,
  value,
  onChangeText,
  errorText,
}) => {
  const formatted12h = formatTime12h(value);
  const helperText =
    formatted12h !== value
      ? `12-hour time: ${formatted12h} (24h format HH:MM)`
      : 'Enter time in HH:MM (e.g. 09:00 = 09:00 AM, 22:00 = 10:00 PM)';

  return (
    <TextField
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder="HH:MM"
      helperText={helperText}
      errorText={errorText}
      autoCapitalize="none"
      autoCorrect={false}
      maxLength={5}
    />
  );
};
