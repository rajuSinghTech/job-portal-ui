#!/bin/bash
# Claude Code status line: model name + context usage progress bar.
# Reads the JSON payload Claude Code sends on stdin and prints a dimmed,
# single-line status: "<model> [##########] <used>%"

input=$(cat)

if command -v jq >/dev/null 2>&1; then
  model=$(printf '%s' "$input" | jq -r '.model.display_name // "Claude"')
  used=$(printf '%s' "$input" | jq -r '.context_window.used_percentage // 0')
else
  # jq isn't available in this environment; fall back to a plain regex parse.
  model=$(printf '%s' "$input" | grep -oE '"display_name"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed -E 's/.*:[[:space:]]*"([^"]*)"/\1/')
  used=$(printf '%s' "$input" | grep -oE '"used_percentage"[[:space:]]*:[[:space:]]*[0-9.]+' | head -1 | sed -E 's/.*:[[:space:]]*//')
  [ -z "$model" ] && model="Claude"
  [ -z "$used" ] && used=0
fi

# Round percentage to nearest whole number; default to 0 if not numeric.
used_int=$(printf '%.0f' "$used" 2>/dev/null)
[ -z "$used_int" ] && used_int=0

# Build a fixed-width progress bar.
bar_width=10
filled=$(( used_int * bar_width / 100 ))
[ "$filled" -gt "$bar_width" ] && filled=$bar_width
[ "$filled" -lt 0 ] && filled=0
empty=$(( bar_width - filled ))

bar=""
i=0
while [ "$i" -lt "$filled" ]; do bar="${bar}#"; i=$((i + 1)); done
i=0
while [ "$i" -lt "$empty" ]; do bar="${bar}-"; i=$((i + 1)); done

# ANSI colors, tuned for a dimmed terminal palette.
DIM=$'\033[2m'
RESET=$'\033[0m'
CYAN=$'\033[36m'
YELLOW=$'\033[33m'

output="${DIM}${CYAN}${model}${RESET} ${DIM}[${YELLOW}${bar}${DIM}]${RESET} ${DIM}${used_int}%${RESET}"
printf '%s\n' "$output"
