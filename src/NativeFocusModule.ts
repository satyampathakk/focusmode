import { NativeModules, NativeEventEmitter } from 'react-native';

const { FocusModule } = NativeModules;

export const FocusEventEmitter = new NativeEventEmitter(FocusModule);

export default {
  // Accessibility
  isAccessibilityServiceEnabled: (): Promise<boolean> =>
    FocusModule.isAccessibilityServiceEnabled(),
  openAccessibilitySettings: (): Promise<boolean> =>
    FocusModule.openAccessibilitySettings(),

  // Overlay (draw over apps)
  hasOverlayPermission: (): Promise<boolean> =>
    FocusModule.hasOverlayPermission(),
  requestOverlayPermission: (): Promise<boolean> =>
    FocusModule.requestOverlayPermission(),

  // Usage stats
  hasUsageStatsPermission: (): Promise<boolean> =>
    FocusModule.hasUsageStatsPermission(),
  requestUsageStatsPermission: (): Promise<boolean> =>
    FocusModule.requestUsageStatsPermission(),

  // Bring to foreground
  bringToForeground: (): Promise<boolean> =>
    FocusModule.bringToForeground(),

  // Foreground service
  startFocusService: (): Promise<boolean> =>
    FocusModule.startFocusService(),
  stopFocusService: (): Promise<boolean> =>
    FocusModule.stopFocusService(),

  // Screen pinning
  startScreenPinning: (): Promise<boolean> =>
    FocusModule.startScreenPinning(),
  stopScreenPinning: (): Promise<boolean> =>
    FocusModule.stopScreenPinning(),
  isScreenPinned: (): Promise<boolean> =>
    FocusModule.isScreenPinned(),
};
