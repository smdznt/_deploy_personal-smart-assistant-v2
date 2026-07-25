import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useCallback } from 'react';

/**
 * Deep Link 路由配置
 */
interface DeepLinkRoute {
  path: string;
  handler: (params: URLSearchParams) => void;
}

/**
 * Deep Link 路由服务
 * 处理自定义协议和 URL 参数跳转
 */
export class DeepLinkService {
  private static routes: Map<string, (params: URLSearchParams) => string> = new Map();

  /**
   * 注册 Deep Link 路由
   */
  static registerRoute(pattern: string, handler: (params: URLSearchParams) => string): void {
    this.routes.set(pattern, handler);
  }

  /**
   * 解析 Deep Link
   * 支持格式：
   * - web+assistant://chat?lang=en
   * - /handle?data=web+assistant://chat
   * - /chat?action=start&lang=en
   */
  static resolve(url: string | URL): { path: string; params: URLSearchParams } | null {
    try {
      // 处理自定义协议
      if (url.toString().startsWith('web+assistant://')) {
        const parsed = new URL(url.toString().replace('web+assistant://', 'http://localhost/'));
        const path = parsed.pathname || '/';
        return { path, params: parsed.searchParams };
      }

      // 处理 handle 路由
      const urlObj = typeof url === 'string' ? new URL(url, window.location.origin) : url;
      const data = urlObj.searchParams.get('data');

      if (data) {
        try {
          const decoded = decodeURIComponent(data);
          return this.resolve(decoded);
        } catch {
          // 无法解码
        }
      }

      // 处理普通路径参数
      const path = urlObj.pathname;
      return { path, params: urlObj.searchParams };
    } catch {
      return null;
    }
  }

  /**
   * 处理 Deep Link 并导航
   */
  static navigate(deepLinkUrl: string, nav: (path: string) => void): boolean {
    const result = this.resolve(deepLinkUrl);
    if (!result) return false;

    // 构建完整路径
    const queryString = result.params.toString();
    const fullPath = queryString ? `${result.path}?${queryString}` : result.path;
    nav(fullPath);
    return true;
  }

  /**
   * 获取启动时的 Deep Link
   */
  static getInitialDeepLink(): string | null {
    const hash = window.location.hash;
    if (hash && hash.startsWith('#')) {
      return hash.substring(1);
    }

    const params = new URLSearchParams(window.location.search);
    const data = params.get('data');
    if (data) {
      return data;
    }

    return null;
  }
}

// 预定义的路由映射
const MODULE_MAP: Record<string, string> = {
  chat: '/chat',
  phone: '/phone',
  camera: '/camera',
  voice: '/voice',
  life: '/life',
  work: '/work',
  study: '/study',
  language: '/language',
  library: '/library/smart',
  integrations: '/integrations',
  share: '/share',
  profile: '/profile',
  settings: '/profile',
  home: '/',
};

/**
 * Deep Link Hook
 * 在组件中使用，自动处理 Deep Link 导航
 */
export function useDeepLink() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // 处理来自 handle 路由的 Deep Link
  const handleDeepLink = useCallback((url: string) => {
    const result = DeepLinkService.resolve(url);
    if (!result) return;

    // 解析模块
    const moduleName = result.path.replace(/^\//, '').split('/')[0] || result.params.get('action') || '';
    const targetPath = MODULE_MAP[moduleName] || '/';

    // 构建查询参数
    const params = new URLSearchParams();
    result.params.forEach((value, key) => {
      params.set(key, value);
    });

    const queryString = params.toString();
    navigate(queryString ? `${targetPath}?${queryString}` : targetPath);
  }, [navigate]);

  // 启动时检查 Deep Link
  useEffect(() => {
    // 检查 handle 路由
    if (window.location.pathname === '/handle') {
      const data = searchParams.get('data');
      if (data) {
        handleDeepLink(data);
      }
    }

    // 检查自定义协议
    const initialLink = DeepLinkService.getInitialDeepLink();
    if (initialLink) {
      handleDeepLink(initialLink);
    }
  }, [searchParams, handleDeepLink]);

  // 监听来自 Service Worker 的消息
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'DEEP_LINK') {
        handleDeepLink(event.data.url);
      }
    };

    navigator.serviceWorker?.addEventListener('message', handleMessage);
    return () => {
      navigator.serviceWorker?.removeEventListener('message', handleMessage);
    };
  }, [handleDeepLink]);

  return { handleDeepLink };
}
