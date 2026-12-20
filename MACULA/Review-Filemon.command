#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
python3 -B review_book.py filemon --open
echo
read -r "?Press Return to close. "
