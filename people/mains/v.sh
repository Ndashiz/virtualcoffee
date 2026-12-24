blender -b --python-exit-code 1 -P mains.py -- $1 2>&1 | grep -v "^$\|Blender 4\|Saving\|Saved\|weight by" | tail -${N:-12}
