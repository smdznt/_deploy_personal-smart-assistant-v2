/**
 * AI 对话服务
 * 支持流式响应、模拟回复、上下文管理
 */

// ============ Types ============

export type ChatMode = 'general' | 'language' | 'life' | 'work' | 'study';
export type ChatLevel = 'beginner' | 'intermediate' | 'advanced';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  corrections?: GrammarCorrection[];
  isStreaming?: boolean;
}

export interface GrammarCorrection {
  original: string;
  corrected: string;
  explanation: string;
  position: number;
}

export interface ChatSession {
  id: string;
  mode: ChatMode;
  language?: string;
  scenario?: string;
  level?: ChatLevel;
  systemPrompt?: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  title: string;
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onComplete: (fullContent: string) => void;
  onError: (error: Error) => void;
  onCorrection?: (corrections: GrammarCorrection[]) => void;
}

export interface AIServiceConfig {
  apiEndpoint: string;
  mockMode: boolean;
  defaultModel: string;
  maxRetries: number;
  retryDelay: number;
}

// ============ Config ============

const DEFAULT_CONFIG: AIServiceConfig = {
  apiEndpoint: '/api/chat',
  mockMode: true,
  defaultModel: 'gpt-4',
  maxRetries: 3,
  retryDelay: 1000,
};

// ============ Mock AI Responses ============

