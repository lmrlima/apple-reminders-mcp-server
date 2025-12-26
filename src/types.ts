/**
 * Type definitions for Apple Reminders MCP Server
 */

export interface ReminderItem {
  id: string;                    // x-apple-reminder://UUID format
  name: string;                  // Title/content
  body?: string;                 // Notes/description
  dueDate?: Date;               // Due date with time
  alldayDueDate?: Date;         // Due date without time
  remindMeDate?: Date;          // Notification time
  priority: number;              // 0, 1-4 (high), 5 (med), 6-9 (low)
  completed: boolean;
  completionDate?: Date;
  flagged: boolean;
  creationDate: Date;
  modificationDate: Date;
  listId: string;                // Parent list ID
  listName: string;              // Parent list name
}

export interface ReminderList {
  id: string;                    // UUID format
  name: string;
  color?: string;                // Hex format: #RRGGBB
  emblem?: string;               // Icon identifier or emoji JSON
  accountId: string;
  accountName: string;
  reminderCount: number;         // Total reminders
  incompleteCount: number;       // Uncompleted reminders
}

export interface ReminderAccount {
  id: string;
  name: string;                  // e.g., "iCloud"
  listCount: number;
}

export interface CreateReminderOptions {
  name: string;
  listName?: string;
  body?: string;
  dueDate?: Date | string;
  alldayDueDate?: Date | string;
  priority?: number | 'none' | 'high' | 'medium' | 'low';
  flagged?: boolean;
  remindMeDate?: Date | string;
}

export interface UpdateReminderOptions {
  name?: string;
  body?: string;
  dueDate?: Date | string | null;
  alldayDueDate?: Date | string | null;
  priority?: number | 'none' | 'high' | 'medium' | 'low';
  flagged?: boolean;
  remindMeDate?: Date | string | null;
  completed?: boolean;
}

export interface ListRemindersOptions {
  listName?: string;
  completed?: boolean;
  flagged?: boolean;
  priority?: number;
  query?: string;
  limit?: number;
}

export interface CreateListOptions {
  name: string;
  color?: string;
  emblem?: string;
}

export interface UpdateListOptions {
  newName?: string;
  color?: string;
  emblem?: string;
}
