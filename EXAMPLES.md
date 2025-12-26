# Usage Examples

This guide provides practical examples of using the Apple Reminders MCP Server with Claude.

## Table of Contents

- [Creating Reminders](#creating-reminders)
- [Searching and Filtering](#searching-and-filtering)
- [Managing Lists](#managing-lists)
- [Working with Dates](#working-with-dates)
- [Batch Operations](#batch-operations)
- [Advanced Workflows](#advanced-workflows)

## Creating Reminders

### Basic Reminder

**Prompt**: "Create a reminder to buy milk"

**Tool Call**:
```json
{
  "tool": "apple_reminders_create",
  "params": {
    "name": "Buy milk"
  }
}
```

### Reminder with Due Date

**Prompt**: "Remind me to submit the report tomorrow at 5pm"

**Tool Call**:
```json
{
  "tool": "apple_reminders_create",
  "params": {
    "name": "Submit report",
    "dueDate": "tomorrow at 5pm",
    "priority": "high"
  }
}
```

### Detailed Reminder with Notes

**Prompt**: "Create a high-priority reminder for my dentist appointment next Tuesday at 2pm. Add a note that it's at Main Street Dental and to bring my insurance card."

**Tool Call**:
```json
{
  "tool": "apple_reminders_create",
  "params": {
    "name": "Dentist appointment",
    "body": "Main Street Dental - Bring insurance card",
    "dueDate": "next Tuesday at 2pm",
    "remindMeDate": "Tuesday at 1:30pm",
    "priority": "high",
    "flagged": true,
    "listName": "Personal"
  }
}
```

### All-Day Reminder

**Prompt**: "Remind me that mom's birthday is on January 15th"

**Tool Call**:
```json
{
  "tool": "apple_reminders_create",
  "params": {
    "name": "Mom's birthday",
    "alldayDueDate": "January 15",
    "flagged": true
  }
}
```

## Searching and Filtering

### Get All Incomplete Tasks

**Prompt**: "Show me all my incomplete reminders"

**Tool Call**:
```json
{
  "tool": "apple_reminders_list",
  "params": {
    "completed": false,
    "limit": 50
  }
}
```

### Find Flagged Items

**Prompt**: "What are my flagged reminders?"

**Tool Call**:
```json
{
  "tool": "apple_reminders_list",
  "params": {
    "flagged": true,
    "completed": false
  }
}
```

### Search by Text

**Prompt**: "Find all reminders about meetings"

**Tool Call**:
```json
{
  "tool": "apple_reminders_search",
  "params": {
    "query": "meeting"
  }
}
```

### Filter by List and Priority

**Prompt**: "Show me high priority items in my Work list"

**Tool Call**:
```json
{
  "tool": "apple_reminders_list",
  "params": {
    "listName": "Work",
    "priority": 1,
    "completed": false
  }
}
```

### Get Overdue Reminders

**Prompt**: "What reminders are overdue?"

**Tool Call**:
```json
{
  "tool": "apple_reminders_overdue",
  "params": {}
}
```

### Get Today's Tasks

**Prompt**: "What do I need to do today?"

**Tool Call**:
```json
{
  "tool": "apple_reminders_today",
  "params": {}
}
```

## Managing Lists

### Create a New List

**Prompt**: "Create a new reminder list called 'Vacation Planning' with a blue color"

**Tool Call**:
```json
{
  "tool": "apple_reminders_create_list",
  "params": {
    "name": "Vacation Planning",
    "color": "#30D33B",
    "emblem": "travel1"
  }
}
```

### View All Lists

**Prompt**: "Show me all my reminder lists"

**Tool Call**:
```json
{
  "tool": "apple_reminders_list_lists",
  "params": {}
}
```

### Update List Appearance

**Prompt**: "Change the Work list color to purple"

**Tool Call**:
```json
{
  "tool": "apple_reminders_update_list",
  "params": {
    "name": "Work",
    "color": "#BF57DA"
  }
}
```

### Rename a List

**Prompt**: "Rename 'Shopping' list to 'Grocery List'"

**Tool Call**:
```json
{
  "tool": "apple_reminders_update_list",
  "params": {
    "name": "Shopping",
    "newName": "Grocery List"
  }
}
```

## Working with Dates

### Relative Dates

**Examples of natural language dates**:

```
"tomorrow"           → Tomorrow at midnight
"tomorrow at 3pm"    → Tomorrow at 15:00
"next Monday"        → Next Monday at midnight
"next Monday at 2pm" → Next Monday at 14:00
"in 3 days"          → 3 days from now
"in 2 weeks"         → 14 days from now
"January 15"         → Jan 15 of current/next year
"Jan 15 at 5pm"      → Jan 15 at 17:00
```

### Update Reminder Date

**Prompt**: "Move my 'Submit report' reminder to Friday at 5pm"

**Tool Calls**:
1. Search for the reminder
2. Update with new date

```json
{
  "tool": "apple_reminders_update",
  "params": {
    "id": "x-apple-reminder://...",
    "dueDate": "Friday at 5pm"
  }
}
```

### Clear a Date

**Prompt**: "Remove the due date from my 'Call mom' reminder"

**Tool Call**:
```json
{
  "tool": "apple_reminders_update",
  "params": {
    "id": "x-apple-reminder://...",
    "dueDate": null
  }
}
```

## Batch Operations

### Complete Multiple Reminders

**Prompt**: "Mark all reminders about 'grocery' as complete"

**Workflow**:
1. Search for reminders
2. Complete each one

```json
// First: Search
{
  "tool": "apple_reminders_search",
  "params": {
    "query": "grocery"
  }
}

// Then: Complete each
{
  "tool": "apple_reminders_complete",
  "params": {
    "id": "x-apple-reminder://...",
    "completed": true
  }
}
```

### Move Reminders Between Lists

**Prompt**: "Move all flagged items from Personal to Work list"

**Workflow**:
1. List flagged items in Personal
2. Move each to Work

```json
// First: Find flagged in Personal
{
  "tool": "apple_reminders_list",
  "params": {
    "listName": "Personal",
    "flagged": true
  }
}

// Then: Move each
{
  "tool": "apple_reminders_move",
  "params": {
    "id": "x-apple-reminder://...",
    "targetListName": "Work"
  }
}
```

## Advanced Workflows

### Weekly Review

**Prompt**: "Give me a summary of my reminders: total count, completed this week, overdue, and high priority items"

**Tool Calls**:
```json
// 1. Get statistics
{
  "tool": "apple_reminders_stats",
  "params": {}
}

// 2. Get overdue
{
  "tool": "apple_reminders_overdue",
  "params": {}
}

// 3. Get high priority
{
  "tool": "apple_reminders_list",
  "params": {
    "priority": 1,
    "completed": false
  }
}
```

### Daily Planning

**Prompt**: "Help me plan my day: show today's tasks, then any overdue items"

**Tool Calls**:
```json
// 1. Today's reminders
{
  "tool": "apple_reminders_today",
  "params": {}
}

// 2. Overdue reminders
{
  "tool": "apple_reminders_overdue",
  "params": {}
}
```

### Project Setup

**Prompt**: "Create a new project list called 'Website Redesign' and add these tasks: wireframes, design mockups, and development"

**Tool Calls**:
```json
// 1. Create list
{
  "tool": "apple_reminders_create_list",
  "params": {
    "name": "Website Redesign",
    "color": "#30D33B",
    "emblem": "education1"
  }
}

// 2-4. Create reminders
{
  "tool": "apple_reminders_create",
  "params": {
    "name": "Create wireframes",
    "listName": "Website Redesign",
    "priority": "high"
  }
}

{
  "tool": "apple_reminders_create",
  "params": {
    "name": "Design mockups",
    "listName": "Website Redesign",
    "priority": "medium"
  }
}

{
  "tool": "apple_reminders_create",
  "params": {
    "name": "Begin development",
    "listName": "Website Redesign",
    "priority": "medium"
  }
}
```

### Cleanup Old Completed Items

**Prompt**: "Show me all completed reminders so I can review and delete old ones"

**Tool Calls**:
```json
// 1. Get completed reminders
{
  "tool": "apple_reminders_list",
  "params": {
    "completed": true,
    "limit": 100
  }
}

// 2. Delete specific ones
{
  "tool": "apple_reminders_delete",
  "params": {
    "id": "x-apple-reminder://..."
  }
}
```

## Tips and Best Practices

### Priority Levels
- **High (1-4)**: Urgent, critical tasks
- **Medium (5)**: Important but not urgent
- **Low (6-9)**: Nice to have, low urgency
- **None (0)**: No priority set

### Flagging Strategy
Use flags for:
- Items that need immediate attention
- Reminders to follow up on
- Tasks that are waiting on external input

### List Organization
Consider organizing lists by:
- **Context**: Home, Work, Errands
- **Projects**: Website Redesign, Q1 Goals
- **Areas**: Health, Finance, Learning
- **Timeframe**: This Week, This Month, Someday

### Natural Language Date Tips
- Be specific with times: "3pm" not "afternoon"
- Use relative dates for near-term: "tomorrow" not "December 27"
- Use absolute dates for far-future: "March 15" not "in 80 days"

## Common Prompts You Can Try

```
"What are my top 3 priorities today?"
"Create a shopping list reminder"
"Show me everything due this week"
"What haven't I completed yet?"
"Create a reminder to exercise every other day"
"Flag all my work reminders"
"What's on my mind? Show all my incomplete tasks"
"Archive all completed items from last month"
"Create a morning routine checklist"
"What am I forgetting about? Show overdue items"
```
