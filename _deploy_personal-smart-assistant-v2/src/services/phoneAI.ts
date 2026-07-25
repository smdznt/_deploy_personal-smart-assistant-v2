/**
 * Phone AI Service
 * Handles speech recognition, speech synthesis, and AI conversation simulation
 */

export interface PhoneScenario {
  id: string;
  name: string;
  icon: string;
  desc: string;
}

export interface AIRole {
  id: string;
  name: string;
  avatar: string;
  voice: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: number;
  lang: string;
}

export interface CallHistoryItem {
  id: string;
  scenario: string;
  role: string;
  language: string;
  duration: number;
  messages: ChatMessage[];
  scores?: {
    fluency: number;
    vocabulary: number;
    grammar: number;
    overall: number;
  };
  corrections: { original: string; corrected: string; explanation: string }[];
  createdAt: number;
}

export const phoneScenarios: PhoneScenario[] = [
  { id: 'restaurant', name: 'phone.scenarios.restaurant', icon: '🍽️', desc: '模拟打电话预约餐厅座位' },
  { id: 'directions', name: 'phone.scenarios.directions', icon: '🗺️', desc: '打电话向陌生人问路' },
  { id: 'business', name: 'phone.scenarios.business', icon: '💼', desc: '模拟商务合作电话' },
  { id: 'customer', name: 'phone.scenarios.customer', icon: '📞', desc: '模拟拨打客服电话投诉/咨询' },
  { id: 'hotel', name: 'phone.scenarios.hotel', icon: '🏨', desc: '打电话预订酒店房间' },
  { id: 'doctor', name: 'phone.scenarios.doctor', icon: '🏥', desc: '打电话到医院预约挂号' },
  { id: 'bank', name: 'phone.scenarios.bank', icon: '🏦', desc: '打电话咨询银行业务' },
  { id: 'free', name: 'phone.scenarios.free', icon: '💬', desc: '自由主题电话对话' },
];

export const aiRoles: AIRole[] = [
  { id: 'friend', name: 'phone.roles.friend', avatar: '😊', voice: 'friendly' },
  { id: 'receptionist', name: 'phone.roles.receptionist', avatar: '💁', voice: 'professional' },
  { id: 'colleague', name: 'phone.roles.colleague', avatar: '👔', voice: 'neutral' },
  { id: 'stranger', name: 'phone.roles.stranger', avatar: '🤷', voice: 'neutral' },
];

/** Language code to BCP-47 tag mapping for Speech Recognition / Synthesis */
const langTagMap: Record<string, string> = {
  zh: 'zh-CN',
  en: 'en-US',
  ja: 'ja-JP',
  ko: 'ko-KR',
  fr: 'fr-FR',
  es: 'es-ES',
  de: 'de-DE',
  ru: 'ru-RU',
  ar: 'ar-SA',
  pt: 'pt-BR',
};

export function getLangTag(code: string): string {
  return langTagMap[code] || code;
}

