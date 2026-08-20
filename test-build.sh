#!/bin/bash
npm run build
node dist/server.cjs &
PID=$!
sleep 3
curl -s -X POST http://localhost:3000/api/voice-assistant -H "Content-Type: application/json" -d '{"query":"Test","language":"English"}'
kill $PID
