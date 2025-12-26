#!/bin/bash

# Apple Reminders MCP Server - Quick Install Script
# Usage: ./install.sh [--claude-desktop] [--claude-code]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🚀 Installing Apple Reminders MCP Server..."

# Check Node.js version
echo "🔍 Checking Node.js version..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18 or higher."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher required (found v$NODE_VERSION)"
    exit 1
fi

echo "✅ Node.js v$(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Note: We use tsx instead of building
echo "✅ Dependencies installed (using tsx for runtime)"

# Function to update Claude Desktop config
setup_claude_desktop() {
    CONFIG_FILE="$HOME/Library/Application Support/Claude/claude_desktop_config.json"

    if [ ! -f "$CONFIG_FILE" ]; then
        echo "⚠️  Claude Desktop config not found. Creating..."
        mkdir -p "$(dirname "$CONFIG_FILE")"
        echo '{}' > "$CONFIG_FILE"
    fi

    echo "⚙️  Configuring Claude Desktop..."

    # Use jq if available, otherwise manual edit
    if command -v jq &> /dev/null; then
        tmp=$(mktemp)
        jq --arg path "$SCRIPT_DIR/src/index.ts" \
           '.mcpServers["apple-reminders"] = {
              "command": "npx",
              "args": ["tsx", $path],
              "env": {"TRANSPORT": "stdio"}
            }' "$CONFIG_FILE" > "$tmp"
        mv "$tmp" "$CONFIG_FILE"
        echo "✅ Claude Desktop configured!"
    else
        echo "⚠️  jq not found. Please manually add this to $CONFIG_FILE:"
        echo ""
        echo '{
  "mcpServers": {
    "apple-reminders": {
      "command": "npx",
      "args": ["tsx", "'$SCRIPT_DIR'/src/index.ts"],
      "env": {"TRANSPORT": "stdio"}
    }
  }
}'
    fi
}

# Function to update Claude Code config
setup_claude_code() {
    CONFIG_FILE="$HOME/.config/claude/config.json"

    if [ ! -f "$CONFIG_FILE" ]; then
        echo "⚠️  Claude Code config not found at $CONFIG_FILE"
        echo "ℹ️  Trying alternate location..."
        CONFIG_FILE="$HOME/Library/Application Support/Claude Code/config.json"

        if [ ! -f "$CONFIG_FILE" ]; then
            echo "⚠️  Creating config file..."
            mkdir -p "$(dirname "$CONFIG_FILE")"
            echo '{}' > "$CONFIG_FILE"
        fi
    fi

    echo "⚙️  Configuring Claude Code..."

    if command -v jq &> /dev/null; then
        tmp=$(mktemp)
        jq --arg path "$SCRIPT_DIR/src/index.ts" \
           '.mcpServers["apple-reminders"] = {
              "command": "npx",
              "args": ["tsx", $path],
              "env": {"TRANSPORT": "stdio"}
            }' "$CONFIG_FILE" > "$tmp"
        mv "$tmp" "$CONFIG_FILE"
        echo "✅ Claude Code configured!"
    else
        echo "⚠️  jq not found. Please manually add config to $CONFIG_FILE"
    fi
}

# Test server startup
test_server() {
    echo ""
    echo "🧪 Testing server startup..."

    # Start server in background
    npm start &
    SERVER_PID=$!

    # Wait for server to start
    sleep 3

    # Test health endpoint
    if curl -s http://localhost:3001/health > /dev/null; then
        echo "✅ Server started successfully!"
    else
        echo "⚠️  Server may have issues starting. Check the logs."
    fi

    # Kill test server
    kill $SERVER_PID 2>/dev/null || true
    sleep 1
}

# Parse arguments
SETUP_DESKTOP=false
SETUP_CODE=false
RUN_TEST=false

if [ $# -eq 0 ]; then
    # No arguments, ask user
    read -p "Configure for Claude Desktop? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        SETUP_DESKTOP=true
    fi

    read -p "Configure for Claude Code? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        SETUP_CODE=true
    fi

    read -p "Test server startup? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        RUN_TEST=true
    fi
else
    # Process command line arguments
    for arg in "$@"; do
        case $arg in
            --claude-desktop)
                SETUP_DESKTOP=true
                ;;
            --claude-code)
                SETUP_CODE=true
                ;;
            --test)
                RUN_TEST=true
                ;;
        esac
    done
fi

# Run setup
if [ "$SETUP_DESKTOP" = true ]; then
    setup_claude_desktop
fi

if [ "$SETUP_CODE" = true ]; then
    setup_claude_code
fi

if [ "$RUN_TEST" = true ]; then
    test_server
fi

echo ""
echo "✨ Installation complete!"
echo ""
echo "📍 Server installed at: $SCRIPT_DIR"
echo ""

if [ "$SETUP_DESKTOP" = true ]; then
    echo "🔄 Please restart Claude Desktop for changes to take effect"
    echo "   (Quit completely and restart)"
fi

if [ "$SETUP_CODE" = true ]; then
    echo "🔄 Claude Code may need to be restarted"
fi

echo ""
echo "🎯 Quick Commands:"
echo "   npm start          # Start server (HTTP mode, port 3001)"
echo "   npm run dev        # Start in development mode"
echo "   npm run watch      # Start with auto-reload"
echo ""
echo "📚 Documentation:"
echo "   README.md          # Full documentation"
echo "   QUICKSTART.md      # Quick start guide"
echo "   EXAMPLES.md        # Usage examples"
echo "   DEPLOYMENT.md      # Deployment guide"
echo ""
echo "🔗 Test the server:"
echo "   npm start &"
echo "   curl http://localhost:3001/health"
echo ""
echo "🎉 Happy reminders managing!"
