#!/bin/bash
# render.sh <name> <w> <h> <scale> [transparent]
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
{ echo '<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500&display=swap" rel="stylesheet"><style>html,body{margin:0;background:transparent;overflow:hidden}svg{display:block;width:'$2'px;height:'$3'px}</style></head><body>'; sed '1,/<\/defs>/{/<svg/!d}' $1.svg | sed '1s/.*/&/' ; echo '</body></html>'; } > _$1.html
# keep the <svg> line but drop the defs line
sed -i '/<defs>/d' _$1.html
bg=""; [ "$5" = transparent ] && bg="--default-background-color=00000000"
"$E" --headless=new --disable-gpu --hide-scrollbars $bg --force-device-scale-factor=$4 --window-size=$2,$3 --virtual-time-budget=4000 --screenshot="D:/AIProdProject/submission/logo/$1.png" "file:///D:/AIProdProject/submission/logo/_$1.html" 2>&1 | tail -1
