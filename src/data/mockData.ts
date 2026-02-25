import type {
  Agent, Client, Conversation, Template,
  TagConfig, Notification, ActivityEntry, SLAConfig, AutoAssignRule
} from '../types';

export const mockAgents: Agent[] = [
  { id: 'a1', name: 'Алексей К.', initials: 'АК', color: '#6366f1', shiftStart: '09:00', shiftEnd: '18:00', isOnline: true, role: 'admin', email: 'alexey@prop.com', avgResponseTime: 4, totalClosed: 128, csatScore: 4.8 },
  { id: 'a2', name: 'Мария Т.', initials: 'МТ', color: '#ec4899', shiftStart: '12:00', shiftEnd: '21:00', isOnline: true, role: 'agent', email: 'maria@prop.com', avgResponseTime: 6, totalClosed: 95, csatScore: 4.9 },
  { id: 'a3', name: 'Дмитрий В.', initials: 'ДВ', color: '#f59e0b', shiftStart: '18:00', shiftEnd: '03:00', isOnline: false, role: 'agent', email: 'dmitry@prop.com', avgResponseTime: 8, totalClosed: 72, csatScore: 4.5 },
  { id: 'a4', name: 'Наталья С.', initials: 'НС', color: '#10b981', shiftStart: '06:00', shiftEnd: '15:00', isOnline: false, role: 'supervisor', email: 'natalia@prop.com', avgResponseTime: 5, totalClosed: 110, csatScore: 4.7 },
  { id: 'a5', name: 'Сергей П.', initials: 'СП', color: '#3b82f6', shiftStart: '15:00', shiftEnd: '00:00', isOnline: true, role: 'agent', email: 'sergey@prop.com', avgResponseTime: 7, totalClosed: 88, csatScore: 4.6 },
];

export const currentAgent = mockAgents[0];

export const mockTagConfigs: TagConfig[] = [
  { id: 't1', name: 'финансирование', color: '#6366f1' },
  { id: 't2', name: 'kyc', color: '#ec4899' },
  { id: 't3', name: 'challenge', color: '#f59e0b' },
  { id: 't4', name: 'выплата', color: '#ef4444' },
  { id: 't5', name: 'срочно', color: '#ef4444' },
  { id: 't6', name: 'технический', color: '#3b82f6' },
  { id: 't7', name: 'mt5', color: '#8b5cf6' },
  { id: 't8', name: 'правила', color: '#10b981' },
  { id: 't9', name: 'регистрация', color: '#06b6d4' },
  { id: 't10', name: 'пополнение', color: '#84cc16' },
];

export const mockTemplates: Template[] = [
  { id: 'tp1', name: 'Приветствие', content: 'Добрый день, {{имя}}! Меня зовут {{агент}}, я из команды поддержки. Чем могу помочь?', category: 'greeting', isPublic: true, createdByAgentId: 'a1', usageCount: 234, variables: ['имя', 'агент'] },
  { id: 'tp2', name: 'Проверяю аккаунт', content: 'Спасибо за обращение! Сейчас проверю информацию по вашему аккаунту, минуту пожалуйста.', category: 'general', isPublic: true, createdByAgentId: 'a1', usageCount: 189 },
  { id: 'tp3', name: 'KYC на проверке', content: 'Ваши документы приняты и находятся на проверке. Обычно это занимает 24-48 часов. Мы уведомим вас по email.', category: 'financial', isPublic: true, createdByAgentId: 'a2', usageCount: 156 },
  { id: 'tp4', name: 'Сброс пароля MT5', content: 'Ваши новые данные для входа в MT5 отправлены на email {{email}}. Проверьте папку спам если не видите письмо.', category: 'technical', isPublic: true, createdByAgentId: 'a5', usageCount: 98, variables: ['email'] },
  { id: 'tp5', name: 'Условия дродауна', content: 'Дневной дродаун рассчитывается от баланса на конец торгового дня, не от эквити. Максимальный дневной дродаун — 5% от начального баланса.', category: 'financial', isPublic: true, createdByAgentId: 'a1', usageCount: 145 },
  { id: 'tp6', name: 'Обработка 24-48ч', content: 'Ваш запрос принят! Обработка занимает 24-48 рабочих часов. Мы свяжемся с вами как только всё будет готово.', category: 'general', isPublic: true, createdByAgentId: 'a2', usageCount: 201 },
  { id: 'tp7', name: 'Вне рабочих часов', content: 'Спасибо за обращение! Сейчас нерабочее время (пн-пт 9:00-21:00 UTC). Мы ответим вам в ближайшее рабочее время.', category: 'general', isPublic: true, createdByAgentId: 'a1', usageCount: 67 },
  { id: 'tp8', name: 'Запрос ID', content: 'Для уточнения информации, пожалуйста, укажите ваш Trading ID или email от личного кабинета.', category: 'general', isPublic: true, createdByAgentId: 'a3', usageCount: 112 },
];

