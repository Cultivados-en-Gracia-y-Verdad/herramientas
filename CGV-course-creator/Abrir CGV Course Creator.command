#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
url=http://127.0.0.1:1440
if curl -fsS "$url/api/catalog" 2>/dev/null | grep -q '"standardVersion"'; then
  open "$url"
  exit 0
fi
( for i in {1..90}; do
    if curl -fsS "$url/api/catalog" 2>/dev/null | grep -q '"standardVersion"'; then
      open "$url"
      exit 0
    fi
    sleep 1
  done ) &
exec node server.mjs
