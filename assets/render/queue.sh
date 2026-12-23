#!/bin/bash
# Renders everything on the RTX 2000 Ada only, two scenes at a time. Finished frames are skipped, so it can be restarted.
cd "$(dirname "$0")"; export CUDA_VISIBLE_DEVICES=GPU-7c87cbac-3660-15bf-ea66-b3ace5d7d543
run() { s=$1; shift; ../blender/blender -b --factory-startup -P $s.py -- out=out skip=1 noise=.05 spp=56 q=92 $* 2>&1 | grep -E 'DONE|rror' >> log-$W.txt; }
if [ $1 = a ]; then W=a; run lake size=1600x900 n=56; run lake theme=day size=1600x900 n=56; run gallery tall=1 size=640x1280 n=48; run gallery tall=1 theme=day size=640x1280 n=48; run lake tall=1 size=640x1280 n=36; run lake tall=1 theme=day size=640x1280 n=36
else W=b; run pass size=1600x900; run gallery size=1600x900; run board size=1600x900; run pass theme=day size=1600x900; run gallery theme=day size=1600x900; run board theme=day size=1600x900; run pass tall=1 size=640x1280 n=36; run board tall=1 size=640x1280 n=48; run pass tall=1 theme=day size=640x1280 n=36; run board tall=1 theme=day size=640x1280 n=48; fi
echo FINISHED $W >> log-$W.txt
