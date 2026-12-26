#!/usr/bin/env bash
# Voz del vídeo 2D: Gemini (voz.sh) → voz/voz.wav + voz/timeline.json/js para el motor 2D.
#   cd <carpeta del vídeo> && bash .../automatizacion/voz2d.sh
# Lee voz.txt (lo que se dice, tal cual). Mismos reintentos ante el 503 de Gemini que voz.sh.
set -euo pipefail
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MOTOR2D="$(cd "$AQUI/../motor2d" && pwd)"
[ -s voz.txt ] || { echo "ERROR: falta voz.txt" >&2; exit 1; }
# «Para qué sirve ese detalle» (26/12): vídeos cortos, de 35 a 48 s
export VOZ_MIN="${VOZ_MIN:-34}" VOZ_MAX="${VOZ_MAX:-52}"
bash "$AQUI/voz.sh" voz.txt
PY=python3; command -v python3 >/dev/null || PY=python
"$PY" "$MOTOR2D/scripts/voz_gemini.py" .
