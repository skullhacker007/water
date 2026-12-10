package com.water.alarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * TODO(Phase 3): Post notification via ChannelSetup, record 'fired' event, and trigger SpeechBridge if enabled.
 */
class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    // TODO: Handle fired alarm payload natively without requiring JS runtime
  }
}
