"""python tracks.py <anchors folder> <dogs.json>: gathers where each dog is in the picture, for the pat buttons"""
import sys, json, glob
out = {}
for sh in ('wide', 'tall'):
    out[sh] = {}
    for f in sorted(glob.glob(f'{sys.argv[1]}/{sh}/*.json')):
        for k, t in json.load(open(f)).items():
            if not t: continue
            k = 'beagle3' if 'camp' in f and k.startswith('beagle') else k; I = sorted(map(int, t)); assert k not in out[sh], k
            out[sh][k] = {'from': I[0], 'at': [[round(v, 3) for v in t[str(i)]] if str(i) in t else 0 for i in range(I[0], I[-1]+1)]}
    print(sh, {k: (v['from'], len(v['at']), max(a[2] for a in v['at'] if a)) for k, v in out[sh].items()})
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'))
