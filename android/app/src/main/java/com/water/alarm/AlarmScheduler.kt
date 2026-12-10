package com.water.alarm

import android.content.Context

/**
 * TODO(Phase 3): Implement AlarmManager exact/inexact scheduling.
 */
class AlarmScheduler(private val context: Context) {
  fun schedule(requestCode: Int, fireAtEpochMs: Long, payloadJson: String): String {
    // TODO: Use AlarmManager.setExactAndAllowWhileIdle when canScheduleExactAlarms() is true
    return "not implemented"
  }

  fun cancel(requestCode: Int): String {
    // TODO: Cancel PendingIntent matching requestCode
    return "not implemented"
  }
}
