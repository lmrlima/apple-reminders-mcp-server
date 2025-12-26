# Deployment Guide

This guide covers different deployment scenarios for the Apple Reminders MCP Server.

## Table of Contents

- [Development Setup](#development-setup)
- [Claude Desktop Integration](#claude-desktop-integration)
- [Claude Code Integration](#claude-code-integration)
- [Claude.ai Integration](#claudeai-integration)
- [Production Deployment](#production-deployment)
- [Multiple Mac Setup](#multiple-mac-setup)
- [Troubleshooting](#troubleshooting)

## Development Setup

### Local Development

```bash
# Clone the repository
cd ~/Projects/mcp
git clone https://github.com/yourusername/apple-reminders-mcp-server
cd apple-reminders-mcp-server

# Install dependencies
npm install

# Run in development mode (with auto-reload)
npm run watch
```

### Environment Variables

Create a `.env` file (optional):

```bash
# Transport mode: stdio or http
TRANSPORT=http

# HTTP server port (stdio mode ignores this)
PORT=3001

# Enable debug logging
DEBUG=true

# Enable verbose logging
VERBOSE=true
```

Load environment variables:

```bash
# On macOS/Linux
export $(cat .env | xargs)
npm start
```

## Claude Desktop Integration

### Automatic Installation (Recommended)

Use the install script:

```bash
./install.sh
```

The script will:
1. Install dependencies
2. Detect your Claude Desktop config location
3. Update the config with the server entry
4. Provide manual instructions if needed

### Manual Installation

1. **Locate Claude Desktop Config**

   Default location: `~/Library/Application Support/Claude/claude_desktop_config.json`

2. **Add Server Entry**

   ```json
   {
     "mcpServers": {
       "apple-reminders": {
         "command": "npx",
         "args": [
           "tsx",
           "/Users/matthewgrimes/Projects/mcp/apple-reminders-mcp-server/src/index.ts"
         ],
         "env": {
           "TRANSPORT": "stdio"
         }
       }
     }
   }
   ```

   **Important**: Update the path to match your installation directory.

3. **Restart Claude Desktop**

   Completely quit and restart Claude Desktop for changes to take effect.

### Verification

In Claude Desktop, try:
```
List my reminder lists
```

You should see a list of your Apple Reminders lists.

## Claude Code Integration

### Configuration

Claude Code uses a similar configuration format. Check your Claude Code settings for the config file location.

Typical locations:
- `~/.config/claude-code/config.json`
- Project-specific `.claude/config.json`

Add the same configuration as Claude Desktop:

```json
{
  "mcpServers": {
    "apple-reminders": {
      "command": "npx",
      "args": [
        "tsx",
        "/Users/matthewgrimes/Projects/mcp/apple-reminders-mcp-server/src/index.ts"
      ],
      "env": {
        "TRANSPORT": "stdio"
      }
    }
  }
}
```

## Claude.ai Integration

Claude.ai requires the server to run in HTTP mode.

### Quick Setup

1. **Start the Server**

   ```bash
   npm start
   ```

   The server starts on `http://localhost:3001` by default.

2. **Add MCP Connector in Claude.ai**

   - Go to Settings
   - Navigate to MCP Connectors
   - Add new connector
   - URL: `http://localhost:3001/mcp`
   - Name: `Apple Reminders`

3. **Verify Connection**

   Test with: `curl http://localhost:3001/health`

   Expected response:
   ```json
   {"status":"healthy","server":"apple-reminders-mcp-server","version":"1.0.0"}
   ```

### Keep Server Running

The HTTP server must remain running while using Claude.ai. Options:

#### Option 1: Terminal Window
```bash
npm start
# Leave terminal open
```

#### Option 2: Background Process
```bash
npm start &
# Server runs in background
```

#### Option 3: PM2 (Recommended for always-on)

See [Production Deployment](#production-deployment) below.

## Production Deployment

For production or always-on deployment, use a process manager.

### Using PM2

PM2 is a production process manager for Node.js applications.

#### Install PM2

```bash
npm install -g pm2
```

#### Start the Server

```bash
cd ~/Projects/mcp/apple-reminders-mcp-server
pm2 start npm --name "apple-reminders-mcp" -- start
```

#### Manage the Server

```bash
# Check status
pm2 status

# View logs
pm2 logs apple-reminders-mcp

# Restart
pm2 restart apple-reminders-mcp

# Stop
pm2 stop apple-reminders-mcp

# Remove from PM2
pm2 delete apple-reminders-mcp
```

#### Auto-start on Login

```bash
# Save current PM2 processes
pm2 save

# Generate startup script
pm2 startup

# Follow the displayed command (typically requires sudo)
```

Now the server will automatically start when you log in.

### Using macOS LaunchAgent

For native macOS integration, create a LaunchAgent.

#### Create LaunchAgent File

Create: `~/Library/LaunchAgents/com.apple-reminders-mcp.plist`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.apple-reminders-mcp</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/npm</string>
        <string>start</string>
    </array>
    <key>WorkingDirectory</key>
    <string>/Users/matthewgrimes/Projects/mcp/apple-reminders-mcp-server</string>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/Users/matthewgrimes/Library/Logs/apple-reminders-mcp.log</string>
    <key>StandardErrorPath</key>
    <string>/Users/matthewgrimes/Library/Logs/apple-reminders-mcp-error.log</string>
</dict>
</plist>
```

**Update paths** to match your username and npm location (`which npm`).

#### Load the Agent

```bash
# Load the LaunchAgent
launchctl load ~/Library/LaunchAgents/com.apple-reminders-mcp.plist

# Check if it's running
launchctl list | grep apple-reminders-mcp

# View logs
tail -f ~/Library/Logs/apple-reminders-mcp.log
```

#### Manage the Agent

```bash
# Stop the agent
launchctl unload ~/Library/LaunchAgents/com.apple-reminders-mcp.plist

# Restart
launchctl unload ~/Library/LaunchAgents/com.apple-reminders-mcp.plist
launchctl load ~/Library/LaunchAgents/com.apple-reminders-mcp.plist
```

## Multiple Mac Setup

To use the server on multiple Macs:

### Option 1: Install on Each Mac

1. Clone the repository on each Mac
2. Run the install script on each Mac
3. Each Mac runs its own server instance

### Option 2: Network Access (Advanced)

Run the server on one Mac and access from others via network.

**On the server Mac**:

```bash
# Start on all network interfaces
PORT=3001 npm start
```

**On client Macs**:

Update Claude.ai connector URL to:
```
http://[server-mac-ip]:3001/mcp
```

**Security considerations**:
- Only use on trusted networks
- Consider adding authentication
- Use firewall rules to restrict access

### Sync via GitHub

1. **Push from Mac 1**:
   ```bash
   git add .
   git commit -m "Update configuration"
   git push
   ```

2. **Pull on Mac 2**:
   ```bash
   git pull
   npm install
   ```

3. **Run install script on Mac 2**:
   ```bash
   ./install.sh
   ```

## Troubleshooting

### Server Won't Start

**Check Node.js version**:
```bash
node --version
# Should be 18.0.0 or higher
```

**Check port availability**:
```bash
lsof -i :3001
# If something is using the port, either kill it or use a different port
```

**Check dependencies**:
```bash
npm install
```

### Claude Can't Connect (stdio mode)

**Verify config path**:
```bash
cat ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

**Check for JSON syntax errors**:
Use a JSON validator or:
```bash
python3 -m json.tool < ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

**Restart Claude Desktop completely**:
- Quit Claude Desktop
- Ensure it's not running in the background
- Restart

### Claude.ai Can't Connect (HTTP mode)

**Verify server is running**:
```bash
curl http://localhost:3001/health
```

**Check firewall settings**:
Ensure localhost connections are allowed.

**Try different port**:
```bash
PORT=3002 npm start
# Update Claude.ai connector URL to :3002
```

### Permission Issues

**Grant Reminders app permissions**:
1. Open System Settings
2. Go to Privacy & Security
3. Ensure Reminders and Terminal have necessary permissions

**Check script permissions**:
```bash
ls -la install.sh
chmod +x install.sh  # If not executable
```

### Performance Issues

**Increase Node.js memory** (if needed):
```bash
NODE_OPTIONS="--max-old-space-size=4096" npm start
```

**Reduce query limits**:
When searching, use smaller `limit` values.

### Logs and Debugging

**Enable debug mode**:
```bash
DEBUG=true npm start
```

**View PM2 logs**:
```bash
pm2 logs apple-reminders-mcp
```

**View LaunchAgent logs**:
```bash
tail -f ~/Library/Logs/apple-reminders-mcp.log
tail -f ~/Library/Logs/apple-reminders-mcp-error.log
```

**Check macOS Console**:
Open Console.app and filter for "applescript" or "reminders"

## Best Practices

### For Development
- Use `npm run watch` for auto-reload
- Test with MCP Inspector before deploying
- Keep dependencies updated

### For Production
- Use PM2 or LaunchAgent for reliability
- Monitor logs regularly
- Set up log rotation
- Keep backup of configuration

### For Multi-Mac Setup
- Use git for configuration sync
- Document environment-specific settings
- Test after pulling updates
- Keep server versions in sync

## Security Considerations

- **Localhost only**: Default configuration only accepts local connections
- **No authentication**: Add authentication for network access
- **File permissions**: Ensure config files are not world-readable
- **Firewall**: Use macOS firewall to restrict access
- **Updates**: Keep Node.js and dependencies updated

## Performance Tuning

### For Large Reminder Collections

If you have thousands of reminders:

1. **Use filters aggressively**:
   ```json
   {
     "listName": "Work",
     "completed": false,
     "limit": 20
   }
   ```

2. **Reduce limits**:
   Default limit is 50, reduce if experiencing slowness

3. **Cache frequently accessed data**:
   Consider caching list information

4. **Batch operations**:
   When performing multiple updates, do them in sequence rather than parallel to avoid overwhelming AppleScript

