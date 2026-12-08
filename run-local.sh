#!/data/data/com.termux/files/usr/bin/bash
set -e
cd "$(dirname "$0")"
echo "Portfolio is running at http://127.0.0.1:8080"
echo "Press CTRL+C to stop the local preview."
python -m http.server 8080 --bind 127.0.0.1
