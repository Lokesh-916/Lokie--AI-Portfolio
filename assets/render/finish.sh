#!/bin/bash
# finish.sh day|night wide|tall  -> joins the lands, fills in the frames between, and writes the files the site serves
# Needs rife-ncnn-vulkan (model rife-v4.6) and a Pillow with AVIF in ../../venv.
cd ~/lokesh-portfolio/v9; th=$1; sh=$2; t=light; [ $th = night ] && t=dark; J=join/$th-$sh; R=fine/$th-$sh; O=site/$t/$sh; PY=../venv/bin/python; mkdir -p $J $R $O in/$th-$sh
python3 n/join.py take $J $th $sh || exit 1
$PY - $J in/$th-$sh <<'P'
import sys, os, glob
J, I = sys.argv[1:]; F = sorted(glob.glob(J+'/*.png')); odd = sum(int(f[-7:-4]) % 2 for f in F); F = F if odd >= 140 else [f for f in F if int(f[-7:-4]) % 2 == 0]
for f in glob.glob(I+'/*'): os.remove(f)
for k, f in enumerate(F): os.link(os.path.abspath(f), f'{I}/{k:04d}.png')
print('using', len(F)); assert len(F) in (141, 281), len(F)
P
[ $? = 0 ] || exit 1
n=562; [ $sh = tall ] && n=282; D=$(echo ~/lokesh-portfolio/rife/rife-ncnn-vulkan-*/)
if [ $sh = tall ] && [ $(ls in/$th-$sh | wc -l) = 281 ]; then $PY -c "
import glob,os
for k,f in enumerate(sorted(glob.glob('in/$th-$sh/*'))): os.path.lexists(f'$R/{k+1:08d}.png') and os.remove(f'$R/{k+1:08d}.png'); os.symlink(os.path.realpath(f), f'$R/{k+1:08d}.png')"
else (cd $D && ./rife-ncnn-vulkan -i ~/lokesh-portfolio/v9/in/$th-$sh -o ~/lokesh-portfolio/v9/$R -n $n -m rife-v4.6 -g 0 -j 2:2:4 2>&1 | tail -1); fi
$PY - $R $O $((n-1)) ${Q:-50} <<'P'
import sys, os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
R, O, n, q = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
def f(i): Image.open(f'{R}/{i+1:08d}.png').convert('RGB').save(f'{O}/{i:03d}.avif', quality=q, speed=5, max_threads=1); return os.path.getsize(f'{O}/{i:03d}.avif')
if __name__ == '__main__':
    os.nice(10)
    with ProcessPoolExecutor(16) as ex: S = list(ex.map(f, range(n)))
    print('wrote', len(S), round(sum(S)/1e6, 1), 'MB')
P
