"""0/5 — the skin's pictures (CC0, MakeHuman community, pack skins02) to plain arrays.
python3 -I s0_sources.py <user site-packages> <out dir>   (-I: downloaded files)"""
import os, sys; sys.path.append(sys.argv[1])
import numpy as np
from PIL import Image
B = sys.argv[3] if len(sys.argv) > 3 else os.path.expanduser("~/dev/virtualcoffee-sources/skins02/skins/")
for k, f in dict(alb="toigo_light_skin_male_bronze/young_lightskinned_male_diffuse_Bronze.png",
                 nrm="mindfront_aksel_skin/Aksel_Skin_NRM.png").items():
    a = np.asarray(Image.open(B + f).convert("RGB")); np.save(sys.argv[2] + "/src_" + k + ".npy", a); print(k, a.shape)