export const mockSLAConfig: SLAConfig = {
  firstResponseMinutes: 30,
  resolutionHours: 24,
};

export const mockAutoAssignRules: AutoAssignRule[] = [
  { id: 'r1', platform: 'telegram', agentId: 'a1' },
  { id: 'r2', platform: 'instagram', agentId: 'a2' },
  { id: 'r3', tags: ['срочно'], agentId: 'a4' },
];

const now = new Date();
const m = (minutesAgo: number) => new Date(now.getTime() - minutesAgo * 60 * 1000);
const h = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
const d = (daysAgo: number) => new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

export const mockClients: Client[] = [
  { id: 'cl1', name: 'Ivan Petrov', username: '@ivan_petrov', platform: 'telegram', platformId: '123456789', joinedAt: '2024-01-15', country: 'Россия', accountType: 'Funded 10K', funnelStage: 'funded' },
  { id: 'cl2', name: 'Sarah Johnson', username: '@sarah.j', platform: 'instagram', platformId: 'ig_9182736', joinedAt: '2024-03-02', country: 'США', accountType: 'Challenge 50K', funnelStage: 'challenge' },
  { id: 'cl3', name: 'Alibek Dzhaksybekov', username: '+7 701 234 5678', platform: 'whatsapp', platformId: 'wa_77012345678', joinedAt: '2024-02-20', country: 'Казахстан', accountType: 'Evaluation', funnelStage: 'evaluation' },
  { id: 'cl4', name: 'Mohamed Al-Rashid', username: '@m_rashid', platform: 'telegram', platformId: '987654321', joinedAt: '2023-11-10', country: 'ОАЭ', accountType: 'Funded 50K', funnelStage: 'funded', isVip: true },
  { id: 'cl5', name: 'Анна Смирнова', username: '@anna_smirnova', platform: 'telegram', platformId: '111222333', joinedAt: '2024-03-10', country: 'Украина', funnelStage: 'lead' },
  { id: 'cl6', name: 'Carlos Mendez', username: '+52 55 1234 5678', platform: 'whatsapp', platformId: 'wa_5255123456', joinedAt: '2024-02-01', country: 'Мексика', accountType: 'Challenge 100K', funnelStage: 'challenge' },
  { id: 'cl7', name: 'Aigerim Bekova', username: '@aigerim_bek', platform: 'instagram', platformId: 'ig_112233', joinedAt: '2024-03-15', country: 'Казахстан', funnelStage: 'evaluation', accountType: 'Evaluation' },
  { id: 'cl8', name: 'Dmitry Volkov', username: '@d_volkov', platform: 'telegram', platformId: '444555666', joinedAt: '2024-01-20', country: 'Германия', accountType: 'Funded 25K', funnelStage: 'funded' },
];

