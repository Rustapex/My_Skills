#!/bin/bash
# Red Hat Slide Gallery Server Launcher

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PORT=8091
LOG_FILE="$ROOT_DIR/gallery/server.log"
PID_FILE="$ROOT_DIR/gallery/.server.pid"

case "${1:-start}" in
  start)
    if [ ! -d "$ROOT_DIR/node_modules" ]; then
      echo "📦 Installing dependencies..."
      npm install --prefix "$ROOT_DIR"
    fi

    if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
      echo "✅ Already running (PID: $(cat "$PID_FILE")) http://localhost:$PORT"
      exit 0
    fi

    if lsof -i :$PORT -t &>/dev/null; then
      echo "⚠️  Port $PORT in use. Killing..."
      kill $(lsof -i :$PORT -t) 2>/dev/null
      sleep 1
    fi

    nohup node "$ROOT_DIR/gallery/server.js" > "$LOG_FILE" 2>&1 &
    echo $! > "$PID_FILE"
    sleep 1

    if kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
      open "http://localhost:$PORT" 2>/dev/null || xdg-open "http://localhost:$PORT" 2>/dev/null
      echo "🚀 Gallery running (PID: $(cat "$PID_FILE")) http://localhost:$PORT"
      echo "   Log: $LOG_FILE"
      echo "   Stop: $0 stop"
    else
      echo "❌ Server failed to start. Check $LOG_FILE"
      rm -f "$PID_FILE"
      exit 1
    fi
    ;;

  stop)
    if [ -f "$PID_FILE" ]; then
      PID=$(cat "$PID_FILE")
      if kill -0 "$PID" 2>/dev/null; then
        kill "$PID"
        echo "🛑 Stopped (PID: $PID)"
      else
        echo "⚠️  Process $PID not running"
      fi
      rm -f "$PID_FILE"
    else
      echo "⚠️  No PID file found"
    fi
    ;;

  restart)
    "$0" stop
    sleep 1
    "$0" start
    ;;

  status)
    if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
      echo "✅ Running (PID: $(cat "$PID_FILE")) http://localhost:$PORT"
    else
      echo "⛔ Not running"
      rm -f "$PID_FILE" 2>/dev/null
    fi
    ;;

  *)
    echo "Usage: $0 {start|stop|restart|status}"
    exit 1
    ;;
esac
