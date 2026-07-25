import { useState, useEffect, useCallback, useRef } from 'react';

/** 剪贴板内容类型 */
export type ClipboardContentType =
  | 'url'
  | 'phone'
  | 'address'
  | 'tracking'
  | 'currency'
  | 'foreignText'
  | 'code'
  | 'email'
  | 'text';

/** 剪贴板智能操作 */
export interface ClipboardAction {
  label: string;
  icon: string;
  type: string;
  value: string;
}

/** 剪贴板检测结果 */
export interface ClipboardDetection {
  content: string;
  contentType: ClipboardContentType;
  actions: ClipboardAction[];
}

/**
 * 剪贴板监控 Hook
 * 监听剪贴板变化，智能识别内容类型
 */
export function useClipboardMonitor() {
  const [detection, setDetection] = useState<ClipboardDetection | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const lastContentRef = useRef<string>('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoHideRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 内容类型检测规则
  const detectContent = useCallback((text: string): ClipboardDetection => {
    const trimmed = text.trim();

    // URL 检测
    if (/^https?:\/\/[^\s]+$/i.test(trimmed) || /^www\.[^\s]+$/i.test(trimmed)) {
      return {
        content: trimmed,
        contentType: 'url',
        actions: [
          { label: 'clipboard.actions.open', icon: '🔗', type: 'open', value: trimmed },
          { label: 'clipboard.actions.summarize', icon: '📝', type: 'summarize', value: trimmed },
          { label: 'clipboard.actions.translate', icon: '🌐', type: 'translate', value: trimmed },
        ],
      };
    }

    // 电话号码检测（支持国际格式）
    if (/^[\+]?[\d\s\-\(\)]{7,20}$/.test(trimmed) && /\d{5,}/.test(trimmed.replace(/\D/g, ''))) {
      const phone = trimmed.replace(/[\s\-\(\)]/g, '');
      return {
        content: trimmed,
        contentType: 'phone',
        actions: [
          { label: 'clipboard.actions.call', icon: '📞', type: 'call', value: phone },
          { label: 'clipboard.actions.save', icon: '💾', type: 'save-contact', value: phone },
          { label: 'clipboard.actions.copy', icon: '📋', type: 'copy', value: phone },
        ],
      };
    }

    // 邮箱检测
    if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(trimmed)) {
      return {
        content: trimmed,
        contentType: 'email',
        actions: [
          { label: 'clipboard.actions.open', icon: '📧', type: 'email', value: trimmed },
          { label: 'clipboard.actions.save', icon: '💾', type: 'save-contact', value: trimmed },
          { label: 'clipboard.actions.copy', icon: '📋', type: 'copy', value: trimmed },
        ],
      };
    }

    // 地址检测（中文地址特征）
    if (/(省|市|区|县|镇|乡|村|路|街|号|弄|栋|幢|室)/.test(trimmed) && trimmed.length > 6) {
      return {
        content: trimmed,
        contentType: 'address',
        actions: [
          { label: 'clipboard.actions.navigate', icon: '🗺️', type: 'navigate', value: trimmed },
          { label: 'clipboard.actions.search', icon: '🔍', type: 'search', value: trimmed },
          { label: 'clipboard.actions.copy', icon: '📋', type: 'copy', value: trimmed },
        ],
      };
    }

    // 快递单号检测（SF/YT/ZN 等开头 + 数字）
    if (/^(SF|YT|ZT|YD|JD|DB|EMS|JDV|JDN)\d{10,}/i.test(trimmed) || /^\d{12,20}$/.test(trimmed)) {
      return {
        content: trimmed,
        contentType: 'tracking',
        actions: [
          { label: 'clipboard.actions.search', icon: '📦', type: 'track', value: trimmed },
          { label: 'clipboard.actions.copy', icon: '📋', type: 'copy', value: trimmed },
        ],
      };
    }

    // 外币金额检测
    if (/^[\$€£¥₽][\d,.]+$/.test(trimmed) || /^[\d,.]+\s*(USD|EUR|GBP|JPY|RUB)$/i.test(trimmed)) {
      return {
        content: trimmed,
        contentType: 'currency',
        actions: [
          { label: 'clipboard.actions.translate', icon: '💱', type: 'convert-currency', value: trimmed },
          { label: 'clipboard.actions.copy', icon: '📋', type: 'copy', value: trimmed },
        ],
      };
    }

    // 代码片段检测
    if (
      /[{};=<>]/.test(trimmed) &&
      (/^(function|const|let|var|import|export|class|def|public|private|if|for|while|return)\b/.test(trimmed.trim()) ||
        trimmed.includes('()') ||
        trimmed.includes('{}'))
    ) {
      return {
        content: trimmed,
        contentType: 'code',
        actions: [
          { label: 'clipboard.actions.summarize', icon: '💡', type: 'explain-code', value: trimmed },
          { label: 'clipboard.actions.copy', icon: '📋', type: 'copy', value: trimmed },
        ],
      };
    }

    // 外文文本检测（包含非中文字符且长度适中）
    if (/[\u3040-\u309F\u30A0-\u30FF\u1100-\u11FF\uAC00-\uD7AF\u0400-\u04FF\u0600-\u06FF]/.test(trimmed) && trimmed.length > 3) {
      return {
        content: trimmed,
        contentType: 'foreignText',
        actions: [
          { label: 'clipboard.actions.translate', icon: '🌐', type: 'translate', value: trimmed },
          { label: 'clipboard.actions.search', icon: '🔍', type: 'search', value: trimmed },
          { label: 'clipboard.actions.copy', icon: '📋', type: 'copy', value: trimmed },
        ],
      };
    }

    // 默认文本
    return {
      content: trimmed,
      contentType: 'text',
      actions: [
        { label: 'clipboard.actions.search', icon: '🔍', type: 'search', value: trimmed },
        { label: 'clipboard.actions.summarize', icon: '📝', type: 'summarize', value: trimmed },
        { label: 'clipboard.actions.translate', icon: '🌐', type: 'translate', value: trimmed },
      ],
    };
  }, []);

  // 检查剪贴板内容
  const checkClipboard = useCallback(async () => {
    if (!navigator.clipboard || !navigator.clipboard.readText) return;

    try {
      const text = await navigator.clipboard.readText();
      if (!text || text === lastContentRef.current || text.length < 2) return;

      lastContentRef.current = text;
      const result = detectContent(text);
      setDetection(result);
      setIsVisible(true);

      // 3秒后自动隐藏
      if (autoHideRef.current) clearTimeout(autoHideRef.current);
      autoHideRef.current = setTimeout(() => {
        setIsVisible(false);
      }, 5000);
    } catch {
      // 权限不足或不可用，静默忽略
    }
  }, [detectContent]);

  // 启动/停止监控
  const startMonitoring = useCallback(() => {
    if (intervalRef.current) return;
    // 每 2 秒检查一次剪贴板
    intervalRef.current = setInterval(checkClipboard, 2000);
  }, [checkClipboard]);

  const stopMonitoring = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // 手动隐藏
  const hideDetection = useCallback(() => {
    setIsVisible(false);
    if (autoHideRef.current) clearTimeout(autoHideRef.current);
  }, []);

  // 清理
  useEffect(() => {
    return () => {
      stopMonitoring();
      if (autoHideRef.current) clearTimeout(autoHideRef.current);
    };
  }, [stopMonitoring]);

  return {
    detection,
    isVisible,
    startMonitoring,
    stopMonitoring,
    hideDetection,
    checkClipboard,
  };
}
