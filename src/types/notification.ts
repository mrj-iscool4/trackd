export type NotificationCategory =
  | "announcement"
  | "information"
  | "maintenance"
  | "warning"
  | "update"
  | "event"
  | "achievement"
  | "season"
  | "daily"
  | "progression";

export type NotificationPriority =
  | "normal"
  | "important"
  | "urgent";

export type NotificationAudience =
  | "all"
  | "player"
  | "verified"
  | "staff";

export interface TrackdNotification {
  id: string;
  title: string;
  message: string;

  category: NotificationCategory;
  priority: NotificationPriority;

  source: "system" | "admin";

  actionUrl: string | null;
  deliveredAt: string;
  readAt: string | null;
}

export interface NotificationData {
  notifications: TrackdNotification[];
  unreadCount: number;
  totalCount: number;
  limit: number;
  offset: number;
}

export interface NotificationPreferences {
  achievements: boolean;
  seasons: boolean;
  dailyReminders: boolean;
  progression: boolean;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;

  category: NotificationCategory;
  priority: NotificationPriority;
  audience: NotificationAudience;

  createdBy: string;
  createdAt: string;
  deliveredAt: string;
  retractedAt: string | null;

  status: "sent" | "scheduled" | "retracted";

  recipients: number;
  readCount: number;
  readRate: number;
}

export interface NotificationActionResult {
  success: boolean;
  message: string;
}