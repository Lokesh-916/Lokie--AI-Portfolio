#!/bin/bash
# Renders the whole film. queue.sh lane jobs...   job = scene:theme:shape
cd ~/lokesh-portfolio/v7; export CUDA_VISIBLE_DEVICES=GPU-7c87cbac-3660-15bf-ea66-b3ace5d7d543
lane=$1; shift
for j in "$@"; do IFS=: read s t k <<< "$j"
  a="theme=$t out=$PWD/out q=96 skip=1"; [ $k = tall ] && a="$a tall=1 size=720x1280 spp=48 noise=.035 step=2" || a="$a size=1600x900 spp=56 noise=.035"
  ../blender/blender -b --factory-startup -P $s.py -- $a 2>&1 | grep -E 'DONE|rror' >> log-$lane.txt
done; echo FINISHED >> log-$lane.txt
