/**
 * 通知服务
 * 处理推送通知的注册、调度和管理
 */

export type NotificationType = 'schedule' | 'todo' | 'practice' | 'suggestion';

export interface NotificationOptions {
  title: string;
  body: string;
  type: NotificationType;
  icon?: string;
  url?: string;
  scheduledTime?: number; // timestamp
  actions?: Array<{ action: string; title: string }>;
}

export interface ScheduledNotification {
  id: string;
  options: NotificationOptions;
  timerId?: ReturnType<typeof setTimeout>;
}

const STORAGE_KEY = 'scheduled-notifications';

/**
 * 请求通知权限
 */
export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!('Notification' in window)) {
    return 'unsupported';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission === 'denied') {
    return 'denied';
  }

  const permission = await Notification.requestPermission();
  return permission;
}

/**
 * 获取当前通知权限状态
 */
export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * 注册 Service Worker 推送
 */
export async function registerPushNotifications(): Promise<boolean> {
  if (!('serviceWorker' in navigator)) return false;

  try {
    const registration = await navigator.serviceWorker.ready;

    // 检查是否支持推送
    if (!('pushManager' in registration)) return false;

    // 尝试订阅（实际应用中需要服务器 public key）
    // const subscription = await registration.pushManager.subscribe({
    //   userVisibleOnly: true,
    //   applicationServerKey: urlBase64ToUint8Array(publicKey),
    // });
    // 返回订阅信息给服务器保存

    return true;
  } catch (error) {
    console.error('Push registration failed:', error);
    return false;
  }
}

/**
 * 发送本地通知
 */
export function sendLocalNotification(options: NotificationOptions): void {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const notificationOptions: globalThis.NotificationOptions = {
    body: options.body,
    icon: options.icon || '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    vibrate: [200, 100, 200],
    data: {
      url: options.url || '/',
      type: options.type,
    },
    tag: `notification-${options.type}-${Date.now()}`,
  };

  if (options.actions) {
    notificationOptions.actions = options.actions.map((a) => ({
      action: a.action,
      title: a.title,
    }));
  }

  new Notification(options.title, notificationOptions);
}

/**
 * 调度定时通知
 */
export function scheduleNotification(options: NotificationOptions): string {
  const id = `notif-${Date.now()}-${Math.random().toString(36).substring(2)}`;

  if (!options.scheduledTime || options.scheduledTime <= Date.now()) {
    // 立即发送
    sendLocalNotification(options);
    return id;
  }

  const delay = options.scheduledTime - Date.now();

  // 设置定时器
  const timerId = setTimeout(() => {
    sendLocalNotification(options);
    removeScheduledNotification(id);
  }, delay);

  // 保存到存储
  saveScheduledNotification({ id, options, timerId });

  return id;
}

/**
 * 取消调度通知
 */
export function cancelScheduledNotification(id: string): void {
  const notifications = loadScheduledNotifications();
  const notification = notifications.find((n) => n.id === id);

  if (notification?.timerId) {
    clearTimeout(notification.timerId);
  }

  removeScheduledNotification(id);
}

/**
 * 创建日程提醒
 */
export function createScheduleReminder(title: string, eventTime: number, reminderMinutes: number = 15): string {
  return scheduleNotification({
    title: '📅 日程提醒',
    body: `${title} 将在 ${reminderMinutes} 分钟后开始`,
    type: 'schedule',
    scheduledTime: eventTime - reminderMinutes * 60 * 1000,
    url: '/life?tab=schedule',
  });
}

/**
 * 创建待办提醒
 */
export function createTodoReminder(title: string, dueTime?: number): string {
  return scheduleNotification({
    title: '✅ 待办提醒',
    body: title,
    type: 'todo',
    scheduledTime: dueTime,
    url: '/life?tab=todo',
  });
}

/**
 * 创建语言练习提醒（每日打卡）
 */
export function createPracticeReminder(language: string, time: string = '09:00'): string {
  // 计算下次提醒时间
  const now = new Date();
  const [hours, minutes] = time.split(':').map(Number);
  const target = new Date(now);
  target.setHours(hours, minutes, 0, 0);

  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }

  return scheduleNotification({
    title: `🌍 语言练习提醒`,
    body: `该练习${language}了！今天也要坚持哦 💪`,
    type: 'practice',
    scheduledTime: target.getTime(),
    url: '/language',
  });
}

/**
 * AI 主动建议通知
 */
export function sendAISuggestion(title: string, body: string, url: string = '/'): void {
  sendLocalNotification({
    title: `💡 ${title}`,
    body,
    type: 'suggestion',
    url,
  });
}

// ==================== 内部辅助方法 ====================

function loadScheduledNotifications(): ScheduledNotification[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data).map((item: Record<string, unknown>) => ({
      id: item.id as string,
      options: item.options as NotificationOptions,
    }));
  } catch {
    return [];
  }
}

function saveScheduledNotification(notification: ScheduledNotification): void {
  const notifications = loadScheduledNotifications();
  // 不保存 timerId（不可序列化）
  const toSave = { id: notification.id, options: notification.options };
  notifications.push(toSave as ScheduledNotification);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
}

function removeScheduledNotification(id: string): void {
  const notifications = loadScheduledNotifications().filter((n) => n.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
}

/**
 * 恢复调度通知（页面加载时调用）
 */
export function restoreScheduledNotifications(): void {
  const notifications = loadScheduledNotifications();
  const now = Date.now();

  notifications.forEach((notification) => {
    if (notification.options.scheduledTime && notification.options.scheduledTime > now) {
      const delay = notification.options.scheduledTime - now;
      const timerId = setTimeout(() => {
        sendLocalNotification(notification.options);
        removeScheduledNotification(notification.id);
      }, delay);

      // 更新存储中的 timerId（仅内存中）
      notification.timerId = timerId;
    } else {
      // 已过期的通知，直接移除
      removeScheduledNotification(notification.id);
    }
  });
}
