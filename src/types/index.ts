export type Platform = 'telegram' | 'instagram' | 'whatsapp';
export type ConversationStatus = 'new' | 'active' | 'closed';
export type MessageSender = 'client' | 'agent';
export type Priority = 'high' | 'normal' | 'low';
export type AgentRole = 'admin' | 'supervisor' | 'agent';
export type FunnelStage = 'lead' | 'evaluation' | 'challenge' | 'funded';
export type DeliveryStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface Agent {
  id: string;
  name: string;
  initials: string;
  color: string;
  shiftStart: string;
  shiftEnd: string;
  isOnline: boolean;
  role: AgentRole;
  email: string;
  avatar?: string;
  avgResponseTime?: number; // minutes
  totalClosed?: number;
  csatScore?: number;
}

export interface TagConfig {
  id: string;
  name: string;
  color: string;
}

export interface Client {
  id: string;
  name: string;
  username: string;
  platform: Platform;
  platformId: string;
  joinedAt: string;
  country: string;
  accountType?: string;
  funnelStage?: FunnelStage;
  isBlacklisted?: boolean;
  isVip?: boolean;
  language?: string;
  notes?: string;
  relatedClientIds?: string[];
  mergedPlatforms?: { platform: Platform; username: string }[];
}

export interface Reaction {
  emoji: string;
  agentId: string;
}

export interface Message {
  id: string;
  conversationId: string;
  content: string;
  sender: MessageSender;
  agentId?: string;
  timestamp: Date;
  read: boolean;
  deliveryStatus?: DeliveryStatus;
  isInternal?: boolean;
  isEdited?: boolean;
  isDeleted?: boolean;
  replyToId?: string;
  attachments?: Attachment[];
  reactions?: Reaction[];
  isPinned?: boolean;
  scheduledAt?: Date;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'audio';
  url: string;
  size?: number;
}

export interface Conversation {
  id: string;
  client: Client;
  messages: Message[];
  status: ConversationStatus;
  assignedAgentId?: string;
  unreadCount: number;
  tags: string[];
  priority: Priority;
  isPinned: boolean;
  slaDeadline?: Date;
  createdAt: Date;
  updatedAt: Date;
  takenAt?: Date;
  closedAt?: Date;
  internalNotes?: InternalNote[];
  statusHistory?: StatusChange[];
  viewingAgentIds?: string[];
  isStarred?: boolean;
  isLocked?: boolean;
  pinnedMessageId?: string;
  closeReason?: string;
}

export interface InternalNote {
  id: string;
  content: string;
  agentId: string;
  createdAt: Date;
}

export interface StatusChange {
  status: ConversationStatus;
  agentId: string;
  timestamp: Date;
}

export interface Template {
  id: string;
  name: string;
  content: string;
  category: 'greeting' | 'technical' | 'financial' | 'general';
  isPublic: boolean;
  createdByAgentId: string;
  usageCount: number;
  variables?: string[];
}

export interface Notification {
  id: string;
  type: 'new_message' | 'assigned' | 'status_change' | 'sla_warning' | 'mention';
  title: string;
  body: string;
  conversationId?: string;
  read: boolean;
  createdAt: Date;
}

export interface ActivityEntry {
  id: string;
  type: 'message' | 'status_change' | 'assignment' | 'tag_added' | 'note_added' | 'closed';
  conversationId: string;
  clientName: string;
  agentId?: string;
  description: string;
  timestamp: Date;
}

export interface SavedFilter {
  id: string;
  name: string;
  platform: Platform | 'all';
  status: ConversationStatus | 'all';
  agentId: string | 'all';
  tags: string[];
}

export interface SLAConfig {
  firstResponseMinutes: number;
  resolutionHours: number;
}

export interface AutoAssignRule {
  id: string;
  platform?: Platform;
  tags?: string[];
  agentId: string;
}

export interface SavedView {
  id: string;
  name: string;
  platformFilter: string;
  statusFilter: string;
  agentFilter: string;
  tagFilter: string;
  onlyMine: boolean;
  onlyUnanswered: boolean;
}
