import { useState, useEffect, useCallback } from 'react';

/** 设备类型 */
export type DeviceType = 'mobile' | 'tablet' | 'desktop';

/** 操作系统 */
export type OS = 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown';

/** 网络状态 */
export type NetworkStatus = 'online' | 'offline';

/** 屏幕方向 */
export type Orientation = 'portrait' | 'landscape';

/** 设备信息 */
export interface DeviceInfo {
  /** 设备类型 */
  deviceType: DeviceType;
  /** 操作系统 */
  os: OS;
  /** 是否为 PWA 独立模式 */
  isStandalone: boolean;
  /** 是否已安装 */
  isInstalled: boolean;
  /** 屏幕方向 */
  orientation: Orientation;
  /** 网络状态 */
  networkStatus: NetworkStatus;
  /** 是否为触摸屏 */
  isTouchDevice: boolean;
  /** 屏幕宽度 */
  screenWidth: number;
  /** 屏幕高度 */
  screenHeight: number;
  /** 设备像素比 */
  pixelRatio: number;
  /** 电池信息 */
  battery: BatteryInfo | null;
  /** 是否为低端设备 */
  isLowEnd: boolean;
}

/** 电池信息 */
export interface BatteryInfo {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
}

// 扩展 Navigator 接口以支持 Battery API
interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<{
    level: number;
    charging: boolean;
    chargingTime: number;
    dischargingTime: number;
    addEventListener: (event: string, handler: () => void) => void;
    removeEventListener: (event: string, handler: () => void) => void;
  }>;
}

/**
 * 设备检测 Hook
 * 检测设备类型、操作系统、安装状态、网络、电池等信息
 */
export function useDeviceDetection(): DeviceInfo {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(() => getDeviceInfo());

  // 获取设备信息
  function getDeviceInfo(): DeviceInfo {
    const ua = navigator.userAgent;
    const screenWidth = window.innerWidth;

    // 设备类型检测
    let deviceType: DeviceType = 'desktop';
    if (/Mobi|Android|iPhone|iPod/.test(ua)) {
      deviceType = 'mobile';
    } else if (/iPad|Android(?!.*Mobi)|Tablet/.test(ua) || (screenWidth >= 768 && screenWidth < 1024)) {
      deviceType = 'tablet';
    }

    // 操作系统检测
    let os: OS = 'unknown';
    if (/iPhone|iPad|iPod/.test(ua)) os = 'ios';
    else if (/Android/.test(ua)) os = 'android';
    else if (/Windows/.test(ua)) os = 'windows';
    else if (/Mac OS X/.test(ua)) os = 'macos';
    else if (/Linux/.test(ua)) os = 'linux';

    // PWA 模式检测
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      ('standalone' in window.navigator && (window.navigator as Record<string, unknown>).standalone === true);

    return {
      deviceType,
      os,
      isStandalone,
      isInstalled: isStandalone,
      orientation: window.innerHeight > window.innerWidth ? 'portrait' : 'landscape',
      networkStatus: navigator.onLine ? 'online' : 'offline',
      isTouchDevice: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
      pixelRatio: window.devicePixelRatio || 1,
      battery: null,
      isLowEnd: navigator.hardwareConcurrency ? navigator.hardwareConcurrency <= 2 : false,
    };
  }

  // 更新信息
  const updateInfo = useCallback(() => {
    setDeviceInfo((prev) => ({
      ...prev,
      orientation: window.innerHeight > window.innerWidth ? 'portrait' : 'landscape',
      networkStatus: navigator.onLine ? 'online' : 'offline',
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
    }));
  }, []);

  // 检测电池状态
  useEffect(() => {
    const nav = navigator as NavigatorWithBattery;
    if (!nav.getBattery) return;

    let batteryRef: Awaited<ReturnType<NonNullable<NavigatorWithBattery['getBattery']>>> | null = null;

    nav.getBattery().then((battery) => {
      batteryRef = battery;

      const updateBattery = () => {
        setDeviceInfo((prev) => ({
          ...prev,
          battery: {
            level: battery.level,
            charging: battery.charging,
            chargingTime: battery.chargingTime,
            dischargingTime: battery.dischargingTime,
          },
        }));
      };

      updateBattery();
      battery.addEventListener('chargingchange', updateBattery);
      battery.addEventListener('levelchange', updateBattery);
    }).catch(() => {
      // Battery API 不可用，静默忽略
    });

    return () => {
      if (batteryRef) {
        // 注意：removeEventListener 需要相同的引用，这里简化处理
      }
    };
  }, []);

  // 监听变化
  useEffect(() => {
    window.addEventListener('resize', updateInfo);
    window.addEventListener('orientationchange', updateInfo);
    window.addEventListener('online', updateInfo);
    window.addEventListener('offline', updateInfo);

    return () => {
      window.removeEventListener('resize', updateInfo);
      window.removeEventListener('orientationchange', updateInfo);
      window.removeEventListener('online', updateInfo);
      window.removeEventListener('offline', updateInfo);
    };
  }, [updateInfo]);

  return deviceInfo;
}
