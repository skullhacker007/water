package com.water.bridge

import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.water.R

class WaterAlarmModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private var mediaPlayer: MediaPlayer? = null
  private var splashPlayer: MediaPlayer? = null

  override fun getName(): String = "WaterAlarmModule"

  @ReactMethod
  fun startBellAlarm() {
    stopBellAlarm()
    try {
      val alarmUri =
        RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
          ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
          ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
          ?: return

      val player = MediaPlayer().apply {
        setAudioAttributes(
          AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build(),
        )
        setDataSource(reactContext, alarmUri)
        isLooping = true
        prepare()
        start()
      }
      mediaPlayer = player
    } catch (_: Exception) {
      stopBellAlarm()
    }
  }

  @ReactMethod
  fun stopBellAlarm() {
    try {
      mediaPlayer?.let { player ->
        if (player.isPlaying) {
          player.stop()
        }
        player.release()
      }
    } catch (_: Exception) {
      // Ignore cleanup errors
    } finally {
      mediaPlayer = null
    }
  }

  @ReactMethod
  fun playWaterSplash() {
    stopWaterSplash()
    try {
      val player = MediaPlayer.create(reactContext, R.raw.water_splash) ?: return
      player.setOnCompletionListener { mp ->
        mp.release()
        if (splashPlayer === mp) {
          splashPlayer = null
        }
      }
      splashPlayer = player
      player.start()
    } catch (_: Exception) {
      stopWaterSplash()
    }
  }

  @ReactMethod
  fun stopWaterSplash() {
    try {
      splashPlayer?.let { player ->
        if (player.isPlaying) {
          player.stop()
        }
        player.release()
      }
    } catch (_: Exception) {
      // Ignore cleanup errors
    } finally {
      splashPlayer = null
    }
  }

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
