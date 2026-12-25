"""python strip.py <numbered png folder> <out folder> [crf]
Turns the finished frames into short pieces of video, eight frames each, that the site can decode on the graphics chip.
Each piece: the number of frames, the size of every frame, then the frames themselves (H.264, Annex B)."""
import sys, os, struct, subprocess, glob
src, out, crf = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else '23'; G = 8
import imageio_ffmpeg
N = 561; os.makedirs(out, exist_ok=True)
raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-framerate', '30', '-i', src+'/%08d.png', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-frames:v', str(N), '-c:v', 'libx264', '-preset', 'slow', '-crf', crf,
    '-g', str(G), '-keyint_min', str(G), '-sc_threshold', '0', '-bf', '0', '-profile:v', 'high', '-level', '4.0', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-x264-params', 'aud=1:repeat-headers=1:threads=8', '-f', 'h264', '-'], capture_output=True, check=True).stdout
at = []; i = raw.find(b'\0\0\0\1\x09')
while i >= 0: at.append(i); i = raw.find(b'\0\0\0\1\x09', i+5)
F = [raw[a:b] for a, b in zip(at, at[1:]+[len(raw)])]; assert len(F) == N, (len(F), N)
for f in glob.glob(out+'/*.bin'): os.remove(f)
for k in range(0, N, G):
    p = F[k:k+G]; open(f'{out}/{k//G:03d}.bin', 'wb').write(struct.pack(f'<{len(p)+1}I', len(p), *map(len, p))+b''.join(p))
print('strip', N, 'frames', round(len(raw)/1e6, 1), 'MB')
