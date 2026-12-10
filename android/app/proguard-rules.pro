# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Keep React Native native modules and Water bridge classes
-keep class com.water.bridge.** { *; }
-keep class com.water.alarm.** { *; }
-keep class com.water.boot.** { *; }
-keep class com.water.notifications.** { *; }
-keep class com.water.voice.** { *; }

# Keep React Native annotations and Hermes/JSI entrypoints
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
}
-keepclassmembers class * {
    @com.facebook.react.uimanager.annotations.ReactProp <methods>;
}
