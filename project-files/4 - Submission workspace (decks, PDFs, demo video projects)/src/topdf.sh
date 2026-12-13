#!/bin/bash
# usage: topdf.sh <page.html> <Output-name>   -> D:\AIProdProject\submission\<Output-name>.pdf
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
out="D:/AIProdProject/submission/$2.pdf"
"$E" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=4000 --print-to-pdf="$out" "file:///D:/AIProdProject/submission/src/$1" 2>&1 | tail -1
