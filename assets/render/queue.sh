#!/bin/bash
# Renders the whole ride, day and night, wide and tall, every second frame first, then the gaps. Safe to stop and start again: finished frames are kept.
cd ~/lokesh-portfolio/v9/n; mkdir -p ../take; echo $$ > ../take/pid
one() { IFS=: read s th sh half <<< "$1"; a="size=1600x900"; [ $sh = tall ] && a="size=640x1280 tall=1"; [ $th = day ] && a="$a theme=day"
  for try in 1 2 3 4; do
    while [ "$(nvidia-smi --query-gpu=memory.free --format=csv,noheader,nounits | head -1)" -lt 3500 ]; do sleep 15; done
    nice ../../blender/blender -b --factory-startup -P $s.py -- out=../take skip=1 noise=.08 spp=28 $a ${half:+half=1} >> ../take/$s-$th-$sh.log 2>&1 && ! tail -5 ../take/$s-$th-$sh.log | grep -q rror && break; sleep 10
  done; echo "$(date +%H:%M) $1" >> ../take/status; }
export -f one
for half in h ''; do for v in ${V:-day:wide night:wide day:tall night:tall}; do for s in ${S:-forest ghats falls ladakh snow camp}; do echo $s:$v:${half}; done; done | xargs -P ${P:-2} -I{} bash -c 'one {}'
[ -z "$half" ] || echo HALF >> ../take/status; done
echo FINISHED >> ../take/status
