/**
 * Tool implementations for Apple Reminders MCP Server
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import * as remindersService from '../services/reminders.js';
import * as schemas from '../schemas/index.js';

/**
 * Register all Apple Reminders tools with the MCP server
 */
export function registerTools(server: McpServer): void {

  // ===== REMINDER CRUD OPERATIONS =====

  server.registerTool(
    'apple_reminders_create',
    {
      title: 'Create Reminder',
      description: `Create a new reminder in Apple Reminders.

This tool creates a new reminder with support for due dates, priorities, notes, and natural language date parsing. You can specify which list to add the reminder to, or it will be added to the default list.

Args:
  - name (string, required): The reminder's title/content
  - listName (string, optional): Name of the list to add the reminder to
  - body (string, optional): Notes/description for the reminder
  - dueDate (string, optional): Due date with time (ISO string or natural language like "tomorrow at 3pm")
  - alldayDueDate (string, optional): Due date without specific time (like "next Monday")
  - priority ('none'|'high'|'medium'|'low'): Priority level (default: 'none')
  - flagged (boolean): Whether to flag the reminder (default: false)
  - remindMeDate (string, optional): When to show notification

Returns:
  The created reminder with all properties including the generated ID

Examples:
  - Simple reminder: {"name": "Call mom"}
  - With due date: {"name": "Submit report", "dueDate": "tomorrow at 5pm", "priority": "high"}
  - With details: {"name": "Doctor appointment", "body": "Annual checkup", "remindMeDate": "today at 2pm", "listName": "Personal"}

Error Handling:
  - Returns error if list name doesn't exist
  - Returns error if date parsing fails`,
      inputSchema: schemas.createReminderSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.CreateReminderInput): Promise<CallToolResult> => {
      try {
        const reminder = await remindersService.createReminder(params);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(reminder, null, 2)
          }],
          structuredContent: reminder
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error creating reminder: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_get',
    {
      title: 'Get Reminder',
      description: `Get a specific reminder by ID.

This tool retrieves full details of a reminder including all properties like due dates, completion status, and notes.

Args:
  - id (string, required): The reminder's unique ID (format: x-apple-reminder://UUID)

Returns:
  Complete reminder object with all properties

Examples:
  - {"id": "x-apple-reminder://61FB18AC-D97D-4AA0-B6DF-D541756CC0D5"}

Error Handling:
  - Returns error if reminder ID doesn't exist`,
      inputSchema: schemas.getReminderSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.GetReminderInput): Promise<CallToolResult> => {
      try {
        const reminder = await remindersService.getReminderById(params.id);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(reminder, null, 2)
          }],
          structuredContent: reminder
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error getting reminder: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_update',
    {
      title: 'Update Reminder',
      description: `Update an existing reminder's properties.

This tool allows you to modify any properties of a reminder. Pass only the fields you want to change. Use null to clear optional fields like due dates.

Args:
  - id (string, required): The reminder's unique ID
  - name (string, optional): New title/content
  - body (string|null, optional): New notes (null to clear)
  - dueDate (string|null, optional): New due date with time (null to clear)
  - alldayDueDate (string|null, optional): New due date without time (null to clear)
  - priority ('none'|'high'|'medium'|'low', optional): New priority level
  - flagged (boolean, optional): New flagged status
  - remindMeDate (string|null, optional): New notification date (null to clear)
  - completed (boolean, optional): New completion status

Returns:
  The updated reminder with all current properties

Examples:
  - Update name: {"id": "x-apple-reminder://...", "name": "Updated title"}
  - Change priority: {"id": "x-apple-reminder://...", "priority": "high", "flagged": true}
  - Clear due date: {"id": "x-apple-reminder://...", "dueDate": null}

Error Handling:
  - Returns error if reminder ID doesn't exist
  - Returns error if date parsing fails`,
      inputSchema: schemas.updateReminderSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.UpdateReminderInput): Promise<CallToolResult> => {
      try {
        const { id, ...updates } = params;
        const reminder = await remindersService.updateReminder(id, updates);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(reminder, null, 2)
          }],
          structuredContent: reminder
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error updating reminder: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_delete',
    {
      title: 'Delete Reminder',
      description: `Delete a reminder permanently.

This tool permanently removes a reminder from Apple Reminders. This action cannot be undone.

Args:
  - id (string, required): The reminder's unique ID

Returns:
  Success confirmation

Examples:
  - {"id": "x-apple-reminder://61FB18AC-D97D-4AA0-B6DF-D541756CC0D5"}

Error Handling:
  - Returns error if reminder ID doesn't exist`,
      inputSchema: schemas.deleteReminderSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.DeleteReminderInput): Promise<CallToolResult> => {
      try {
        await remindersService.deleteReminder(params.id);

        return {
          content: [{
            type: 'text' as const,
            text: `Reminder deleted successfully`
          }],
          structuredContent: { success: true }
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error deleting reminder: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_complete',
    {
      title: 'Complete/Uncomplete Reminder',
      description: `Mark a reminder as complete or incomplete.

This tool toggles the completion status of a reminder. When marked complete, the completion date is automatically set.

Args:
  - id (string, required): The reminder's unique ID
  - completed (boolean): true to mark complete, false to mark incomplete (default: true)

Returns:
  The updated reminder with new completion status

Examples:
  - Mark complete: {"id": "x-apple-reminder://...", "completed": true}
  - Mark incomplete: {"id": "x-apple-reminder://...", "completed": false}

Error Handling:
  - Returns error if reminder ID doesn't exist`,
      inputSchema: schemas.completeReminderSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.CompleteReminderInput): Promise<CallToolResult> => {
      try {
        const reminder = await remindersService.completeReminder(params.id, params.completed);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(reminder, null, 2)
          }],
          structuredContent: reminder
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error updating reminder completion status: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_move',
    {
      title: 'Move Reminder to Different List',
      description: `Move a reminder from one list to another.

This tool moves a reminder to a different list while preserving all its properties including due dates, priority, and completion status.

Args:
  - id (string, required): The reminder's unique ID
  - targetListName (string, required): Name of the list to move the reminder to

Returns:
  The moved reminder with updated list information

Examples:
  - {"id": "x-apple-reminder://...", "targetListName": "Work"}
  - {"id": "x-apple-reminder://...", "targetListName": "Personal"}

Error Handling:
  - Returns error if reminder ID doesn't exist
  - Returns error if target list doesn't exist`,
      inputSchema: schemas.moveReminderSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.MoveReminderInput): Promise<CallToolResult> => {
      try {
        const reminder = await remindersService.moveReminder(params.id, params.targetListName);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(reminder, null, 2)
          }],
          structuredContent: reminder
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error moving reminder: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  // ===== SEARCH & QUERY OPERATIONS =====

  server.registerTool(
    'apple_reminders_list',
    {
      title: 'List/Filter Reminders',
      description: `List reminders with optional filters.

This tool retrieves reminders with support for multiple filter criteria. You can filter by completion status, flagged status, priority, list, and text search.

Args:
  - listName (string, optional): Filter to specific list
  - completed (boolean, optional): Filter by completion status
  - flagged (boolean, optional): Filter by flagged status
  - priority (number, optional): Filter by priority (0-9)
  - query (string, optional): Text to search in reminder name and body
  - limit (number): Maximum results (default: 50)

Returns:
  Array of reminders matching the filters

Examples:
  - All incomplete: {"completed": false}
  - Flagged items: {"flagged": true}
  - Work list: {"listName": "Work", "completed": false}
  - Search: {"query": "meeting", "limit": 20}

Error Handling:
  - Returns empty array if no matches found
  - Returns error if list name doesn't exist`,
      inputSchema: schemas.listRemindersSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.ListRemindersInput): Promise<CallToolResult> => {
      try {
        const reminders = await remindersService.listReminders(params);

        const output = {
          count: reminders.length,
          filters: params,
          reminders
        };

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(output, null, 2)
          }],
          structuredContent: output
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error listing reminders: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_search',
    {
      title: 'Search Reminders',
      description: `Search for reminders by text query.

This tool searches through reminder names and notes for matching text. Useful for finding reminders when you remember some keywords but not the exact title.

Args:
  - query (string, required): Text to search for
  - listName (string, optional): Limit search to specific list
  - limit (number): Maximum results (default: 50)

Returns:
  Array of reminders containing the search query

Examples:
  - {"query": "dentist"}
  - {"query": "report", "listName": "Work"}

Error Handling:
  - Returns empty array if no matches found`,
      inputSchema: schemas.searchRemindersSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.SearchRemindersInput): Promise<CallToolResult> => {
      try {
        const reminders = await remindersService.listReminders({
          query: params.query,
          listName: params.listName,
          limit: params.limit
        });

        const output = {
          query: params.query,
          count: reminders.length,
          reminders
        };

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(output, null, 2)
          }],
          structuredContent: output
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error searching reminders: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_overdue',
    {
      title: 'Get Overdue Reminders',
      description: `Get all overdue reminders.

This tool finds all incomplete reminders with due dates in the past. Perfect for catching up on missed tasks.

Returns:
  Array of overdue reminders

Examples:
  - {} (no parameters needed)

Error Handling:
  - Returns empty array if no overdue reminders`,
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async (): Promise<CallToolResult> => {
      try {
        const reminders = await remindersService.getOverdueReminders();

        const output = {
          count: reminders.length,
          reminders
        };

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(output, null, 2)
          }],
          structuredContent: output
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error getting overdue reminders: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_today',
    {
      title: 'Get Today\'s Reminders',
      description: `Get all reminders due today.

This tool finds all incomplete reminders with due dates set for today. Helps you focus on what needs to be done today.

Returns:
  Array of reminders due today

Examples:
  - {} (no parameters needed)

Error Handling:
  - Returns empty array if no reminders due today`,
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async (): Promise<CallToolResult> => {
      try {
        const reminders = await remindersService.getTodayReminders();

        const output = {
          count: reminders.length,
          reminders
        };

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(output, null, 2)
          }],
          structuredContent: output
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error getting today's reminders: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  // ===== LIST MANAGEMENT OPERATIONS =====

  server.registerTool(
    'apple_reminders_list_lists',
    {
      title: 'Get All Lists',
      description: `Get all reminder lists with statistics.

This tool retrieves all your reminder lists including counts of total and incomplete reminders, colors, and emblems.

Returns:
  Array of all lists with properties and counts

Examples:
  - {} (no parameters needed)

Error Handling:
  - Always succeeds, returns all available lists`,
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async (): Promise<CallToolResult> => {
      try {
        const lists = await remindersService.listLists();

        const output = {
          count: lists.length,
          lists
        };

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(output, null, 2)
          }],
          structuredContent: output
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error listing lists: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_get_list',
    {
      title: 'Get Specific List',
      description: `Get details of a specific list by name.

This tool retrieves information about a specific list including its color, emblem, and reminder counts.

Args:
  - name (string, required): Name of the list

Returns:
  List object with all properties and statistics

Examples:
  - {"name": "Work"}
  - {"name": "Personal"}

Error Handling:
  - Returns error if list name doesn't exist`,
      inputSchema: schemas.getListSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.GetListInput): Promise<CallToolResult> => {
      try {
        const list = await remindersService.getListByName(params.name);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(list, null, 2)
          }],
          structuredContent: list
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error getting list: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_create_list',
    {
      title: 'Create New List',
      description: `Create a new reminder list.

This tool creates a new list with optional color and emblem customization.

Args:
  - name (string, required): Name for the new list
  - color (string, optional): Hex color code (#RRGGBB) like "#30D33B"
  - emblem (string, optional): Icon identifier like "people3", "finance2", or emoji JSON

Returns:
  The created list with all properties

Examples:
  - Simple: {"name": "Q1 Goals"}
  - With color: {"name": "Projects", "color": "#BF57DA"}
  - With emblem: {"name": "Shopping", "color": "#FFCC00", "emblem": "finance2"}

Error Handling:
  - Returns error if list name already exists
  - Returns error if color format is invalid`,
      inputSchema: schemas.createListSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.CreateListInput): Promise<CallToolResult> => {
      try {
        const list = await remindersService.createList(params);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(list, null, 2)
          }],
          structuredContent: list
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error creating list: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_update_list',
    {
      title: 'Update List Properties',
      description: `Update a list's name, color, or emblem.

This tool allows you to modify list properties. Pass only the fields you want to change.

Args:
  - name (string, required): Current name of the list
  - newName (string, optional): New name for the list
  - color (string, optional): New hex color code (#RRGGBB)
  - emblem (string, optional): New icon identifier

Returns:
  The updated list with all properties

Examples:
  - Rename: {"name": "Old Name", "newName": "New Name"}
  - Change color: {"name": "Work", "color": "#30D33B"}
  - Update both: {"name": "Projects", "color": "#BF57DA", "emblem": "education1"}

Error Handling:
  - Returns error if list name doesn't exist
  - Returns error if color format is invalid`,
      inputSchema: schemas.updateListSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.UpdateListInput): Promise<CallToolResult> => {
      try {
        const { name, ...updates } = params;
        const list = await remindersService.updateList(name, updates);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(list, null, 2)
          }],
          structuredContent: list
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error updating list: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_delete_list',
    {
      title: 'Delete List',
      description: `Delete a reminder list permanently.

This tool permanently removes a list and all its reminders. This action cannot be undone.

Args:
  - name (string, required): Name of the list to delete

Returns:
  Success confirmation

Examples:
  - {"name": "Old Projects"}

Error Handling:
  - Returns error if list name doesn't exist
  - Some system lists may not be deletable`,
      inputSchema: schemas.deleteListSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.DeleteListInput): Promise<CallToolResult> => {
      try {
        await remindersService.deleteList(params.name);

        return {
          content: [{
            type: 'text' as const,
            text: `List "${params.name}" deleted successfully`
          }],
          structuredContent: { success: true }
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error deleting list: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  // ===== UTILITY OPERATIONS =====

  server.registerTool(
    'apple_reminders_accounts',
    {
      title: 'List Accounts',
      description: `Get all reminder accounts.

This tool lists all your reminder accounts (typically just iCloud) with their list counts.

Returns:
  Array of accounts with statistics

Examples:
  - {} (no parameters needed)

Error Handling:
  - Always succeeds, returns all available accounts`,
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async (): Promise<CallToolResult> => {
      try {
        const accounts = await remindersService.listAccounts();

        const output = {
          count: accounts.length,
          accounts
        };

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(output, null, 2)
          }],
          structuredContent: output
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error listing accounts: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_stats',
    {
      title: 'Get Statistics',
      description: `Get overall statistics about your reminders.

This tool provides a summary of your reminders including total counts, completion rates, and per-list breakdowns.

Returns:
  Statistics object with various counts and metrics

Examples:
  - {} (no parameters needed)`,
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async (): Promise<CallToolResult> => {
      try {
        const lists = await remindersService.listLists();
        const allReminders = await remindersService.listReminders({ limit: 10000 });

        const stats = {
          totalLists: lists.length,
          totalReminders: allReminders.length,
          completedReminders: allReminders.filter(r => r.completed).length,
          incompleteReminders: allReminders.filter(r => !r.completed).length,
          flaggedReminders: allReminders.filter(r => r.flagged).length,
          overdueReminders: allReminders.filter(r => {
            const dueDate = r.dueDate || r.alldayDueDate;
            return dueDate && dueDate < new Date() && !r.completed;
          }).length,
          listsBreakdown: lists.map(l => ({
            name: l.name,
            total: l.reminderCount,
            incomplete: l.incompleteCount
          }))
        };

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify(stats, null, 2)
          }],
          structuredContent: stats
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error getting statistics: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    'apple_reminders_show',
    {
      title: 'Show Reminder in App',
      description: `Open a reminder in the Reminders app.

This tool opens and displays a specific reminder in the Reminders app UI, useful for viewing in context or making manual edits.

Args:
  - id (string, required): The reminder's unique ID

Returns:
  Success confirmation

Examples:
  - {"id": "x-apple-reminder://61FB18AC-D97D-4AA0-B6DF-D541756CC0D5"}

Error Handling:
  - Returns error if reminder ID doesn't exist`,
      inputSchema: schemas.showReminderSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    // @ts-expect-error - Complex Zod schema types cause TypeScript to hit type instantiation depth limit
    async (params: schemas.ShowReminderInput): Promise<CallToolResult> => {
      try {
        await remindersService.showReminder(params.id);

        return {
          content: [{
            type: 'text' as const,
            text: `Opened reminder in Reminders app`
          }],
          structuredContent: { success: true }
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{
            type: 'text' as const,
            text: `Error showing reminder: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );
}

// Import z for empty schemas
import { z } from 'zod';
