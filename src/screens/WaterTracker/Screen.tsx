import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Card,
  EmptyState,
  FadeInView,
  Header,
  IntakeHistoryItem,
  ScreenContainer,
} from '@components';
import {
  computeGlassesConsumed,
  computeGoalGlasses,
  computeProgress,
} from '@domain/hydration';
import { formatLocalDay } from '@domain/schedule';
import { useDailyTotal, useMonthlyWaterHistory } from '@hooks';
import { useTheme } from '@ui/theme';
import { formatLiters } from '@utils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function makeDayKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(
    day,
  ).padStart(2, '0')}`;
}

function formatMonthYear(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function formatDayHeading(dayKey: string, todayKey: string): string {
  const [y, m, d] = dayKey.split('-').map(Number);
  const label = new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return dayKey === todayKey ? `Today • ${label}` : label;
}

export const WaterTrackerScreen: React.FC = () => {
  const theme = useTheme();
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatLocalDay(today.getTime()), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(todayKey);

  const { dailyGoalMl, glassSizeMl, todayTotalMl, todayEntries } =
    useDailyTotal();
  const { entriesByDay, totalsByDay } = useMonthlyWaterHistory(
    viewYear,
    viewMonth,
  );

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; key: string } | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, key: makeDayKey(viewYear, viewMonth, day) });
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewMonth, viewYear]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear(y => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear(y => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleJumpToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDay(todayKey);
  };

  const isTodaySelected = selectedDay === todayKey;
  const selectedEntries = isTodaySelected
    ? todayEntries
    : entriesByDay[selectedDay] ?? [];
  const selectedTotalMl = isTodaySelected
    ? todayTotalMl
    : totalsByDay[selectedDay] ?? 0;
  const progress = computeProgress(selectedTotalMl, dailyGoalMl);
  const percent = Math.round(progress * 100);
  const consumedGlasses = computeGlassesConsumed(selectedTotalMl, glassSizeMl);
  const goalGlasses = computeGoalGlasses(dailyGoalMl, glassSizeMl);

  const statusTone =
    selectedTotalMl >= dailyGoalMl
      ? 'success'
      : selectedTotalMl > 0
      ? 'primary'
      : 'neutral';
  const statusLabel =
    selectedTotalMl >= dailyGoalMl
      ? 'Goal Reached'
      : selectedTotalMl > 0
      ? 'In Progress'
      : 'No Logs';

  const isViewingCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  return (
    <ScreenContainer>
      <FadeInView delay={20}>
        <Header
          title="Water Calendar"
          subtitle="Select any day to inspect hydration results"
        />
      </FadeInView>

      {/* Month Calendar Card */}
      <FadeInView delay={70}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={styles.monthHeader}>
            <View style={styles.monthNavGroup}>
              <Pressable
                accessibilityLabel="Previous month"
                onPress={handlePrevMonth}
                style={[
                  styles.navBtn,
                  { backgroundColor: theme.colors.surfaceMuted },
                ]}>
                <Text
                  style={[
                    styles.navBtnText,
                    { color: theme.colors.textPrimary },
                  ]}>
                  ‹
                </Text>
              </Pressable>
              <Text
                style={[
                  styles.monthTitle,
                  { color: theme.colors.textPrimary },
                ]}>
                {formatMonthYear(viewYear, viewMonth)}
              </Text>
              <Pressable
                accessibilityLabel="Next month"
                onPress={handleNextMonth}
                style={[
                  styles.navBtn,
                  { backgroundColor: theme.colors.surfaceMuted },
                ]}>
                <Text
                  style={[
                    styles.navBtnText,
                    { color: theme.colors.textPrimary },
                  ]}>
                  ›
                </Text>
              </Pressable>
            </View>

            {!isViewingCurrentMonth || selectedDay !== todayKey ? (
              <Pressable
                onPress={handleJumpToday}
                style={[
                  styles.todayPill,
                  { backgroundColor: theme.colors.primarySoft },
                ]}>
                <Text
                  style={[
                    styles.todayPillText,
                    { color: theme.colors.primary },
                  ]}>
                  Today
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Weekday Headers */}
          <View style={styles.weekRow}>
            {WEEKDAYS.map(day => (
              <View key={day} style={styles.dayCell}>
                <Text
                  style={[
                    styles.weekdayText,
                    { color: theme.colors.textSecondary },
                  ]}>
                  {day}
                </Text>
              </View>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.grid}>
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <View key={`empty-${idx}`} style={styles.dayCell} />;
              }

              const dayTotal =
                cell.key === todayKey
                  ? todayTotalMl
                  : totalsByDay[cell.key] ?? 0;
              const isSelected = cell.key === selectedDay;
              const isToday = cell.key === todayKey;
              const isGoalMet = dayTotal >= dailyGoalMl && dailyGoalMl > 0;
              const hasPartial = dayTotal > 0 && !isGoalMet;

              return (
                <View key={cell.key} style={styles.dayCell}>
                  <Pressable
                    onPress={() => setSelectedDay(cell.key)}
                    style={[
                      styles.dayPill,
                      isSelected && { backgroundColor: theme.colors.primary },
                      !isSelected &&
                        isToday && {
                          borderWidth: 1.5,
                          borderColor: theme.colors.primary,
                        },
                      !isSelected &&
                        isGoalMet && {
                          backgroundColor: theme.colors.successSoft,
                        },
                    ]}>
                    <Text
                      style={[
                        styles.dayNum,
                        {
                          color: isSelected
                            ? theme.colors.textInverse
                            : isGoalMet
                            ? theme.colors.success
                            : theme.colors.textPrimary,
                        },
                      ]}>
                      {cell.day}
                    </Text>
                    <View
                      style={[
                        styles.dot,
                        isSelected
                          ? styles.dotSelected
                          : isGoalMet
                          ? { backgroundColor: theme.colors.success }
                          : hasPartial
                          ? { backgroundColor: theme.colors.primary }
                          : styles.dotHidden,
                      ]}
                    />
                  </Pressable>
                </View>
              );
            })}
          </View>

          {/* Compact Legend */}
          <View
            style={[styles.legend, { borderTopColor: theme.colors.border }]}>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: theme.colors.success },
                ]}
              />
              <Text
                style={[
                  styles.legendText,
                  { color: theme.colors.textSecondary },
                ]}>
                Goal Met
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: theme.colors.primary },
                ]}
              />
              <Text
                style={[
                  styles.legendText,
                  { color: theme.colors.textSecondary },
                ]}>
                In Progress
              </Text>
            </View>
          </View>
        </Card>
      </FadeInView>

      {/* Selected Day Result Block */}
      <FadeInView delay={130}>
        <Card>
          <View style={styles.resultHeader}>
            <View>
              <Text
                style={[
                  styles.resultEyebrow,
                  { color: theme.colors.textSecondary },
                ]}>
                DAILY RESULT
              </Text>
              <Text
                style={[
                  styles.resultTitle,
                  { color: theme.colors.textPrimary },
                ]}>
                {formatDayHeading(selectedDay, todayKey)}
              </Text>
            </View>
            <Badge label={statusLabel} tone={statusTone} />
          </View>

          {/* Progress Bar */}
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: theme.colors.surfaceMuted },
            ]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(100, percent)}%`,
                  backgroundColor:
                    selectedTotalMl >= dailyGoalMl
                      ? theme.colors.success
                      : theme.colors.primary,
                },
              ]}
            />
          </View>

          {/* Result Metrics */}
          <View
            style={[
              styles.metricsRow,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
              },
            ]}>
            <View style={styles.metricBox}>
              <Text
                style={[styles.metricValue, { color: theme.colors.primary }]}>
                {formatLiters(selectedTotalMl)}
              </Text>
              <Text
                style={[
                  styles.metricLabel,
                  { color: theme.colors.textSecondary },
                ]}>
                Logged
              </Text>
            </View>
            <View
              style={[
                styles.metricDivider,
                { backgroundColor: theme.colors.border },
              ]}
            />
            <View style={styles.metricBox}>
              <Text
                style={[
                  styles.metricValue,
                  { color: theme.colors.textPrimary },
                ]}>
                {consumedGlasses}/{goalGlasses}
              </Text>
              <Text
                style={[
                  styles.metricLabel,
                  { color: theme.colors.textSecondary },
                ]}>
                Glasses
              </Text>
            </View>
            <View
              style={[
                styles.metricDivider,
                { backgroundColor: theme.colors.border },
              ]}
            />
            <View style={styles.metricBox}>
              <Text
                style={[
                  styles.metricValue,
                  {
                    color:
                      selectedTotalMl >= dailyGoalMl
                        ? theme.colors.success
                        : theme.colors.textPrimary,
                  },
                ]}>
                {percent}%
              </Text>
              <Text
                style={[
                  styles.metricLabel,
                  { color: theme.colors.textSecondary },
                ]}>
                of {formatLiters(dailyGoalMl)}
              </Text>
            </View>
          </View>

          {selectedEntries.length === 0 ? (
            <EmptyState
              title="No water logged on this day"
              description="Tap another date on the calendar or log water from the Today tab."
            />
          ) : (
            <View style={styles.entriesWrap}>
              {selectedEntries.map(entry => (
                <IntakeHistoryItem
                  key={entry.id}
                  amountMl={entry.amountMl}
                  timeLabel={new Date(entry.recordedAt).toLocaleTimeString(
                    'en-US',
                    {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    },
                  )}
                />
              ))}
            </View>
          )}
        </Card>
      </FadeInView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  monthNavGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnText: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 22,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  todayPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  todayPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    alignItems: 'center',
    paddingVertical: 3,
  },
  weekdayText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dayPill: {
    width: 38,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 13,
    fontWeight: '700',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 2,
  },
  dotSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  dotHidden: {
    backgroundColor: 'transparent',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  resultEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 2,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    marginBottom: 14,
  },
  metricBox: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 28,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  entriesWrap: {
    marginTop: 4,
  },
});