const mockResponses: Record<ChatMode, Record<string, string[]>> = {
  general: {
    default: [
      "这是一个很好的问题！让我来为你详细分析一下。\n\n首先，我需要从几个角度来思考这个问题：\n\n1. **基本概念** — 理解问题的核心\n2. **实际应用** — 如何在现实生活中运用\n3. **深入分析** — 探讨更深层次的关联\n\n希望这个分析对你有帮助！如果你有更多疑问，随时可以继续问我。",
      "我理解你的问题。这是一个涉及多个方面的话题。\n\n> 知识的力量在于应用\n\n让我分几个方面来回答：\n\n- **理论基础**：每个领域都有其核心理论框架\n- **实践方法**：理论需要结合实际来落地\n- **常见误区**：很多人在这点上容易犯错误\n\n你觉得哪个方面最感兴趣？我可以进一步展开讨论。",
      "好问题！这个话题很有趣。\n\n```\n// 简单来说\nconst answer = {\n  key: \"核心观点\",\n  details: \"深入分析\",\n  conclusion: \"总结建议\"\n};\n```\n\n从本质上讲，这个问题需要从多个维度来理解。我建议你可以：\n\n1. 先了解基础概念\n2. 找一些实际案例来学习\n3. 动手实践加深理解\n\n需要我帮你制定一个学习计划吗？",
    ],
  },
  language: {
    default: [
      "Great question! Let me help you practice.\n\nHere's a useful expression:\n- **\"How do you do?\"** — A formal greeting\n- **\"What's up?\"** — An informal greeting\n\nTry using one of these in a sentence, and I'll help you refine it! 🌟",
      "That's a good attempt! Let me give you some feedback.\n\nYour sentence structure is mostly correct. Here's a tip:\n\n> When talking about past experiences, we often use the present perfect tense.\n\n**Example:**\n- ✅ \"I have visited Paris twice.\"\n- ❌ \"I visited Paris twice.\" (when talking about life experience)\n\nKeep practicing! Your progress is impressive. 💪",
      "Excellent! You're making great progress.\n\nLet's learn some new vocabulary related to our topic:\n\n| Word | Meaning | Example |\n|------|---------|--------|\n| **Delicious** | 美味的 | The food was delicious. |\n| **Affordable** | 价格合理的 | This restaurant is affordable. |\n| **Recommend** | 推荐 | I recommend this dish. |\n\nNow try to make a sentence using one of these words! 📚",
    ],
  },
  life: {
    default: [
      "好的！关于生活方面的问题，我来帮你分析一下。\n\n🏠 **建议方案：**\n\n1. **制定计划** — 先把目标拆分成小步骤\n2. **设定时间** — 给每个步骤安排具体时间\n3. **逐步执行** — 从最简单的一步开始\n4. **定期回顾** — 每周检查一次进度\n\n你觉得这个方案可行吗？或者你有其他想法？",
      "生活小助手来啦！让我给你一些实用的建议：\n\n📋 **每日清单模板：**\n\n- [ ] 早起喝一杯温水\n- [ ] 30分钟运动\n- [ ] 阅读20页书\n- [ ] 整理房间15分钟\n- [ ] 记录今天的支出\n\n> 好的习惯是成功的一半！\n\n需要我帮你定制一个更适合你的日程安排吗？",
    ],
  },
  work: {
    default: [
      "好的，让我来帮你处理工作方面的问题。\n\n📊 **分析如下：**\n\n**1. 任务优先级**\n- 🔴 紧急且重要：立即处理\n- 🟡 重要不紧急：安排时间处理\n- 🔵 紧急不重要：委托他人\n- ⚪ 不重要不紧急：暂时搁置\n\n**2. 建议工具**\n- 使用番茄工作法管理时间\n- 利用看板追踪任务进度\n- 每天结束前做5分钟复盘\n\n需要我帮你写具体的方案或者邮件吗？",
      "让我来帮你高效地完成这项工作。\n\n✍️ **草拟方案：**\n\n```\n项目计划：\n├── 第一阶段：需求分析 (3天)\n├── 第二阶段：方案设计 (5天)\n├── 第三阶段：开发实现 (10天)\n├── 第四阶段：测试优化 (5天)\n└── 第五阶段：交付上线 (2天)\n```\n\n**关键里程碑：**\n- 本周完成需求文档\n- 下周完成原型设计\n- 月底前完成开发\n\n要我帮你细化哪个阶段的具体任务？",
    ],
  },
  study: {
    default: [
      "学习问题我来帮你解答！\n\n📖 **知识点解析：**\n\n**核心概念：**\n这个概念可以从以下几个方面理解：\n\n1. **定义** — 最基本的概念描述\n2. **原理** — 背后的逻辑和机制\n3. **应用** — 在实际中如何使用\n4. **关联** — 与其他知识的联系\n\n💡 **记忆技巧：**\n尝试用自己的话来复述，这比死记硬背效果好10倍。\n\n**练习题：**\n试着回答这个问题来检验理解程度。需要我给出具体的练习题吗？",
      "好问题！让我们一起深入探讨。\n\n🧠 **思维导图：**\n\n```\n核心主题\n├── 分支1: 基础理论\n│   ├── 概念A\n│   └── 概念B\n├── 分支2: 实际应用\n│   ├── 案例1\n│   └── 案例2\n└── 分支3: 进阶内容\n    ├── 深入探讨\n    └── 前沿发展\n```\n\n**学习方法建议：**\n- 费曼技巧：尝试向别人解释这个概念\n- 间隔重复：利用遗忘曲线安排复习\n- 主动回忆：合上书本后回忆要点\n\n想要我针对某个分支展开讲解吗？",
    ],
  },
};

// Grammar corrections for language mode
const mockCorrections: GrammarCorrection[] = [
  { original: 'goed', corrected: 'went', explanation: '"Go" is an irregular verb. The past tense of "go" is "went", not "goed".', position: 0 },
  { original: 'more better', corrected: 'better', explanation: '"Better" is already comparative. Don\'t add "more" before it.', position: 0 },
  { original: 'he don\'t', corrected: 'he doesn\'t', explanation: 'With third person singular (he/she/it), use "doesn\'t" instead of "don\'t".', position: 0 },
  { original: 'I am agree', corrected: 'I agree', explanation: '"Agree" is a regular verb, not used with "am". Say "I agree" directly.', position: 0 },
];

// ============ Utility Functions ============

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ============ Mock Stream Implementation ============

