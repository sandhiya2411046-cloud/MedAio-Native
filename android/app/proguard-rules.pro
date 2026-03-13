# MedAio ProGuard Rules

# React Native
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }

# Firebase
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# MedAio app classes
-keep class com.medaio.** { *; }

# OkHttp (used by Firebase/React Native)
-dontwarn okhttp3.**
-dontwarn okio.**

# React Native Maps
-keep class com.airbnb.android.react.maps.** { *; }

# Kotlin
-keep class kotlin.** { *; }
-keep class kotlinx.** { *; }
