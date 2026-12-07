#!/bin/sh
# Install NSI Games SDK files and the nsigames-creator agent skill locally.
# Usage (from cloned repo):
#   sh ./scripts/install.sh
# Env vars:
#   NSI_SDK_PREFIX=/custom/path   NSI_NO_SKILLS=1
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
repo_root=$(CDPATH= cd -- "$script_dir/.." && pwd)
prefix="${NSI_SDK_PREFIX:-$HOME/.nsigames/sdk}"
skill_src="$repo_root/skills/nsigames-creator"

if [ ! -f "$skill_src/SKILL.md" ]; then
  printf '%s\n' "nsigames-sdk: missing $skill_src/SKILL.md" >&2
  exit 1
fi

mkdir -p "$prefix"
for dir_name in types schemas templates skill skills; do
  if [ -d "$repo_root/$dir_name" ]; then
    rm -rf "${prefix:?}/$dir_name"
    cp -R "$repo_root/$dir_name" "$prefix/$dir_name"
  fi
done
for file_name in llms.txt package.json LICENSE README.md; do
  if [ -f "$repo_root/$file_name" ]; then
    cp "$repo_root/$file_name" "$prefix/$file_name"
  fi
done
printf '%s\n' "nsigames-sdk: installed SDK files to $prefix"

if [ -z "${NSI_NO_SKILLS:-}" ]; then
  for root_dir in "$HOME/.claude/skills" "$HOME/.agents/skills"; do
    mkdir -p "$root_dir"
    rm -rf "$root_dir/nsigames-creator"
    cp -R "$skill_src" "$root_dir/nsigames-creator"
    printf '%s\n' "nsigames-sdk: installed skill nsigames-creator -> $root_dir/nsigames-creator"
  done
  for optional_parent in "$HOME/.cursor" "$HOME/.gemini/antigravity"; do
    if [ -d "$optional_parent" ]; then
      mkdir -p "$optional_parent/skills"
      rm -rf "$optional_parent/skills/nsigames-creator"
      cp -R "$skill_src" "$optional_parent/skills/nsigames-creator"
      printf '%s\n' "nsigames-sdk: installed skill nsigames-creator -> $optional_parent/skills/nsigames-creator"
    fi
  done
fi

if command -v nsi >/dev/null 2>&1; then
  printf '%s\n' "nsigames-sdk: detected nsi CLI ($(command -v nsi)); run 'nsi login' and 'nsi mcp'."
else
  printf '%s\n' "nsigames-sdk: use hosted MCP https://nsigames.com/mcp (with start_device_auth + poll_device_auth) and multipart POST https://nsigames.com/v1/submit."
fi