async function mockStreamResponse(
  messages: ChatMessage[],
  mode: ChatMode,
  language: string | undefined,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const userMessage = messages[messages.length - 1]?.content || '';
  const modeResponses = mockResponses[mode] || mockResponses.general;
  const responses = modeResponses.default;

  // Select a response
  let response = getRandomItem(responses);

  // Check for grammar corrections in language mode
  const corrections: GrammarCorrection[] = [];
  if (mode === 'language' && messages.filter(m => m.role === 'user').length % 3 === 0) {
    const correction = getRandomItem(mockCorrections);
    corrections.push(correction);
    response += `\n\n---\n📝 **Grammar Note:**\n- ❌ "${correction.original}" → ✅ "${correction.corrected}"\n- 💡 ${correction.explanation}`;
  }

  // Simulate typing delay
  const words = response.split('');
  let accumulated = '';

  for (let i = 0; i < words.length; i++) {
    if (signal?.aborted) {
      callbacks.onComplete(accumulated);
      return;
    }

    accumulated += words[i];
    callbacks.onToken(words[i]);

    // Variable speed for more natural feel
    const delay = words[i] === '\n' ? 30 : Math.random() * 15 + 5;
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  if (corrections.length > 0 && callbacks.onCorrection) {
    callbacks.onCorrection(corrections);
  }

  callbacks.onComplete(accumulated);
}

// ============ Real API Stream (for future use) ============

async function realStreamResponse(
  messages: ChatMessage[],
  config: AIServiceConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  try {
    const response = await fetch(config.apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        model: config.defaultModel,
        stream: true,
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let accumulated = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(line => line.startsWith('data: '));

      for (const line of lines) {
        const data = line.slice(6);
        if (data === '[DONE]') {
          callbacks.onComplete(accumulated);
          return;
        }

        try {
          const parsed = JSON.parse(data);
          if (parsed.content) {
            accumulated += parsed.content;
            callbacks.onToken(parsed.content);
          }
        } catch {
          // Skip malformed data
        }
      }
    }

    callbacks.onComplete(accumulated);
  } catch (error) {
    if ((error as Error).name === 'AbortError') {
      callbacks.onComplete('');
      return;
    }
    callbacks.onError(error as Error);
  }
}

// ============ Main AI Service ============

class AIService {
  private config: AIServiceConfig;

  constructor(config: Partial<AIServiceConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async streamChat(
    messages: ChatMessage[],
    mode: ChatMode = 'general',
    language?: string,
    callbacks: StreamCallbacks = {
      onToken: () => {},
      onComplete: () => {},
      onError: () => {},
    },
    signal?: AbortSignal
  ): Promise<void> {
    if (this.config.mockMode) {
      await mockStreamResponse(messages, mode, language, callbacks, signal);
    } else {
      await realStreamResponse(messages, this.config, callbacks, signal);
    }
  }

  setMockMode(enabled: boolean): void {
    this.config.mockMode = enabled;
  }

  getConfig(): AIServiceConfig {
    return { ...this.config };
  }

  updateConfig(config: Partial<AIServiceConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

// Singleton instance
export const aiService = new AIService();

// ============ System Prompts ============

export const systemPrompts: Record<ChatMode, string> = {
  general: 'You are a helpful, friendly AI assistant. Provide clear, well-structured answers.',
  language: 'You are a language practice partner. Help the user practice their target language. Correct grammar mistakes gently and explain the corrections.',
  life: 'You are a life assistant. Help with daily tasks, planning, health, cooking, shopping, and lifestyle topics.',
  work: 'You are a work productivity assistant. Help with writing, analysis, project management, emails, and professional tasks.',
  study: 'You are a study tutor. Explain concepts clearly, provide examples, and help the user learn effectively.',
};

// ============ LocalStorage Persistence ============

const STORAGE_KEY = 'smart-assistant-chat-sessions';

export function loadSessions(): ChatSession[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ChatSession[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Storage full or unavailable
  }
}

export function createSession(
  mode: ChatMode,
  options: {
    language?: string;
    scenario?: string;
    level?: ChatLevel;
    systemPrompt?: string;
    initialMessage?: string;
  } = {}
): ChatSession {
  return {
    id: generateId(),
    mode,
    language: options.language,
    scenario: options.scenario,
    level: options.level,
    systemPrompt: options.systemPrompt || systemPrompts[mode],
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    title: options.initialMessage?.slice(0, 30) || 'New Chat',
  };
}

// ============ Speech API Helpers ============

export function speakText(text: string, lang: string = 'en'): void {
  if (!window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export { generateId };
