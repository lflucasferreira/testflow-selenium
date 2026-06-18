#!/usr/bin/env bash
set -eo pipefail

if [[ $# -eq 0 ]]; then
  exec npx mocha
fi

exec npx mocha "$@"