export const mockConversations: Conversation[] = [
  {
    id: 'c1', client: mockClients[0], priority: 'normal', isPinned: false,
    slaDeadline: m(-20),
    messages: [
      { id: 'm1', conversationId: 'c1', content: 'Здравствуйте! Хочу узнать про условия финансирования.', sender: 'client', timestamp: m(45), read: true, deliveryStatus: 'read' },
      { id: 'm2', conversationId: 'c1', content: 'Добрый день! Конечно, расскажите, какой объём вас интересует?', sender: 'agent', agentId: 'a1', timestamp: m(40), read: true, deliveryStatus: 'read' },
      { id: 'm3', conversationId: 'c1', content: 'Меня интересует счёт от $25,000. Какие у вас условия?', sender: 'client', timestamp: m(5), read: false, deliveryStatus: 'delivered' },
    ],
    status: 'active', assignedAgentId: 'a1', unreadCount: 1, tags: ['финансирование'],
    createdAt: m(45), updatedAt: m(5), takenAt: m(40),
    statusHistory: [
      { status: 'new', agentId: 'a1', timestamp: m(45) },
      { status: 'active', agentId: 'a1', timestamp: m(40) },
    ],
  },
  {
    id: 'c2', client: mockClients[1], priority: 'high', isPinned: true,
    slaDeadline: m(60),
    messages: [
      { id: 'm4', conversationId: 'c2', content: "Hi! I passed the challenge but haven't received access yet.", sender: 'client', timestamp: m(120), read: true, deliveryStatus: 'read' },
      { id: 'm5', conversationId: 'c2', content: 'Hi Sarah! Let me check your account status right away.', sender: 'agent', agentId: 'a2', timestamp: m(110), read: true, deliveryStatus: 'read' },
      { id: 'm6', conversationId: 'c2', content: 'I see the issue — your KYC documents are still under review. Usually takes 24h.', sender: 'agent', agentId: 'a2', timestamp: m(108), read: true, deliveryStatus: 'read' },
      { id: 'm7', conversationId: 'c2', content: "Thank you! Will I get an email when it's done?", sender: 'client', timestamp: m(100), read: true, deliveryStatus: 'read' },
    ],
    status: 'active', assignedAgentId: 'a2', unreadCount: 0, tags: ['kyc', 'challenge'],
    createdAt: m(120), updatedAt: m(100), takenAt: m(110),
    internalNotes: [{ id: 'n1', content: 'KYC stuck in verification queue, manually pinged compliance team', agentId: 'a2', createdAt: m(105) }],
    statusHistory: [
      { status: 'new', agentId: 'a2', timestamp: m(120) },
      { status: 'active', agentId: 'a2', timestamp: m(110) },
    ],
  },
  {
    id: 'c3', client: mockClients[2], priority: 'high', isPinned: false,
    slaDeadline: m(10),
    messages: [
      { id: 'm8', conversationId: 'c3', content: 'Салем! Мне нужна помощь с выводом средств.', sender: 'client', timestamp: m(2), read: false, deliveryStatus: 'delivered' },
      { id: 'm9', conversationId: 'c3', content: 'Уже 3 дня жду!', sender: 'client', timestamp: m(1), read: false, deliveryStatus: 'delivered' },
    ],
    status: 'new', unreadCount: 2, tags: ['выплата', 'срочно'],
    createdAt: m(2), updatedAt: m(1),
    statusHistory: [{ status: 'new', agentId: 'a1', timestamp: m(2) }],
  },
  {
    id: 'c4', client: mockClients[3], priority: 'normal', isPinned: false,
    messages: [
      { id: 'm10', conversationId: 'c4', content: 'Good morning. I have a question about drawdown rules.', sender: 'client', timestamp: h(3), read: true, deliveryStatus: 'read' },
      { id: 'm11', conversationId: 'c4', content: 'Good morning! Sure, what exactly would you like to know?', sender: 'agent', agentId: 'a1', timestamp: h(3), read: true, deliveryStatus: 'read' },
      { id: 'm12', conversationId: 'c4', content: 'Is daily drawdown calculated from balance or equity?', sender: 'client', timestamp: h(2), read: true, deliveryStatus: 'read' },
      { id: 'm13', conversationId: 'c4', content: 'Great question. Daily drawdown is calculated from the end-of-day balance, not equity.', sender: 'agent', agentId: 'a1', timestamp: h(2), read: true, deliveryStatus: 'read' },
      { id: 'm14', conversationId: 'c4', content: 'Perfect, thank you!', sender: 'client', timestamp: h(2), read: true, deliveryStatus: 'read' },
    ],
    status: 'closed', assignedAgentId: 'a1', unreadCount: 0, tags: ['правила'],
    createdAt: h(3), updatedAt: h(2), takenAt: h(3), closedAt: h(2),
    statusHistory: [
      { status: 'new', agentId: 'a1', timestamp: h(3) },
      { status: 'active', agentId: 'a1', timestamp: h(3) },
      { status: 'closed', agentId: 'a1', timestamp: h(2) },
    ],
  },
  {
    id: 'c5', client: mockClients[4], priority: 'low', isPinned: false,
    messages: [
      { id: 'm15', conversationId: 'c5', content: 'Добрый вечер! Хочу пройти challenge, с чего начать?', sender: 'client', timestamp: m(30), read: false, deliveryStatus: 'delivered' },
    ],
    status: 'new', unreadCount: 1, tags: [],
    createdAt: m(30), updatedAt: m(30),
    statusHistory: [{ status: 'new', agentId: 'a1', timestamp: m(30) }],
  },
  {
    id: 'c6', client: mockClients[5], priority: 'normal', isPinned: false,
    messages: [
      { id: 'm16', conversationId: 'c6', content: 'Hola! My MT5 login credentials are not working.', sender: 'client', timestamp: h(1), read: true, deliveryStatus: 'read' },
      { id: 'm17', conversationId: 'c6', content: 'Hi Carlos! Let me reset your credentials now.', sender: 'agent', agentId: 'a5', timestamp: h(1), read: true, deliveryStatus: 'read' },
      { id: 'm18', conversationId: 'c6', content: 'Done! Please check your email for new login details.', sender: 'agent', agentId: 'a5', timestamp: m(58), read: true, deliveryStatus: 'read' },
      { id: 'm19', conversationId: 'c6', content: "Working now, thanks!", sender: 'client', timestamp: m(55), read: true, deliveryStatus: 'read' },
    ],
    status: 'closed', assignedAgentId: 'a5', unreadCount: 0, tags: ['технический', 'mt5'],
    createdAt: h(1), updatedAt: m(55), takenAt: h(1), closedAt: m(55),
    statusHistory: [
      { status: 'new', agentId: 'a5', timestamp: h(1) },
      { status: 'active', agentId: 'a5', timestamp: h(1) },
      { status: 'closed', agentId: 'a5', timestamp: m(55) },
    ],
  },
  {
    id: 'c7', client: mockClients[6], priority: 'normal', isPinned: false,
    messages: [
      { id: 'm20', conversationId: 'c7', content: 'Hello! I want to start the evaluation process. What documents do I need?', sender: 'client', timestamp: d(1), read: true, deliveryStatus: 'read' },
      { id: 'm21', conversationId: 'c7', content: 'Hi! You need a passport or national ID, and proof of address not older than 3 months.', sender: 'agent', agentId: 'a2', timestamp: d(1), read: true, deliveryStatus: 'read' },
    ],
    status: 'active', assignedAgentId: 'a2', unreadCount: 0, tags: ['kyc', 'регистрация'],
    createdAt: d(1), updatedAt: d(1), takenAt: d(1),
    statusHistory: [
      { status: 'new', agentId: 'a2', timestamp: d(1) },
      { status: 'active', agentId: 'a2', timestamp: d(1) },
    ],
  },
  {
    id: 'c8', client: mockClients[7], priority: 'normal', isPinned: false,
    messages: [
      { id: 'm22', conversationId: 'c8', content: 'Добрый день! Хочу пополнить счёт через криптовалюту. Как это сделать?', sender: 'client', timestamp: d(2), read: true, deliveryStatus: 'read' },
      { id: 'm23', conversationId: 'c8', content: 'Добрый день! Да, мы принимаем USDT TRC20 и BEP20. Минимальный депозит — $100.', sender: 'agent', agentId: 'a3', timestamp: d(2), read: true, deliveryStatus: 'read' },
      { id: 'm24', conversationId: 'c8', content: 'Отлично! Можете прислать адрес кошелька?', sender: 'client', timestamp: d(2), read: true, deliveryStatus: 'read' },
      { id: 'm25', conversationId: 'c8', content: 'Конечно! Адрес отправлен вам в личный кабинет, раздел "Пополнение".', sender: 'agent', agentId: 'a3', timestamp: d(2), read: true, deliveryStatus: 'read' },
      { id: 'm26', conversationId: 'c8', content: 'Получил, спасибо!', sender: 'client', timestamp: d(2), read: true, deliveryStatus: 'read' },
    ],
    status: 'closed', assignedAgentId: 'a3', unreadCount: 0, tags: ['пополнение'],
    createdAt: d(2), updatedAt: d(2), takenAt: d(2), closedAt: d(2),
    statusHistory: [
      { status: 'new', agentId: 'a3', timestamp: d(2) },
      { status: 'active', agentId: 'a3', timestamp: d(2) },
      { status: 'closed', agentId: 'a3', timestamp: d(2) },
    ],
  },
];

