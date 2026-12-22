#!/usr/bin/env bash
set -euo pipefail

# Compare the entire push. A docs-only follow-up must not strand an app change.
paths=(. ':(exclude)docs/**' ':(exclude,glob)*.md' ':(exclude).agents/**')
if git diff --quiet "$1" "$2" -- "${paths[@]}"; then
  echo "deploy=false"
elif [[ $? != 1 ]]; then
  exit 1
elif git diff --quiet "$2" origin/main -- "${paths[@]}"; then
  echo "deploy=true"
else
  # A newer app revision has its own checks. Never publish a stale rerun.
  [[ $? == 1 ]] || exit 1
  echo "deploy=false"
fi
