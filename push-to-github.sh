#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

OWNER="mahanrip91"
REPO="mahan-rahimi-portfolio"
FULL_REPO="$OWNER/$REPO"

cd "$(dirname "$0")"

# Android shared storage can trigger Git's dubious-ownership protection.
git config --global --add safe.directory "$PWD" 2>/dev/null || true

if ! command -v git >/dev/null 2>&1; then
  echo "Git نصب نیست. اجرا کن: pkg install git -y"
  exit 1
fi

if ! command -v gh >/dev/null 2>&1; then
  echo "GitHub CLI نصب نیست. اجرا کن: pkg install gh -y"
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "ابتدا وارد حساب GitHub شو..."
  gh auth login
fi

git init -b main >/dev/null 2>&1 || true
if [[ -z "$(git config user.name || true)" ]]; then
  git config user.name "Mahan Rahimi"
fi
CURRENT_EMAIL="$(git config user.email || true)"
if [[ -z "$CURRENT_EMAIL" || "$CURRENT_EMAIL" == "you@example.com" ]]; then
  GH_ID="$(gh api user --jq .id)"
  git config user.email "${GH_ID}+${OWNER}@users.noreply.github.com"
fi
git add .
if ! git diff --cached --quiet; then
  git commit -m "Build Mahan Rahimi personal portfolio"
fi

if gh repo view "$FULL_REPO" >/dev/null 2>&1; then
  echo "Repository already exists; connecting local project..."
  git remote remove origin >/dev/null 2>&1 || true
  git remote add origin "https://github.com/$FULL_REPO.git"
  git push -u origin main
else
  gh repo create "$FULL_REPO" --public --source=. --remote=origin --push
fi

echo
echo "Project pushed successfully."
echo "Repository: https://github.com/$FULL_REPO"
echo "Enabling GitHub Pages..."
if gh api --method POST "repos/$FULL_REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1; then
  echo "GitHub Pages enabled."
else
  echo "Pages may already be enabled or need a moment. Check Settings > Pages if needed."
fi
echo "Expected site URL: https://$OWNER.github.io/$REPO/"