export const mockNotifications: Notification[] = [
  { id: 'n1', type: 'new_message', title: 'Новое сообщение', body: 'Alibek Dzhaksybekov: Уже 3 дня жду!', conversationId: 'c3', read: false, createdAt: m(1) },
  { id: 'n2', type: 'sla_warning', title: 'SLA нарушение', body: 'Диалог с Alibek Dzhaksybekov без ответа 2+ часа', conversationId: 'c3', read: false, createdAt: m(30) },
  { id: 'n3', type: 'assigned', title: 'Назначен диалог', body: 'Вам назначен диалог с Ivan Petrov', conversationId: 'c1', read: true, createdAt: m(45) },
  { id: 'n4', type: 'new_message', title: 'Новое сообщение', body: 'Анна Смирнова: Хочу пройти challenge...', conversationId: 'c5', read: false, createdAt: m(30) },
  { id: 'n5', type: 'status_change', title: 'Диалог закрыт', body: 'Carlos Mendez — диалог успешно закрыт', conversationId: 'c6', read: true, createdAt: m(55) },
];

export const mockActivity: ActivityEntry[] = [
  { id: 'act1', type: 'message', conversationId: 'c3', clientName: 'Alibek Dzhaksybekov', description: 'Новое сообщение: "Уже 3 дня жду!"', timestamp: m(1) },
  { id: 'act2', type: 'message', conversationId: 'c5', clientName: 'Анна Смирнова', description: 'Новое обращение', timestamp: m(30) },
  { id: 'act3', type: 'closed', conversationId: 'c6', clientName: 'Carlos Mendez', agentId: 'a5', description: 'Диалог закрыт агентом Сергей П.', timestamp: m(55) },
  { id: 'act4', type: 'assignment', conversationId: 'c1', clientName: 'Ivan Petrov', agentId: 'a1', description: 'Назначен Алексей К.', timestamp: m(40) },
  { id: 'act5', type: 'message', conversationId: 'c1', clientName: 'Ivan Petrov', description: 'Новое сообщение: "Меня интересует счёт от $25,000"', timestamp: m(5) },
  { id: 'act6', type: 'status_change', conversationId: 'c4', clientName: 'Mohamed Al-Rashid', agentId: 'a1', description: 'Статус изменён на "Закрыт"', timestamp: h(2) },
];

