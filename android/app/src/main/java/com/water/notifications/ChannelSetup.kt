package com.water.notifications

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build

/**
 * Creates notification channels for hydration and routine reminders.
 */
object ChannelSetup {
  const val CHANNEL_REMINDERS = "water_reminders"

  fun ensureChannels(context: Context) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val manager = context.getSystemService(NotificationManager::class.java) ?: return
      val channel = NotificationChannel(
        CHANNEL_REMINDERS,
        "Hydration & Routine Reminders",
        NotificationManager.IMPORTANCE_HIGH,
      ).apply {
        description = "Offline reminders for hydration, wake, and sleep routine."
      }
      manager.createNotificationChannel(channel)
    }
  }
}
