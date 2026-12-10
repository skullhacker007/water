package com.water.bridge

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * TODO(Phase 3): Expose AlarmScheduler and AlarmStore to JS via NativeModule / TurboModule.
 */
class WaterAlarmModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "WaterAlarmModule"

  @ReactMethod
  fun schedule(id: Int, fireAtEpochMs: Double, payloadJson: String, promise: Promise) {
    promise.resolve("not implemented")
  }

  @ReactMethod
  fun cancel(id: Int, promise: Promise) {
    promise.resolve("not implemented")
  }

  @ReactMethod
  fun cancelAll(promise: Promise) {
    promise.resolve("not implemented")
  }

  @ReactMethod
  fun canScheduleExact(promise: Promise) {
    promise.resolve(false)
  }
}
