#!/bin/sh
# 点选改稿：用户在浏览器里点页面的某一块提意见。用法见 ../references/live.md
#   cd <项目或稿件目录> && sh ~/.claude/skills/sheji/scripts/live.sh <live|live-poll|live-complete|live-status|live-server stop> ...
# 只下载 Impeccable（Apache-2.0）的引擎程序，版本和指纹写死；不装它的插件和钩子，不登录，关掉上报。
set -eu
V=0.1.35
case "$(uname -sm)" in
  "Darwin arm64")  A=darwin-arm64; SUM=04bf9aec5d6718aac12c67576d693fee6c7e1b72c6fa98248ab27a69c18d1f34 ;;
  "Darwin x86_64") A=darwin-x64;   SUM=3bce91eaf57f9a1a6395e745236fe5a3238ba6c122098e5a66bcf2cfd511f7e2 ;;
  *) echo "live.sh: 只支持 macOS" >&2; exit 1 ;;
esac
IMPECCABLE_HOME="$HOME/.cache/sheji-live"
BIN="$IMPECCABLE_HOME/$V/impeccable"
if [ ! -x "$BIN" ]; then
  mkdir -p "${BIN%/*}"
  TMP="$BIN.part.$$"
  trap 'rm -f "$TMP"' EXIT
  curl -fsSL --retry 2 -o "$TMP" "https://github.com/pbakaus/impeccable/releases/download/engine-v$V/impeccable-$A"
  [ "$(shasum -a 256 "$TMP" | cut -d' ' -f1)" = "$SUM" ] || { echo "live.sh: 下载的程序指纹不对，没有使用" >&2; exit 1; }
  chmod +x "$TMP"; mv "$TMP" "$BIN"; trap - EXIT
fi
IMPECCABLE_SELF="sh $0" DO_NOT_TRACK=1 IMPECCABLE_NO_TELEMETRY=1
export IMPECCABLE_HOME IMPECCABLE_SELF DO_NOT_TRACK IMPECCABLE_NO_TELEMETRY
exec "$BIN" "$@"
