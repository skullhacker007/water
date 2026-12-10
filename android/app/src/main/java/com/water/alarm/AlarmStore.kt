package com.water.alarm

import android.content.Context

/**
 * TODO(Phase 3): Persist registered alarm metadata locally for exact cancellation and boot restore.
 */
class AlarmStore(private val context: Context) {
  fun listRegisteredIds(): List<Int> {
    return emptyList()
  }
}
