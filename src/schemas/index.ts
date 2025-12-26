/**
 * Zod validation schemas for MCP tool inputs
 */

import { z } from 'zod';

// Common schemas
const priorityEnum = z.enum(['none', 'high', 'medium', 'low']);

// Reminder CRUD schemas
export const createReminderSchema = z.object({
  name: z.string().min(1, 'Reminder name is required'),
  listName: z.string().optional(),
  body: z.string().optional(),
  dueDate: z.string().optional().describe('Due date with time (ISO string or natural language like "tomorrow at 3pm")'),
  alldayDueDate: z.string().optional().describe('Due date without time (ISO string or natural language like "next Monday")'),
  priority: priorityEnum.default('none'),
  flagged: z.boolean().default(false),
  remindMeDate: z.string().optional().describe('Notification date (ISO string or natural language)'),
});

export const getReminderSchema = z.object({
  id: z.string().min(1, 'Reminder ID is required'),
});

export const updateReminderSchema = z.object({
  id: z.string().min(1, 'Reminder ID is required'),
  name: z.string().optional(),
  body: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  alldayDueDate: z.string().nullable().optional(),
  priority: priorityEnum.optional(),
  flagged: z.boolean().optional(),
  remindMeDate: z.string().nullable().optional(),
  completed: z.boolean().optional(),
});

export const deleteReminderSchema = z.object({
  id: z.string().min(1, 'Reminder ID is required'),
});

export const completeReminderSchema = z.object({
  id: z.string().min(1, 'Reminder ID is required'),
  completed: z.boolean().default(true),
});

export const moveReminderSchema = z.object({
  id: z.string().min(1, 'Reminder ID is required'),
  targetListName: z.string().min(1, 'Target list name is required'),
});

// Search and query schemas
export const listRemindersSchema = z.object({
  listName: z.string().optional(),
  completed: z.boolean().optional(),
  flagged: z.boolean().optional(),
  priority: z.number().min(0).max(9).optional(),
  query: z.string().optional().describe('Text to search in reminder name and body'),
  limit: z.number().positive().default(50),
});

export const searchRemindersSchema = z.object({
  query: z.string().min(1, 'Search query is required'),
  listName: z.string().optional(),
  limit: z.number().positive().default(50),
});

// List management schemas
export const getListSchema = z.object({
  name: z.string().min(1, 'List name is required'),
});

export const createListSchema = z.object({
  name: z.string().min(1, 'List name is required'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be in hex format (#RRGGBB)').optional(),
  emblem: z.string().optional().describe('Icon identifier (e.g., "people3", "finance2") or emoji JSON'),
});

export const updateListSchema = z.object({
  name: z.string().min(1, 'List name is required'),
  newName: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be in hex format (#RRGGBB)').optional(),
  emblem: z.string().optional(),
});

export const deleteListSchema = z.object({
  name: z.string().min(1, 'List name is required'),
});

// Utility schemas
export const showReminderSchema = z.object({
  id: z.string().min(1, 'Reminder ID is required'),
});

// Export types inferred from schemas
export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type GetReminderInput = z.infer<typeof getReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
export type DeleteReminderInput = z.infer<typeof deleteReminderSchema>;
export type CompleteReminderInput = z.infer<typeof completeReminderSchema>;
export type MoveReminderInput = z.infer<typeof moveReminderSchema>;
export type ListRemindersInput = z.infer<typeof listRemindersSchema>;
export type SearchRemindersInput = z.infer<typeof searchRemindersSchema>;
export type GetListInput = z.infer<typeof getListSchema>;
export type CreateListInput = z.infer<typeof createListSchema>;
export type UpdateListInput = z.infer<typeof updateListSchema>;
export type DeleteListInput = z.infer<typeof deleteListSchema>;
export type ShowReminderInput = z.infer<typeof showReminderSchema>;
