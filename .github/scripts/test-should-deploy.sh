#!/usr/bin/env bash
set -euo pipefail

# A branch checkout can rewind origin/main to the triggering SHA on a rerun.
# Both comparisons need the current remote tip and a detached checkout.
ruby -ryaml -e '
  {"ci" => "ready", "deploy" => "production"}.each do |workflow, job|
    steps = YAML.load_file(".github/workflows/#{workflow}.yml").fetch("jobs").fetch(job).fetch("steps")
    checkout = steps.find { |step| step["uses"]&.start_with?("actions/checkout@") }
    inputs = checkout.fetch("with")
    abort "#{job} must preserve origin/main" unless inputs["ref"] == "${{ github.sha }}" && inputs["fetch-depth"] == 0
  end
'

script="$PWD/.github/scripts/should-deploy.sh"
repo=$(mktemp -d)
trap 'rm -rf "$repo"' EXIT
cd "$repo"
git init -q -b main
git config user.name CI
git config user.email ci@example.invalid

revision() {
  echo "$1" >> "$2"
  git add "$2"
  git commit -qm "$1"
  git update-ref refs/remotes/origin/main HEAD
  git rev-parse HEAD
}

expect_deploy() {
  local actual
  actual=$(bash "$script" "$1" "$2")
  [[ "$actual" == "deploy=$3" ]] || {
    echo "Expected deploy=$3 for $1..$2, got $actual" >&2
    exit 1
  }
}

base=$(revision initial app)
release=$(revision feature app)
expect_deploy "$base" "$release" true
docs=$(revision instructions README.md)
expect_deploy "$release" "$docs" false
expect_deploy "$base" "$docs" true
expect_deploy "$base" "$release" true
expect_deploy "$release" origin/main false

latest=$(revision fix app)
git checkout -q --detach "$release"
expect_deploy "$base" "$release" false
expect_deploy "$release" origin/main true
expect_deploy "$docs" "$latest" true
if bash "$script" missing HEAD 2>/dev/null; then
  echo "An invalid revision must fail the job" >&2
  exit 1
fi
