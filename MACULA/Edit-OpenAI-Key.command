#!/bin/zsh
set -eu
umask 077
folder="$HOME/Library/Application Support/MACULA"
mkdir -p "$folder"
file="$folder/.env"
if [[ ! -e "$file" ]]; then
    set -C
    printf 'OPENAI_API_KEY=\n' > "$file"
fi
chmod 600 "$file"
open -t "$file"
