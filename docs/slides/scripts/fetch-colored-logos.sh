#!/usr/bin/env bash
# Fetch brand-colored SVGs from Simple Icons CDN (official brand colors)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="${ROOT}/assets/logos"
ICONS="${ROOT}/assets/icons"
PW_ICONS="$(cd "${ROOT}/../../../testflow-playwright/docs/slides/assets/icons" 2>/dev/null && pwd || true)"
mkdir -p "${DIR}" "${ICONS}"

fetch() {
  local dest="$1"
  local slug="$2"
  local color="$3"
  if curl -fsSL "https://cdn.simpleicons.org/${slug}/${color}" -o "${dest}"; then
    echo "✓ $(basename "${dest}")"
  else
    echo "⚠ skipped $(basename "${dest}") (${slug})"
  fi
}

fetch "${DIR}/selenium.svg" selenium 43B02A
fetch "${DIR}/mocha.svg" mocha 8D6748
fetch "${DIR}/mochajs.svg" mocha 8D6748
fetch "${DIR}/chai.svg" chai A30701
fetch "${DIR}/nodejs.svg" nodedotjs 339933
fetch "${DIR}/npm.svg" npm CB3837
fetch "${DIR}/docker.svg" docker 2496ED
fetch "${DIR}/git.svg" git F05032
fetch "${DIR}/homebrew.svg" homebrew FBB040
fetch "${DIR}/googlechrome.svg" googlechrome 4285F4
fetch "${DIR}/firefox.svg" firefox FF7139
fetch "${DIR}/safari.svg" safari 006CFF
fetch "${DIR}/typescript.svg" typescript 3178C6
fetch "${DIR}/github.svg" github 181717
fetch "${DIR}/githubactions.svg" githubactions 2088FF
fetch "${DIR}/vscode.svg" visualstudiocode 007ACC
fetch "${DIR}/cursor.svg" cursor 000000
fetch "${DIR}/linux.svg" linux FCC624
fetch "${DIR}/macos.svg" apple FFFFFF
fetch "${DIR}/ios.svg" apple FFFFFF
fetch "${DIR}/macos-light.svg" apple 000000
fetch "${DIR}/ios-light.svg" apple 000000
fetch "${DIR}/revealjs.svg" revealdotjs F2E142

fetch "${ICONS}/selenium.svg" selenium 43B02A
fetch "${ICONS}/mocha.svg" mocha 8D6748
fetch "${ICONS}/chai.svg" chai A30701

curl -fsSL "https://cdn.simpleicons.org/selenium/43B02A" -o "${ROOT}/assets/selenium-logo.svg"
echo "✓ selenium-logo.svg"

copy_fallback() {
  local name="$1"
  local src="${PW_ICONS}/${name}"
  [ -f "${src}" ] || return 0
  [ ! -f "${ICONS}/${name}" ] && cp "${src}" "${ICONS}/${name}" && echo "↪ icons/${name} (fallback)"
  [ ! -f "${DIR}/${name}" ] && cp "${src}" "${DIR}/${name}" && echo "↪ logos/${name} (fallback)"
}

if [ -n "${PW_ICONS}" ] && [ -d "${PW_ICONS}" ]; then
  for icon in allure.svg testflow.svg visualstudiocode.svg revealjs.svg; do
    copy_fallback "${icon}"
  done
  [ ! -f "${DIR}/vscode.svg" ] && [ -f "${PW_ICONS}/visualstudiocode.svg" ] && \
    cp "${PW_ICONS}/visualstudiocode.svg" "${DIR}/vscode.svg" && echo "↪ logos/vscode.svg (fallback)"
fi

echo "Done — logos in ${DIR} and ${ICONS}"
