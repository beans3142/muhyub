"""2026-12-31 사용자가 버린 그림 가운데 살리기로 고른 것을 여느 사람 그림으로 옮긴다.
Usage: python tools/assets/import_revived_1231.py PICKS_JSON
PICKS_JSON은 [[판정 id, 원본 파일, 메모], ...]. 쓰는 자리와 나이는 사용자의 메모와 그림에 보이는 나이로 아래 표에 정했다.
옮긴 뒤 measure_figures.py, measure_heads.py, gen_portrait_meta.js, gen_art_index.js, build_pieces.cjs를 차례로 돌린다."""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

root = Path(__file__).resolve().parents[2]
picks = {Path(i).stem: Path(src) for i, src, _ in json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))}
F, M = 'female', 'male'
# 원본 이름: (게임 그림 id, 그림 속 나이, 이름, 성별, 키 색 옷, 생김새와 옷을 적은 글)
TABLE = {
    '0650_gk6_c': ('Z_artist_1', 21, '춤추는 무희', F, 0, 'a beautiful dancer, 21: very long black hair with red flowers, violet dress, long white sleeves flying, warm smile'),
    '0867_fb_c': ('Z_artist_2', 23, '소매춤을 추는 기녀', F, 0, 'a beautiful dancing courtesan, 23: black hair in double loops with gold pins, lilac dress with floating ribbons, warm smile'),
    '0656_gk9_a': ('Z_artist_3', 25, '모란 부채를 든 기녀', F, 0, 'a beautiful courtesan, 25: high looped hair with peonies and a gold crown pin, rose silk robe, round fan, calm face'),
    '0652_gk7_b': ('Z_artist_4', 24, '긴 머리의 기녀', F, 0, 'a beautiful courtesan, 24: waist-long loose black hair with a red flower, lilac silk robe with peony embroidery, calm look over the shoulder'),
    '0630_bty6_gk2_a': ('Z_artist_5', 20, '얇은 겉옷의 기녀', F, 0, 'a beautiful courtesan, 20: long black hair with gold pins, violet dress with a sheer overcoat, calm face'),
    '0654_gk7_d': ('Z_artist_6', 28, '모란을 꽂은 기녀', F, 0, 'a beautiful courtesan, 28: high bun with a red peony and tassels, violet silk dress, sly smile'),
    '0641_gk4_a': ('Z_court_1', 24, '궁중의 여인', F, 0, 'a beautiful lady of the inner palace, 24: braided crown of hair with gold pins, wide violet court dress, hands folded, calm face'),
    '0704_out_gD_gisaeng_c0': ('Z_geo_1', 29, '부채를 든 무녀', F, 0, 'a beautiful shaman woman, 29: long black hair with a gold ornament and white ribbon, red and navy ritual robe with gold flowers, folding fan with plum blossoms, cold face'),
    '방소연_노년기_C': ('Z_inn_3', 66, '계산대를 보는 할머니', F, 0, 'a kind old woman who keeps an eating house, 66: grey hair in a bun, grey jacket, cream apron, navy skirt, sitting on a wooden stool with an account book, warm smile'),
    '0346_civ38_r2c__e_poor': ('Z_fish_4', 27, '바다를 내다보는 어촌 여인', F, 0, 'a beautiful woman of a fishing village, 27: braided black hair with a wooden pin, plain grey jacket and skirt blown by sea wind, one hand shading her eyes'),
    '설빙화_B': ('Z_foreign_1', 45, '북해빙궁 궁주', F, 0, 'the mistress of the northern ice palace, ageless: long white hair with a silver circlet, pale blue and white robe with silver embroidery, white fur on one shoulder, a sheathed sword, cold face'),
    '0614_bty4_fb19_c': ('Z_civ_19', 25, '명문가의 규수', F, 0, 'a beautiful daughter of a great house, 25: black hair with gold flower pins, lilac silk robe with gold trim, one hand on a silk curtain, calm face'),
    '0643_gk5_a': ('Z_civ_20', 22, '대감집의 규수', F, 0, 'a beautiful daughter of a rich house, 22: black hair in a low bun with a gold pin, violet silk jacket and wide skirt, hands folded, calm face'),
    '0603_bty2_civ_c': ('Z_civ_21', 20, '머릿수건을 쓴 고운 처녀', F, 1, 'a beautiful village maiden, 20: two loose black braids under a cream kerchief, blue jacket, green skirt, turning back with a warm smile'),
    '0618_bty5_cv19_b': ('Z_civ_22', 26, '낟알을 고르는 고운 여인', F, 1, 'a beautiful village woman, 26: black hair tied low with a wooden pin, blue jacket, green skirt, kneeling with a flat basket of grain, warm smile'),
    '0998_K_sect_tsm': ('Z_civ_23', 82, '지팡이 짚은 늙은이', M, 1, 'a very old man, 82: bald crown, long white beard, bent back, blue robe, green sash, wooden staff, tired face'),
    '0999_K_sect_elf': ('Z_civ_24', 76, '지팡이 짚은 노파', F, 1, 'a hard-eyed old woman, 76: white hair in a small bun, bent back, blue robe, green sash, wooden staff, stern face'),
    '0810_A06_3': ('Z_civ_25', 7, '뾰로통한 부잣집 아이', F, 0, 'a sulky little girl of a rich house, 7: black hair in two loops with ribbons, wine silk robe with peach trim, proud face'),
    '0722_rich-girl-6-sturdy-pointed-chin': ('Z_civ_26', 7, '으스대는 부잣집 아이', F, 0, 'a smug little girl of a rich house, 7: two buns with red ribbons and bells, peach silk robe with gold trim, arms folded, mischievous grin'),
    '0669_A01_2': ('Z_civ_27', 8, '나뭇단을 끄는 어린 거지', M, 1, 'a scowling beggar boy, 8: cropped hair, gap teeth, torn blue jacket, green sash, barefoot, dragging a bundle of sticks'),
    '0672_E04_n2': ('Z_shady_7', 14, '몽둥이를 멘 골목대장', M, 0, 'a street gang boy, 14: cropped hair with a side tuft, a bruise on one cheek, patched brown vest, barefoot, a club over one shoulder, confident grin'),
    '0830_V2_dangsomi_s0': ('Z_tang_1', 7, '당가의 어린 계집아이', F, 0, 'a lively little girl of the Tang clan, 7: two thin black braids, dark green martial clothes, black sash, wrapped shins, a wooden stick in one hand, cheerful grin'),
    '0875_cand_B3_jeong_v11_hat': ('P_fbB_2_jeong_out', 26, '주인공 여 경국지색 B(정파) · 바깥길 옷', F, 1, ''),
}
HEAD = 'NPC portrait kept as drawn from our own earlier drafts, chosen by the user on 2026-12-31. Korean murim webtoon style, full body, transparent background. Character ('
rosters = {n: json.loads((root / 'art' / n).read_text(encoding='utf-8')) for n in ('roster_post.json', 'roster_player.json')}
for stem, (gid, age, ko, sex, keyed, text) in TABLE.items():
    src = picks[stem]
    a = np.array(Image.open(src).convert('RGBA'))
    al = a[..., 3]
    al[al < 48] = 0  # 배경을 지울 때 남은 옅은 얼룩
    lab, n = ndimage.label(al > 0, np.ones((3, 3)))
    size = ndimage.sum(al > 0, lab, range(1, n + 1))
    al[np.isin(lab, 1 + np.where(size < 60)[0])] = 0  # 떨어진 티끌
    a[al == 0] = 0
    im = Image.fromarray(a)
    im = ImageOps.expand(im.crop(im.getbbox()), 12, (0, 0, 0, 0))
    im.thumbnail((760, 960), Image.Resampling.LANCZOS)
    im.save(root / 'art/chars' / (gid + '.png'), optimize=True)
    left, top, right, bottom = im.getbbox()
    head = im.crop((left, top, right, top + int((bottom - top) * .38)))
    ImageOps.contain(head, (180, 180), Image.Resampling.LANCZOS).save(root / 'art/thumbs' / (gid + '.webp'), quality=90)
    rows = rosters['roster_player.json' if gid.startswith('P_') else 'roster_post.json']
    row = next((r for r in rows if r['id'] == gid), None)
    if row is None:
        row = {'id': gid}
        rows.append(row)
    row.update({'ko': ko, 'age': age, 'sex': sex, 'src': src.name, 'srcSha256': hashlib.sha256(src.read_bytes()).hexdigest()})
    if text:
        row['prompt'] = HEAD + ('a man' if sex == M else 'a woman') + '): ' + text + '.'
        if keyed:
            row['pal'] = 'civ'
    print(gid, im.size, n)
for name, d in rosters.items():
    (root / 'art' / name).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
