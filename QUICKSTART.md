# Quick Start Guide

Get up and running with the Apple Reminders MCP Server in under 5 minutes.

## Step 1: Install

```bash
# Navigate to your projects directory
cd ~/Projects/mcp

# Clone or navigate to the repository
cd apple-reminders-mcp-server

# Install dependencies
npm install
```

## Step 2: Test the Server

```bash
# Start the server
npm start
```

You should see output like:

```
🚀 Apple Reminders MCP Server v1.0.0
📝 Running on http://localhost:3001/mcp
💚 Health check: http://localhost:3001/health

📋 Available Tools (18 total):
...
```

Test the health endpoint:

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{"status":"healthy","server":"apple-reminders-mcp-server","version":"1.0.0"}
```

## Step 3: Connect to Claude

### Option A: Claude Desktop/Code (Recommended)

1. Stop the server (Ctrl+C)

2. Find your Claude config file:
   - Claude Desktop: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Claude Code: Check your Claude Code settings

3. Add the server configuration:

```json
{
  "mcpServers": {
    "apple-reminders": {
      "command": "npx",
      "args": ["tsx", "/Users/matthewgrimes/Projects/mcp/apple-reminders-mcp-server/src/index.ts"],
      "env": {
        "TRANSPORT": "stdio"
      }
    }
  }
}
```

4. Restart Claude Desktop/Code

5. The Reminders tools should now be available!

### Option B: Claude.ai (Web)

1. Start the server:
   ```bash
   npm start
   ```

2. In Claude.ai:
   - Go to Settings
   - Add new MCP connector
   - Enter URL: `http://localhost:3001/mcp`

3. The server must remain running while using Claude.ai

## Step 4: Try It Out!

In Claude Desktop/Code or Claude.ai, try these prompts:

### Create a reminder
```
Create a reminder to "Buy groceries" for tomorrow at 5pm
```

### Search reminders
```
Show me all my incomplete reminders
```

### Get today's tasks
```
What do I need to do today?
```

### Create a list
```
Create a new reminder list called "Vacation Planning" with a blue color
```

### Natural language dates
```
Remind me to call mom next Monday at 2pm
```

## Testing with MCP Inspector

For detailed testing of all 18 tools:

```bash
# Start the server in one terminal
npm start

# In another terminal, run the MCP Inspector
npx @modelcontextprotocol/inspector http://localhost:3001/mcp
```

The inspector provides an interactive UI to:
- Browse all available tools
- Test tool parameters
- See request/response payloads
- Debug issues

## Common Issues

### "Port 3001 already in use"

Another process is using the port. Either:
- Stop the other process
- Or change the port: `PORT=3002 npm start`

### "Reminders app not responding"

1. Open the Reminders app manually
2. Grant necessary permissions in System Settings > Privacy & Security
3. Restart the server

### "Command not found: npx"

Install Node.js from https://nodejs.org (version 18 or higher)

### Tools not showing in Claude

1. Verify the server is running (check health endpoint)
2. Check the config file path is correct
3. Restart Claude Desktop/Code completely
4. Check for typos in the JSON configuration

## Next Steps

- Read [EXAMPLES.md](./EXAMPLES.md) for more usage examples
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for production setup
- Review the full [README.md](./README.md) for all features

## Get Help

If you encounter issues:

1. Check the server logs for errors
2. Test the health endpoint: `curl http://localhost:3001/health`
3. Verify your Node.js version: `node --version` (should be 18+)
4. Check the Reminders app permissions in System Settings
5. Review the troubleshooting section in README.md
