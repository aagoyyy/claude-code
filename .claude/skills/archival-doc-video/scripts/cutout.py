# Potong latar foto arsip jadi PNG transparan untuk cut() di core.js.
#   pip install rembg   (model diunduh otomatis saat pertama dipakai)
#   python3 cutout.py isnet-general-use raw/foto.jpg:cut/nama.png [src:dst ...]
# Model: isnet-general-use (paling rapi untuk foto lama), u2net_human_seg (khusus orang).
# Ukuran yang dicetak -> masukkan ke tabel IMG di core.js/core3.js: nama:[w,h]
import sys
from rembg import remove, new_session
from PIL import Image
sess=new_session(sys.argv[1])
for pair in sys.argv[2:]:
    src,dst=pair.split(':')
    im=Image.open(src).convert('RGB')
    out=remove(im,session=sess,post_process_mask=True)
    bb=out.getbbox(); out=out.crop(bb); out.save(dst); print(dst,out.size)
