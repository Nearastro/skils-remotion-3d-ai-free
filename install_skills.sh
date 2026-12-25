#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SKILLS_DIR="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
COMMANDS_DIR="${CLAUDE_COMMANDS_DIR:-$HOME/.claude/commands}"
SKILL_SRC="$HERE/skills/kacaurus-animation-style"
SKILL_DEST="$SKILLS_DIR/kacaurus-animation-style"
COMMAND_SRC="$HERE/claude_commands/KacaurusV1.2.5.md"
COMMAND_DEST="$COMMANDS_DIR/KacaurusV1.2.5.md"

[[ -s "$SKILL_SRC/SKILL.md" ]] || { echo "GAGAL: SKILL.md tidak ditemukan" >&2; exit 1; }
[[ -s "$COMMAND_SRC" ]] || { echo "GAGAL: command file tidak ditemukan" >&2; exit 1; }
mkdir -p "$SKILLS_DIR" "$COMMANDS_DIR"

install_one() {
  local src="$1" dest="$2"
  if [[ -e "$dest" ]]; then
    if [[ -d "$src" && -d "$dest" ]] && diff -qr "$src" "$dest" >/dev/null; then
      echo "SUDAH TERPASANG (identik): $dest"
      return 0
    elif [[ -f "$src" && -f "$dest" ]] && cmp -s "$src" "$dest"; then
      echo "SUDAH TERPASANG (identik): $dest"
      return 0
    else
      echo "KONFLIK: tujuan sudah ada dan berbeda: $dest" >&2
      echo "Tidak ditimpa. Backup atau pindahkan file lama secara manual, lalu jalankan installer lagi." >&2
      return 2
    fi
  fi
  cp -a "$src" "$dest"
  echo "TERPASANG: $dest"
}

install_one "$SKILL_SRC" "$SKILL_DEST"
install_one "$COMMAND_SRC" "$COMMAND_DEST"
echo "Selesai. Mulai Claude Code baru, lalu gunakan /KacaurusV1.2.5."
