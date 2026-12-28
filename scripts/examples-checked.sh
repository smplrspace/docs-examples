#!/usr/bin/env bash
# Fails when a pull request changes an example and the label `examples checked` was not set on its latest commits.
# Needs GH_TOKEN, GITHUB_REPOSITORY, PR (its number) and HEAD (its latest commit).
set -euo pipefail
api="repos/$GITHUB_REPOSITORY"

changed=$(gh api --paginate "$api/pulls/$PR/files" --jq '.[] | .filename, .previous_filename // empty')
if ! grep -qE '^examples/[^/]+/(ts|js|react)/' <<<"$changed"; then
  echo "No example changes."
  exit 0
fi

# The label counts only if it was set after the latest commits arrived, which is when this workflow first ran on them.
arrived=$(gh api "$api/actions/workflows/checks.yml/runs?head_sha=$HEAD&event=pull_request&per_page=100" --jq '[.workflow_runs[].created_at] | min // ""')
labelled=$(gh api --paginate "$api/issues/$PR/events" --jq '.[] | select(.event == "labeled" and .label.name == "examples checked") | .created_at' | tail -n 1)
labels=$(gh api "$api/issues/$PR/labels" --jq '.[].name')

if grep -qx 'examples checked' <<<"$labels" && [[ -n $arrived && $labelled > $arrived ]]; then
  echo "The examples were checked."
  exit 0
fi
echo "::error::Run the checks on the examples this pull request changes, then set the label 'examples checked' (remove it first if it is already there)."
exit 1
