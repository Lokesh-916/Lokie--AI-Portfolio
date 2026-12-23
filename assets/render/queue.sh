#!/bin/bash
# Renders every shot, day and night, wide and tall. Safe to stop and start again: finished frames are kept.
cd ~/lokesh-portfolio/v9; mkdir -p final; echo $$ > final/pid
run() { # scene theme-args tall-args n label
  for try in 1 2 3 4 5 6; do
    while [ "$(nvidia-smi --query-gpu=memory.free --format=csv,noheader,nounits | head -1)" -lt 4200 ]; do sleep 20; done
    ../blender/blender -b --factory-startup -P $1.py -- out=final skip=1 noise=.055 spp=48 n=$4 $2 $3 >> final/$1.log 2>&1
    c=$(ls final/$1$5-[0-9][0-9][0-9].webp 2>/dev/null | wc -l); echo "$(date +%H:%M) $1$5 $c/$4" >> final/status; [ "$c" -ge "$4" ] && return; sleep 15
  done; }
declare -A N=([ghats]=64 [forest]=56 [falls]=52 [ladakh]=76 [snow]=48 [camp]=48)
for s in ${S:-ghats falls ladakh camp forest snow}; do run $s theme=day "size=1600x900" ${N[$s]} -day; run $s "" "size=1600x900" ${N[$s]} ""; done
for s in ${S:-ghats falls ladakh camp forest snow}; do run $s theme=day "size=640x1280 tall=1" $((${N[$s]}/2)) -day-tall; run $s "" "size=640x1280 tall=1" $((${N[$s]}/2)) -tall; done
echo FINISHED >> final/status
