#!/bin/sh
# 一屏一屏截一个页面，再拼成一张总图 stitch.png。
#   sh ~/.claude/skills/sheji/scripts/screens.sh <页面文件或网址> <输出目录> [尺寸，默认 1728x950] [最多几屏，默认 16]
# 每次往下滚 0.7 屏，所以会停在板块中间，和人滚动时一样。滚到底就停。
set -eu
[ $# -ge 2 ] || { sed -n '2,4p' "$0"; exit 1; }
page=$1 out=$2 size=${3:-1728x950} max=${4:-16}
here=$(cd "$(dirname "$0")" && pwd)
case "$size" in [0-9]*x[0-9]*) ;; *) echo "尺寸写成 宽x高，例如 1728x950" >&2; exit 1 ;; esac
step=$(( ${size#*x} * 7 / 10 ))
mkdir -p "$out"
rm -f "$out"/page-s[0-9][0-9].png "$out"/stitch.png
set --
i=0
while [ "$i" -lt "$max" ]; do
  set -- "$@" --steps "$(printf 's%02d' "$i"): scroll $(( i * step )); wait 900"
  i=$(( i + 1 ))
done
node "$here/shoot.mjs" "$page" --size "$size" "$@" --out "$out" > "$out/screens.log" 2>&1 || { cat "$out/screens.log" >&2; exit 1; }
# 滚到底以后的图都一样，去掉重复的
prev=
set --
n=0
end=
for f in "$out"/page-s[0-9][0-9].png; do
  if [ -n "$prev" ] && cmp -s "$prev" "$f"; then rm -f "$f"; end=1; continue; fi
  prev=$f
  n=$(( n + 1 ))
  set -- "$@" --stitch "$f" --label "$n"
done
node "$here/shoot.mjs" "$@" --columns 3 --out "$out" >> "$out/screens.log" 2>&1
echo "$n 张，总图 $out/stitch.png，检查结果 $out/screens.log"
[ -n "$end" ] || echo "注意：截满 $max 屏还没确认到底，页面更长就把第 4 个参数调大" >&2
