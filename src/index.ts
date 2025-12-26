#!/usr/bin/env node

/**
 * Apple Reminders MCP Server
 *
 * Provides MCP tools for interacting with Apple Reminders:
 * - Create, read, update, and delete reminders
 * - Search and filter reminders with multiple criteria
 * - Manage reminder lists
 * - Natural language date parsing
 * - Get statistics and insights
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import express from 'express';
import { registerTools } from './tools/index.js';

/**
 * Create and configure the MCP server
 */
function createServer(): McpServer {
  const server = new McpServer({
    name: 'apple-reminders-mcp-server',
    version: '1.0.0'
  });

  // Register all tools
  registerTools(server);

  return server;
}

/**
 * Run server with stdio transport (for local CLI usage)
 */
async function runStdio(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);

  // Only log startup messages if not in health check mode
  // Health checks typically don't set DEBUG or VERBOSE flags
  if (process.env.DEBUG || process.env.VERBOSE) {
    console.error('Apple Reminders MCP Server running on stdio');
    console.error('Connected and ready to receive requests');
  }
}

/**
 * Run server with HTTP transport (for remote access)
 */
async function runHTTP(): Promise<void> {
  const app = express();
  app.use(express.json());

  const server = createServer();

  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.json({
      status: 'healthy',
      server: 'apple-reminders-mcp-server',
      version: '1.0.0'
    });
  });

  // Main MCP endpoint
  app.post('/mcp', async (req, res) => {
    // Create new transport for each request to prevent request ID collisions
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true
    });

    res.on('close', () => {
      transport.close();
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });

  const port = parseInt(process.env.PORT || '3001');

  app.listen(port, () => {
    console.error(`\n🚀 Apple Reminders MCP Server v1.0.0`);
    console.error(`📝 Running on http://localhost:${port}/mcp`);
    console.error(`💚 Health check: http://localhost:${port}/health`);
    console.error(`\n📋 Available Tools (18 total):`);
    console.error(`\n  Reminder CRUD:`);
    console.error(`   • apple_reminders_create - Create new reminder`);
    console.error(`   • apple_reminders_get - Get reminder by ID`);
    console.error(`   • apple_reminders_update - Update reminder properties`);
    console.error(`   • apple_reminders_delete - Delete reminder`);
    console.error(`   • apple_reminders_complete - Mark complete/incomplete`);
    console.error(`   • apple_reminders_move - Move to different list`);
    console.error(`\n  Search & Query:`);
    console.error(`   • apple_reminders_list - List/filter reminders`);
    console.error(`   • apple_reminders_search - Search by text`);
    console.error(`   • apple_reminders_overdue - Get overdue reminders`);
    console.error(`   • apple_reminders_today - Get today's reminders`);
    console.error(`\n  List Management:`);
    console.error(`   • apple_reminders_list_lists - Get all lists`);
    console.error(`   • apple_reminders_get_list - Get specific list`);
    console.error(`   • apple_reminders_create_list - Create new list`);
    console.error(`   • apple_reminders_update_list - Update list properties`);
    console.error(`   • apple_reminders_delete_list - Delete list`);
    console.error(`\n  Utility:`);
    console.error(`   • apple_reminders_accounts - List accounts`);
    console.error(`   • apple_reminders_stats - Get statistics`);
    console.error(`   • apple_reminders_show - Open reminder in app`);
    console.error(`\n✨ Ready to connect in Claude.ai!\n`);
  }).on('error', (error) => {
    console.error('Server error:', error);
    process.exit(1);
  });
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  const transport = process.env.TRANSPORT || 'http';

  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║        Apple Reminders MCP Server v1.0.0                     ║
║  Model Context Protocol server for Apple Reminders           ║
╚══════════════════════════════════════════════════════════════╝

USAGE:
  npm start                    # Run with HTTP transport (default)
  npm run dev                  # Development mode with auto-reload
  TRANSPORT=stdio npm start    # Run with stdio transport

ENVIRONMENT VARIABLES:
  TRANSPORT   Transport type: 'stdio' or 'http' (default: http)
  PORT        HTTP server port (default: 3001, only for HTTP transport)

FEATURES:
  ✓ Natural language date parsing ("tomorrow at 3pm", "next Monday")
  ✓ Comprehensive CRUD operations for reminders
  ✓ Advanced search and filtering
  ✓ List management with colors and emblems
  ✓ Statistics and insights

AVAILABLE TOOLS (18 total):

  Reminder CRUD:
    • apple_reminders_create      Create new reminder
    • apple_reminders_get         Get reminder by ID
    • apple_reminders_update      Update reminder properties
    • apple_reminders_delete      Delete reminder
    • apple_reminders_complete    Mark complete/incomplete
    • apple_reminders_move        Move to different list

  Search & Query:
    • apple_reminders_list        List/filter reminders
    • apple_reminders_search      Search by text
    • apple_reminders_overdue     Get overdue reminders
    • apple_reminders_today       Get today's reminders

  List Management:
    • apple_reminders_list_lists  Get all lists
    • apple_reminders_get_list    Get specific list
    • apple_reminders_create_list Create new list
    • apple_reminders_update_list Update list properties
    • apple_reminders_delete_list Delete list

  Utility:
    • apple_reminders_accounts    List accounts
    • apple_reminders_stats       Get statistics
    • apple_reminders_show        Open reminder in app

CONNECTION:
  To connect in Claude.ai:
  1. Start the server: npm start
  2. Add connector in Claude.ai settings
  3. Use HTTP URL: http://localhost:3001/mcp

  To use in Claude Desktop/Code (stdio):
  1. Add to config: ~/.config/claude/config.json (or similar)
  2. Use command: node /path/to/dist/index.js
  3. Set TRANSPORT=stdio environment variable

LIMITATIONS:
  ✗ No subtask support (AppleScript limitation)
  ✗ No tag support (AppleScript limitation)
  ✗ No attachment support (AppleScript limitation)

For more information:
  https://github.com/yourusername/apple-reminders-mcp-server
    `);
    process.exit(0);
  }

  try {
    if (transport === 'http') {
      await runHTTP();
    } else {
      await runStdio();
    }
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

// Run the server
main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
