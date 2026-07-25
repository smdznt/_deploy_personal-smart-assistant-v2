import { useState, useEffect, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface UseInstallPWAReturn {
  /** 是否可以安装 */
  isInstallable: boolean;
  /** 是否已安装 */
  isInstalled: boolean;
  /** 是否显示安装提示 */
  showPrompt: boolean;
  /** 触发安装 */
  handleInstall: () => Promise<void>;
  /** 关闭提示 */
  dismissPrompt: () => void;
  /** 是否为 iOS 设备 */
  isIOS: boolean;
  /** 是否在 iOS Safari 中（非 standalone） */
  isIOSSafari: boolean;
}

/**
 * PWA 安装 Hook
 * 监听 beforeinstallprompt 事件，提供安装引导
 */
export function useInstallPWA(): UseInstallPWAReturn {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isIOSSafari, setIsIOSSafari] = useState(false);

  useEffect(() => {
    // 检测是否已安装
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isIOSStandalone = ('standalone' in window.navigator) && (window.navigator as Record<string, unknown>).standalone === true;
    const installed = isStandalone || isIOSStandalone;
    setIsInstalled(installed);

    if (installed) {
      setShowPrompt(false);
      return;
    }

    // 检测 iOS
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as Record<string, unknown>).MSStream;
    setIsIOS(ios);

    // 检测 iOS Safari（非 standalone 模式）
    const iosSafari = ios && /Safari/.test(ua) && !/Chrome|CriOS|FxiOS|EdgiOS/.test(ua);
    setIsIOSSafari(iosSafari);

    // 检查是否已关闭过提示（本次会话）
    const dismissed = sessionStorage.getItem('pwa-install-dismissed');
    if (dismissed) return;

    if (ios) {
      // iOS 不支持 beforeinstallprompt，但可以在 Safari 中显示手动引导
      if (iosSafari && !isIOSStandalone) {
        setShowPrompt(true);
      }
      return;
    }

    // 非 iOS：监听 beforeinstallprompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // 监听 appinstalled 事件
    const installedHandler = () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', installedHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === 'accepted') {
        setIsInstalled(true);
        setShowPrompt(false);
      }
    } catch (error) {
      console.error('Install prompt failed:', error);
    } finally {
      setDeferredPrompt(null);
    }
  }, [deferredPrompt]);

  const dismissPrompt = useCallback(() => {
    setShowPrompt(false);
    sessionStorage.setItem('pwa-install-dismissed', '1');
  }, []);

  return {
    isInstallable: !!deferredPrompt || isIOSSafari,
    isInstalled,
    showPrompt,
    handleInstall,
    dismissPrompt,
    isIOS,
    isIOSSafari,
  };
}
