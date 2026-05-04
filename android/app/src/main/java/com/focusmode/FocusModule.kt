package com.focusmode

import android.app.Activity
import android.app.ActivityManager
import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Process
import android.provider.Settings
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

class FocusModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "FocusModule"

    // ── Helpers ────────────────────────────────────────────────────────────────

    private fun sendEvent(eventName: String, params: WritableMap?) {
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }

    // Required for addListener/removeListeners (RN event emitter contract)
    @ReactMethod fun addListener(eventName: String) {}
    @ReactMethod fun removeListeners(count: Int) {}

    // ── Accessibility ──────────────────────────────────────────────────────────

    @ReactMethod
    fun isAccessibilityServiceEnabled(promise: Promise) {
        try {
            val enabled = Settings.Secure.getString(
                reactContext.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            ) ?: ""
            promise.resolve(enabled.contains(reactContext.packageName, ignoreCase = true))
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    @ReactMethod
    fun openAccessibilitySettings(promise: Promise) {
        try {
            reactContext.startActivity(
                Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
            )
            promise.resolve(true)
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    // ── Overlay Permission (draw over other apps) ──────────────────────────────

    @ReactMethod
    fun hasOverlayPermission(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                promise.resolve(Settings.canDrawOverlays(reactContext))
            } else {
                promise.resolve(true)
            }
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    @ReactMethod
    fun requestOverlayPermission(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M &&
                !Settings.canDrawOverlays(reactContext)
            ) {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:${reactContext.packageName}")
                ).apply { flags = Intent.FLAG_ACTIVITY_NEW_TASK }
                reactContext.startActivity(intent)
                promise.resolve(false) // user needs to grant manually
            } else {
                promise.resolve(true)
            }
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    // ── Usage Stats Permission ─────────────────────────────────────────────────

    @ReactMethod
    fun hasUsageStatsPermission(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                val appOps = reactContext.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
                val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    appOps.unsafeCheckOpNoThrow(
                        AppOpsManager.OPSTR_GET_USAGE_STATS,
                        Process.myUid(),
                        reactContext.packageName
                    )
                } else {
                    @Suppress("DEPRECATION")
                    appOps.checkOpNoThrow(
                        AppOpsManager.OPSTR_GET_USAGE_STATS,
                        Process.myUid(),
                        reactContext.packageName
                    )
                }
                promise.resolve(mode == AppOpsManager.MODE_ALLOWED)
            } else {
                promise.resolve(true)
            }
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    @ReactMethod
    fun requestUsageStatsPermission(promise: Promise) {
        try {
            reactContext.startActivity(
                Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
            )
            promise.resolve(true)
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    // ── Bring App to Foreground ────────────────────────────────────────────────

    @ReactMethod
    fun bringToForeground(promise: Promise) {
        try {
            val intent = Intent(reactContext, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_REORDER_TO_FRONT or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP
            }
            reactContext.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    // ── Foreground Service (keeps process alive + persistent notification) ─────

    @ReactMethod
    fun startFocusService(promise: Promise) {
        try {
            FocusLockService.start(reactContext)
            promise.resolve(true)
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    @ReactMethod
    fun stopFocusService(promise: Promise) {
        try {
            FocusLockService.stop(reactContext)
            promise.resolve(true)
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    // ── Screen Pinning ─────────────────────────────────────────────────────────

    @ReactMethod
    fun startScreenPinning(promise: Promise) {
        try {
            val activity: Activity? = reactContext.currentActivity
            if (activity == null) { promise.reject("NO_ACTIVITY", "No current activity"); return }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                activity.startLockTask()
                promise.resolve(true)
            } else {
                promise.reject("UNSUPPORTED", "Requires Android 5.0+")
            }
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    @ReactMethod
    fun stopScreenPinning(promise: Promise) {
        try {
            val activity: Activity? = reactContext.currentActivity
            if (activity == null) { promise.reject("NO_ACTIVITY", "No current activity"); return }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                activity.stopLockTask()
                promise.resolve(true)
            } else {
                promise.reject("UNSUPPORTED", "Requires Android 5.0+")
            }
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }

    @ReactMethod
    fun isScreenPinned(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val am = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
                promise.resolve(am.lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE)
            } else {
                promise.resolve(false)
            }
        } catch (e: Exception) { promise.reject("ERROR", e.message) }
    }
}
