export type NotificationSeverity = "info" | "success" | "warning" | "error";

export interface NotificationItem {
  /** Stable unique identifier. */
  id: string | number;
  /** Short headline. */
  title: string;
  /** Optional longer body text. */
  description?: string;
  /** Severity drives the indicator color. */
  severity?: NotificationSeverity;
  /** ISO timestamp or preformatted time string. */
  time?: string;
  /** Grouping key, e.g. "部署" or "告警". Ungrouped items fall back to `其他`. */
  group?: string;
  /** Unread items render with emphasis and feed the badge count. */
  unread?: boolean;
}

export interface NotificationCenterProps {
  /** Notifications, newest first recommended. Controlled by the consumer. */
  items?: NotificationItem[];
  /** Maximum unread count shown before rendering "99+". */
  maxCount?: number;
  /** Header title of the panel. */
  title?: string;
  /** Label of the mark-all-read action. */
  markAllReadLabel?: string;
  /** Label of the clear action. */
  clearLabel?: string;
  /** Empty state text. */
  emptyText?: string;
  /** Render items grouped by their `group` key. */
  grouped?: boolean;
  /** Panel width (CSS length). */
  width?: string;
  /** Maximum list height before scrolling (CSS length). */
  maxHeight?: string;
  class?: string;
}

export interface NotificationCenterEmits {
  /** Fired when a single notification is activated. */
  select: [item: NotificationItem];
  /** Fired when a single notification is marked read. */
  markRead: [item: NotificationItem];
  /** Fired when the user asks to mark everything read. */
  markAllRead: [];
  /** Fired when the user asks to clear the list. */
  clear: [];
}
