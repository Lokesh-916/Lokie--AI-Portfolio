#!/bin/bash
# finishes each version of the film as soon as its frames are in
cd ~/lokesh-portfolio/v9
for h in h ""; do for v in day:wide night:wide day:tall night:tall; do
  [ "$h$v" = hday:wide ] && continue
  until [ $(grep -c " [a-z]*:$v:$h$" take/status) -ge 6 ]; do sleep 15; done
  l=${v/:/-}; bash n/finish.sh ${v/:/ } > fin-$l$h.log 2>&1; echo "$v:$h $(tail -1 fin-$l$h.log)" >> auto.status
done; done
