#!/bin/zsh
# Simon's own body, from the sources to the five files index.html loads. About
# 90 s, most of it the coat falling on him (3a). Stops at the first failure.
#   MH_SRC   MakeHuman's data folder, SKINS the skins02 one (both CC0, by default
#            under ~/dev/virtualcoffee-sources)
#   BLENDER  4.5 LTS (default /usr/local/bin/blender)
set -e; cd "$(dirname "$0")"; B=${BLENDER:-/usr/local/bin/blender}; mkdir -p out
blend(){ "$B" -b -t 6 -P "$1" > "out/$1.log" 2>&1 || true; grep -q "\] done" "out/$1.log" || { echo "$1 did not finish:"; tail -20 "out/$1.log"; exit 1; }; echo "$1 done"; }
python3 -I s0_sources.py "$(python3 -m site --user-site)" "$PWD/out" ${SKINS:+"${SKINS%/}/"}      # -I: it reads downloaded files
python3 -W ignore s1_corps.py; python3 -W ignore s2_peau.py | tail -1
blend s3a_coupe.py; blend s3b_finitions.py
python3 -W ignore s4_coiffure.py; python3 -W ignore s5_paquet.py