/** Check if browser supports Web Speech API */
export function checkSpeechSupport(): { recognition: boolean; synthesis: boolean } {
  const recognition = !!(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
  const synthesis = 'speechSynthesis' in window;
  return { recognition, synthesis };
}

/** Mock AI response generator based on scenario and language */
function getMockResponses(scenario: string, lang: string): string[] {
  const responses: Record<string, Record<string, string[]>> = {
    restaurant: {
      en: [
        "Hello! Welcome to The Garden Restaurant. How can I help you today?",
        "Sure! For how many people would you like to reserve a table?",
        "What time would you prefer? We have availability at 6 PM, 7 PM, and 8 PM.",
        "Great! And may I have your name for the reservation?",
        "Perfect! Your table is reserved. Is there anything else you'd like?",
        "Thank you! We look forward to seeing you. Have a great day!",
      ],
      zh: [
        "您好！欢迎致电花园餐厅，请问有什么可以帮您？",
        "好的！请问您需要预约几位呢？",
        "请问您希望什么时间？我们晚上6点、7点和8点都有位置。",
        "好的！请问怎么称呼您？",
        "好的，已经为您预约好了。还有其他需要吗？",
        "感谢您选择我们，期待您的光临！祝您有美好的一天！",
      ],
      ja: [
        "こんにちは！ガーデンレストランへようこそ。ご用件は何でしょうか？",
        "かしこまりました。何名様でご予約ですか？",
        "お時間は何時をご希望ですか？6時、7時、8時が空いております。",
        "ありがとうございます。お名前を頂戴できますか？",
        "ご予約を承りました。他にご希望はございますか？",
        "ありがとうございます。お待ちしております！",
      ],
      ko: [
        "안녕하세요! 가든 레스토랑입니다. 무엇을 도와드릴까요?",
        "네! 몇 분으로 예약해 드릴까요?",
        "몇 시를 원하시나요? 6시, 7시, 8시에 자리가 있습니다.",
        "좋아요! 예약명을 알려주시겠어요?",
        "예약이 완료되었습니다. 다른 필요하신 게 있나요?",
        "감사합니다! 기대하겠습니다!",
      ],
      fr: [
        "Bonjour ! Bienvenue au Jardin Restaurant. Comment puis-je vous aider ?",
        "Bien sûr ! Pour combien de personnes souhaitez-vous réserver ?",
        "À quelle heure ? Nous avons des disponibilités à 18h, 19h et 20h.",
        "Parfait ! Puis-je avoir votre nom pour la réservation ?",
        "C'est noté ! Votre table est réservée. Autre chose ?",
        "Merci ! Nous avons hâte de vous accueillir. Bonne journée !",
      ],
      es: [
        "¡Hola! Bienvenido al Restaurante El Jardín. ¿En qué puedo ayudarle?",
        "¡Claro! ¿Para cuántas personas desea reservar?",
        "¿A qué hora prefiere? Tenemos disponibilidad a las 18, 19 y 20 horas.",
        "¡Perfecto! ¿Puedo tener su nombre para la reserva?",
        "¡Listo! Su mesa está reservada. ¿Algo más?",
        "¡Gracias! Le esperamos. ¡Que tenga un buen día!",
      ],
      de: [
        "Hallo! Willkommen im Garten Restaurant. Wie kann ich Ihnen helfen?",
        "Gerne! Für wie viele Personen möchten Sie reservieren?",
        "Um welche Uhrzeit? Wir haben Plätze um 18, 19 und 20 Uhr frei.",
        "Perfekt! Darf ich Ihren Namen für die Reservierung haben?",
        "Alles klar! Ihr Tisch ist reserviert. Noch etwas?",
        "Vielen Dank! Wir freuen uns auf Ihren Besuch!",
      ],
      ru: [
        "Здравствуйте! Добро пожаловать в ресторан «Сад». Чем могу помочь?",
        "Конечно! На сколько человек забронировать столик?",
        "На какое время? У нас есть места на 18, 19 и 20 часов.",
        "Отлично! Могу я узнать ваше имя для брони?",
        "Столик забронирован. Что-нибудь ещё?",
        "Спасибо! Ждём вас! Хорошего дня!",
      ],
      ar: [
        "مرحباً! أهلاً بكم في مطعم الحديقة. كيف يمكنني مساعدتكم؟",
        "بالتأكيد! لعدد كم شخص تريد الحجز؟",
        "في أي وقت تفضل؟ لدينا مقاعد في الساعة 6 و 7 و 8 مساءً.",
        "ممتاز! هل يمكنني الحصول على اسمك للحجز؟",
        "تم الحجز! هل تحتاج شيئاً آخر؟",
        "شكراً لك! نتطلع لرؤيتك!",
      ],
      pt: [
        "Olá! Bem-vindo ao Restaurante Jardim. Como posso ajudá-lo?",
        "Claro! Para quantas pessoas deseja reservar?",
        "A que horas? Temos disponibilidade às 18h, 19h e 20h.",
        "Perfeito! Posso ter seu nome para a reserva?",
        "Reserva confirmada! Algo mais?",
        "Obrigado! Aguardamos sua visita!",
      ],
    },
    directions: {
      en: [
        "Hi there! Can I help you with something?",
        "Oh sure! The train station is on Main Street. Go straight for two blocks, then turn left.",
        "It's about a 10-minute walk. You'll see it on your right.",
        "Yes, you can also take Bus 42 from here. The stop is right across the street.",
        "No problem! Is there anything else you need?",
        "You're welcome! Have a good day!",
      ],
      zh: [
        "你好！需要帮忙吗？",
        "哦，火车站就在主街上。直走两个路口然后左转。",
        "大概走十分钟就到了，你会在右边看到它。",
        "你也可以坐42路公交车，车站就在对面。",
        "没问题！还有其他需要帮忙的吗？",
        "不客气！祝你有美好的一天！",
      ],
    },
    business: {
      en: [
        "Good morning! This is ABC Company. How may I assist you?",
        "I'd like to schedule a meeting to discuss our partnership proposal.",
        "How about next Tuesday at 10 AM? Would that work for you?",
        "Great, I'll send a calendar invite. Do you need any documents prepared?",
        "Perfect. Looking forward to our collaboration.",
        "Thank you! Have a productive day!",
      ],
      zh: [
        "早上好！这里是ABC公司，请问有什么可以帮您？",
        "我想安排一个会议讨论合作方案。",
        "下周二上午10点可以吗？",
        "好的，我会发日历邀请。需要准备什么文件吗？",
        "很好，期待我们的合作。",
        "谢谢！祝您工作顺利！",
      ],
    },
    customer: {
      en: [
        "Thank you for calling customer service. My name is Alex. How can I help?",
        "I'm sorry to hear that. Let me look into this for you right away.",
        "I understand your frustration. We'll make this right.",
        "I've processed your request. You should receive a confirmation email shortly.",
        "Is there anything else I can help you with today?",
        "Thank you for your patience. We appreciate your business!",
      ],
      zh: [
        "感谢致电客服中心，我是Alex，请问有什么可以帮您？",
        "很抱歉听到这个情况，让我马上为您处理。",
        "我理解您的心情，我们会尽快解决。",
        "已经为您处理好了，您会收到一封确认邮件。",
        "请问还有其他可以帮到您的吗？",
        "感谢您的耐心等待，祝您生活愉快！",
      ],
    },
    hotel: {
      en: [
        "Good afternoon! Grand Hotel, how may I help you?",
        "Certainly! We have rooms available. What dates are you looking at?",
        "We have standard rooms at $120 per night and suites at $250 per night.",
        "Yes, breakfast is included. Would you like a room with a view?",
        "Great! May I have your name and a credit card to hold the reservation?",
        "Your reservation is confirmed. Check-in is at 3 PM. See you soon!",
      ],
      zh: [
        "下午好！格兰酒店，请问有什么可以帮您？",
        "好的！我们有房间可用。请问您住哪几天？",
        "标准间每晚120美元，套房每晚250美元。",
        "含早餐。需要景观房吗？",
        "好的！请提供您的姓名和信用卡号来保留预订。",
        "预订已确认。入住时间是下午3点，期待您的到来！",
      ],
    },
    doctor: {
      en: [
        "Hello! City Hospital outpatient office. How can I help you?",
        "Sure! Which department would you like to register for?",
        "Dr. Wang has available slots tomorrow morning at 9 and 10 AM.",
        "May I have your name and insurance information?",
        "Your appointment is confirmed. Please arrive 15 minutes early.",
        "No problem. If you need to cancel, please call us before 8 AM. Take care!",
      ],
      zh: [
        "您好！市医院门诊办公室，请问有什么可以帮您？",
        "好的！请问您要挂哪个科？",
        "王医生明天上午9点和10点有号。",
        "请问您的姓名和医保信息？",
        "预约已确认。请提前15分钟到达。",
        "好的。如需取消请在早上8点前联系我们。祝您健康！",
      ],
    },
    bank: {
      en: [
        "Welcome to National Bank. How may I assist you today?",
        "Of course! What type of account are you interested in?",
        "Our savings account offers 2.5% annual interest with no minimum balance.",
        "You'll need your ID, proof of address, and a minimum deposit of $50.",
        "You can visit any branch or apply online through our website.",
        "Is there anything else I can help you with?",
      ],
      zh: [
        "欢迎致电国家银行，请问有什么可以帮您？",
        "好的！您对哪种账户感兴趣？",
        "我们的储蓄账户年利率2.5%，无最低余额要求。",
        "您需要身份证、地址证明和50美元最低存款。",
        "您可以到任何网点办理，也可以在官网在线申请。",
        "请问还有其他问题吗？",
      ],
    },
    free: {
      en: [
        "Hey! How's it going? Nice to hear from you!",
        "That's interesting! Tell me more about that.",
        "Oh really? I had no idea! What happened next?",
        "That sounds great! I'd love to hear more.",
        "Haha, that's funny! So what do you think?",
        "Well, it was great talking to you! Let's catch up again soon!",
      ],
      zh: [
        "嘿！最近怎么样？很高兴接到你电话！",
        "真有意思！跟我多说说。",
        "哦真的吗？我都不知道！后来呢？",
        "听起来不错！我想了解更多。",
        "哈哈，太有趣了！你怎么看？",
        "和你聊天真开心！下次再聊！",
      ],
    },
  };

  const scenarioResponses = responses[scenario] || responses.free;
  return scenarioResponses[lang] || scenarioResponses.en || responses.free.en;
}

let responseIndex = 0;

export function getAIResponse(scenario: string, lang: string): string {
  const pool = getMockResponses(scenario, lang);
  const response = pool[responseIndex % pool.length];
  responseIndex++;
  return response;
}

export function resetResponseIndex(): void {
  responseIndex = 0;
}

/** Simulate generating corrections for language practice */
export function generateCorrections(
  messages: ChatMessage[],
  lang: string
): { original: string; corrected: string; explanation: string }[] {
  const userMessages = messages.filter((m) => m.sender === 'user');
  const corrections: { original: string; corrected: string; explanation: string }[] = [];

  // Simple mock corrections based on common patterns
  const commonCorrections: Record<string, { pattern: RegExp; fix: string; explain: string }[]> = {
    en: [
      { pattern: /\bi am go\b/i, fix: 'I am going', explain: 'Use present continuous: "I am going" instead of "I am go"' },
      { pattern: /\bhe don't\b/i, fix: "he doesn't", explain: 'Third person singular: "he doesn\'t" instead of "he don\'t"' },
      { pattern: /\bmore better\b/i, fix: 'better', explain: '"Better" is already comparative, no need for "more"' },
    ],
    zh: [
      { pattern: /我昨天去.*了了/, fix: '', explain: '重复了"了"字' },
    ],
  };

  const langCorrections = commonCorrections[lang] || [];

  for (const msg of userMessages) {
    for (const rule of langCorrections) {
      if (rule.pattern.test(msg.text)) {
        corrections.push({
          original: msg.text,
          corrected: msg.text.replace(rule.pattern, rule.fix),
          explanation: rule.explain,
        });
      }
    }
  }

  return corrections;
}

/** Generate mock scores */
export function generateScores(messages: ChatMessage[]): {
  fluency: number;
  vocabulary: number;
  grammar: number;
  overall: number;
} {
  const userMsgs = messages.filter((m) => m.sender === 'user');
  const totalWords = userMsgs.reduce((acc, m) => acc + m.text.split(/\s+/).length, 0);

  // Simple scoring based on message count and length
  const fluency = Math.min(95, 50 + userMsgs.length * 8 + Math.floor(Math.random() * 15));
  const vocabulary = Math.min(95, 45 + Math.min(totalWords, 100) * 0.4 + Math.floor(Math.random() * 10));
  const grammar = Math.min(98, 55 + userMsgs.length * 5 + Math.floor(Math.random() * 20));
  const overall = Math.round((fluency + vocabulary + grammar) / 3);

  return { fluency, vocabulary, grammar, overall };
}

/** Load call history from localStorage */
export function loadCallHistory(): CallHistoryItem[] {
  try {
    const data = localStorage.getItem('phone_call_history');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/** Save call history to localStorage */
export function saveCallHistory(history: CallHistoryItem[]): void {
  try {
    localStorage.setItem('phone_call_history', JSON.stringify(history));
  } catch {
    // Silently fail if storage is full
  }
}

/** Delete a call history item */
export function deleteCallHistoryItem(id: string): void {
  const history = loadCallHistory();
  const filtered = history.filter((item) => item.id !== id);
  saveCallHistory(filtered);
}

/** Clear all call history */
export function clearCallHistory(): void {
  localStorage.removeItem('phone_call_history');
}

export default {
  checkSpeechSupport,
  getAIResponse,
  resetResponseIndex,
  generateCorrections,
  generateScores,
  loadCallHistory,
  saveCallHistory,
  deleteCallHistoryItem,
  clearCallHistory,
  phoneScenarios,
  aiRoles,
  getLangTag,
};
