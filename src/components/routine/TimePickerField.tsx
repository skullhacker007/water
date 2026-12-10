import React from 'react';
import { TextField } from '@components/common';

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
}) => (
  <TextField
    label={label}
    value={value}
    onChangeText={onChangeText}
    placeholder="HH:MM"
    helperText="24-hour local time (e.g. 09:00)"
    errorText={errorText}
    autoCapitalize="none"
    autoCorrect={false}
    maxLength={5}
  />
);