export const analyticsData = {
  byDay: [
    { date: 'Пн', incoming: 42, closed: 38, avgResponse: 8 },
    { date: 'Вт', incoming: 55, closed: 49, avgResponse: 6 },
    { date: 'Ср', incoming: 48, closed: 51, avgResponse: 5 },
    { date: 'Чт', incoming: 61, closed: 55, avgResponse: 7 },
    { date: 'Пт', incoming: 53, closed: 48, avgResponse: 9 },
    { date: 'Сб', incoming: 35, closed: 30, avgResponse: 12 },
    { date: 'Вс', incoming: 28, closed: 25, avgResponse: 15 },
  ],
  byPlatform: [
    { platform: 'Telegram', value: 58, color: '#229ED9' },
    { platform: 'Instagram', value: 22, color: '#E1306C' },
    { platform: 'WhatsApp', value: 20, color: '#25D366' },
  ],
  byHour: Array.from({ length: 24 }, (_, h) => ({
    hour: `${h}:00`,
    count: Math.floor(Math.random() * 8 + (h >= 9 && h <= 21 ? 4 : 0)),
  })),
  topTags: [
    { tag: 'финансирование', count: 45 },
    { tag: 'kyc', count: 38 },
    { tag: 'технический', count: 29 },
    { tag: 'выплата', count: 24 },
    { tag: 'challenge', count: 22 },
  ],
  byAgent: mockAgents.map(a => ({
    name: a.name,
    closed: a.totalClosed ?? 0,
    avgResponse: a.avgResponseTime ?? 0,
    csat: a.csatScore ?? 0,
    color: a.color,
  })),
  countries: [
    { country: 'Россия', count: 18, flag: '🇷🇺' },
    { country: 'Казахстан', count: 12, flag: '🇰🇿' },
    { country: 'ОАЭ', count: 9, flag: '🇦🇪' },
    { country: 'США', count: 7, flag: '🇺🇸' },
    { country: 'Мексика', count: 4, flag: '🇲🇽' },
  ],
};
