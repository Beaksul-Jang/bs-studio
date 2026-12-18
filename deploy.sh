#!/usr/bin/env bash
# 백설 사진공방 홈페이지 → GitHub Pages 배포 스크립트
# 사용법: bash deploy.sh
# 미리 해 둘 일: GitHub에 Beaksul-Jang/bs-studio 저장소를 만들고 Pickle(GitHub 연결)에 공유
# (https://github.com/apps/pickle/installations/new)
#
# 하는 일: 1) 저장소 확인 2) main 브랜치 커밋·푸시 3) GitHub Pages 활성화
set -euo pipefail

OWNER="Beaksul-Jang"
REPO="bs-studio"
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"

echo "▶ 1/3 저장소 확인: $OWNER/$REPO"
if ! gh api "repos/$OWNER/$REPO" >/dev/null 2>&1; then
  echo "  ✖ 저장소를 볼 수 없습니다. github.com/new 에서 공개 저장소 $OWNER/$REPO 를 만들고"
  echo "    Pickle GitHub 연결에 이 저장소를 공유한 뒤 다시 실행해 주세요."
  echo "    (https://github.com/apps/pickle/installations/new)"
  exit 1
fi
echo "  저장소 확인 OK"

echo "▶ 2/3 커밋·푸시"
if [ ! -d .git ]; then
  git init -b main
fi
git config user.name "Beaksul-Jang"
git config user.email "370601487+Beaksul-Jang@users.noreply.github.com"
git add -A
git commit -m "백설 사진공방 홈페이지 초기 배포" || true
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$OWNER/$REPO.git"
git push -u origin main

echo "▶ 3/3 GitHub Pages 활성화"
if ! gh api -X POST "repos/$OWNER/$REPO/pages" \
  -H "Accept: application/vnd.github+json" \
  --input - <<'JSON'
{"source":{"branch":"main","path":"/"}}
JSON
then
  echo "  ⚠ Pages 자동 활성화 권한이 없습니다(pages=write 403)."
  echo "    파일 푸시는 끝났어요. 저장소 Settings → Pages 에서"
  echo "    Source: Deploy from a branch / Branch: main / / (root) 로 한 번만 켜 주세요."
  echo "    https://github.com/$OWNER/$REPO/settings/pages"
  exit 0
fi

echo "✅ 배포 요청 완료: https://beaksul-jang.github.io/$REPO/"
echo "   (Pages 첫 배포는 1~2분 걸릴 수 있습니다)"
