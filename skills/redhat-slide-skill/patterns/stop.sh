#!/bin/bash

echo "🛑 Stopping Gallery Server..."

# Find and kill python http.server processes in patterns directory
pids=$(pgrep -f "python3 -m http.server" 2>/dev/null)

if [ -z "$pids" ]; then
  echo "No running server found"
else
  echo "$pids" | xargs kill 2>/dev/null
  echo "✓ Server stopped (PID: $pids)"
fi
