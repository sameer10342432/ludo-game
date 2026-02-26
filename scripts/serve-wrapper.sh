#!/bin/bash
pkill -f "node scripts/serve-static.js" 2>/dev/null
sleep 1

setsid node scripts/serve-static.js > /tmp/server.log 2>&1 &
DISOWN_PID=$!
disown $DISOWN_PID

for i in $(seq 1 30); do
  if curl -s -o /dev/null http://localhost:5000/ 2>/dev/null; then
    echo "Server is responding on port 5000"
    break
  fi
  sleep 1
done

trap '' TERM INT HUP

while true; do
  if ! curl -s -o /dev/null http://localhost:5000/ 2>/dev/null; then
    echo "Server not responding, restarting..."
    setsid node scripts/serve-static.js > /tmp/server.log 2>&1 &
    disown $!
    sleep 3
  fi
  sleep 10
done
