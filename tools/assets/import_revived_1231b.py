"""2026-12-31 사용자가 비교 화면에서 두 번째로 살리기로 고른 그림(살림)과, 색을 못 갈아입어 미뤄 둔 그림(보류)을 옮긴다.
Usage: python tools/assets/import_revived_1231b.py PICKS_JSON
PICKS_JSON은 {번호: 원본 파일}. 자리와 나이는 사용자의 메모와 그림에 보이는 나이로 정했다.
key가 있는 그림은 옷의 한 갈래를 키 파랑으로 물들여 문파 색을 갈아입게 한다(ui/core.js PAL). tools/assets/palette_swap.py의 키 색과 같은 띠다.
옮긴 뒤 measure_figures.py, measure_heads.py, gen_portrait_meta.js, gen_art_index.js, build_pieces.cjs를 차례로 돌린다."""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

root = Path(__file__).resolve().parents[2]
picks = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
F, M = 'female', 'male'
# 번호: (게임 그림 id, 그림 속 나이, 이름, 성별, 키 색 옷, 생김새와 옷)
TABLE = {
    0: ('Z_civ_28', 8, '손 흔드는 마을 사내아이', M, 0, 'a cheerful village boy, 8: messy hair in two small knots, dark blue jacket, rolled trousers, waving one hand'),
    1: ('Z_black_19', 38, '큰 칼을 멘 사파 무인', M, 1, 'a burly fighter, 38: receding hair, heavy scowl, sleeveless blue robe, green sash, a broad sword on his back'),
    3: ('Z_shady_8', 31, '잔을 든 루주', F, 0, 'the mistress of a pleasure house, 31: long black hair with gold pins, sheer violet silk robe, a small wine cup in one hand, sly smile'),
    4: ('Z_civ_29', 8, '뾰로통한 부잣집 사내아이', M, 0, 'a chubby boy of a rich house, 8: shaved sides and a small topknot, red silk coat with fur collar, sulky face'),
    5: ('Z_civ_30', 8, '손 흔드는 마을 계집아이', F, 0, 'a cheerful village girl, 8: one thin braid, faded red flower jacket, one bare foot, waving one hand'),
    6: ('Z_village_6', 72, '고을의 원로', M, 1, 'an old elder of a county town, 72: bald crown with a tiny topknot, white moustache, broad belly, blue robe, green sash, horsetail whisk, calm face'),
    8: ('Z_merchant_4', 54, '지도를 든 상단 주인', F, 1, 'the owner of a trading house, 54: grey short-tied hair, blue robe, green sash, a rolled map in her arms, warm smile'),
    11: ('Z_craft_5', 24, '찻주전자를 든 젊은 도공', M, 0, 'a young potter, 24: long thin neck, buck teeth, brown jacket, stained apron, holding a blue and white porcelain teapot, warm smile'),
    12: ('Z_civ_31', 13, '도끼를 멘 산골 아이', M, 0, 'a small wiry farm boy, 13: sun-tanned, gap teeth, patched sleeveless jacket, barefoot, an axe over one shoulder, grin'),
    13: ('Z_civ_32', 8, '뒷짐 진 부잣집 아이', M, 0, 'a small round boy of a rich house, 8: topknot, red silk coat with fur collar and gold trim, shy smile'),
    15: ('Z_civ_33', 14, '고운 얼굴의 거지 소녀', F, 0, 'a pretty beggar girl, 14: long loose black braid, a smudged cheek, patched wine jacket, rolled grey trousers, barefoot, looking back'),
    17: ('Z_civ_34', 10, '부채를 든 부잣집 계집아이', F, 0, 'a delicate girl of a rich house, 10: looped hair with flowers, peach silk robes, a round fan, solemn little face'),
    18: ('Z_civ_35', 7, '팔짱 낀 가난한 계집아이', F, 0, 'a skinny poor girl, 7: two side tufts, patched brown clothes, one sandal, arms folded, surprised face'),
    19: ('Z_beggar_7', 32, '도끼를 멘 개방 여걸', F, 0, 'a strong woman fighter of the beggar sect, 32: red headscarf, patched armour and rags, a gourd at the belt, a big axe over one shoulder, proud face'),
    20: ('Z_black_20', 30, '대도를 멘 산적', M, 0, 'a mountain bandit, 30: wild black hair, tiger-striped vest, bandaged arms, a huge sabre across the shoulders, proud grin'),
    21: ('Z_civ_36', 8, '통통한 가난한 집 아이', M, 0, 'a chubby poor boy, 8: bowl-cut hair, torn green jacket, patched trousers, barefoot, looking aside'),
    22: ('Z_artist_7', 29, '비파를 든 예인', F, 0, 'a musician courtesan, 29: high bun with a red flower, wine red silk robe, a pipa in one hand, sly smile'),
    23: ('K_sect_tsm_3', 80, '정파 문파 태상장로 남 얼굴3', M, 1, 'a supreme elder of an orthodox sect, 80: bald crown, very long white beard, plain blue robe, green sash, horsetail whisk'),
    24: ('Z_black_21', 48, '불붙은 부적을 든 사파 방사', M, 0, 'a dark sorcerer, 48: yellow headband, ragged black robe hung with paper charms, burning talismans in one hand, a short axe in the other, sly face'),
    25: ('Z_artist_8', 17, '어린 기녀', F, 0, 'a young courtesan, 17: long black hair with white flowers, lilac dress with sheer sleeves, a fan at her chin, shy smile'),
    27: ('Z_civ_37', 18, '땋은 머리의 마을 처녀', F, 1, 'a pretty village maiden, 18: one long braid, blue jacket, long green skirt, bright smile'),
    28: ('Z_civ_38', 6, '한쪽 신을 잃은 계집아이', F, 0, 'a sturdy poor girl, 6: loose bobbed hair, patched brown clothes, one bare foot, surprised face'),
    29: ('Z_civ_39', 10, '짓궂게 웃는 마을 아이', M, 0, 'a tall village boy, 10: small topknot, dark blue jacket, hands in his sleeves, looking back with a mischievous grin'),
    30: ('Z_civ_40', 36, '넉넉한 집의 부인', F, 0, 'a beautiful lady of a rich house, 36: long hair with a flower crown, cream and green silk robe with gold trim, a handkerchief, calm face'),
    31: ('Z_artist_9', 36, '넓은 옷자락의 기녀', F, 0, 'a beautiful senior courtesan, 36: high looped hair with gold pins, wide violet silk robe with peonies, calm face'),
    32: ('Z_civ_41', 10, '새총을 든 개구쟁이', M, 1, 'a village rascal, 10: gap teeth, scraped arms, blue jacket, green sash and trousers, a slingshot in one hand, sly look'),
    33: ('Z_civ_42', 11, '움츠린 가난한 아이', M, 0, 'a shy poor boy, 11: messy hair, torn wine jacket, barefoot, hands clasped, looking aside'),
    34: ('Z_civ_43', 15, '바구니를 든 가난한 집 딸', F, 0, 'a daughter of a poor house, 15: one long braid, patched dark jacket and skirt, a covered basket, bright smile'),
    35: ('Z_escort_2', 30, '상단의 호위', M, 1, 'a merchant caravan guard, 30: short beard, blue tunic with a shoulder cape, green sash and wristbands, a short sword at the belt, calm face'),
    37: ('Z_civ_44', 20, '선비 집안의 고운 딸', F, 0, 'a beautiful daughter of a scholar house, 20: long black hair with a jade pin, pale green silk robe with orchids, a round fan, eyes lowered, shy face'),
    38: ('Z_civ_45', 13, '나뭇짐을 진 소년', M, 1, 'a poor boy, 13: gap teeth, torn blue jacket, green sash, barefoot, a bundle of firewood on his back, bright grin'),
    39: ('K_sect_g1m_4', 34, '정파 문파 일대제자 남 얼굴4', M, 1, 'a senior disciple of an orthodox sect, 34: short tied hair, broad shoulders, blue martial robe, green sash, a sheathed sword, confident smile'),
    40: ('Z_civ_46', 14, '돌아보는 마을 소녀', F, 0, 'a village girl, 14: two thin braids, olive jacket and skirt, wine apron, looking back with a small smile'),
    41: ('P_fbC_2_shadow', 24, '주인공 여 경국지색 C(사파) · 살수 옷', F, 0, ''),
    10: ('P_fbC_1_sa', 13, '주인공 여 경국지색 C(사파) · 10~15세', F, 0, ''),
    42: ('Z_civ_47', 16, '손을 든 가난한 소년', M, 0, 'a poor youth, 16: tied messy hair, torn wine vest, rope belt, sandals, one palm raised, blank face'),
    43: ('K_sect_tsf_3', 76, '정파 문파 태상장로 여 얼굴3', F, 1, 'a supreme elder of an orthodox sect, 76: grey hair in a bun, stern thin face, plain blue robe, green sash, horsetail whisk'),
    44: ('Z_civ_48', 80, '지팡이 짚은 웃는 할머니', F, 1, 'a very old smiling woman, 80: white hair in a bun, bent back, blue robe, green sash, wooden staff, warm smile'),
    45: ('Z_merchant_5', 47, '우산과 돈자루를 든 전주', M, 0, 'a timid moneylender, 47: soft pear-shaped body, sloping shoulders, small spectacles, brown robe and cap, an umbrella and a money sack, nervous face'),
    46: ('Z_civ_49', 14, '걱정 많은 마을 소년', M, 0, 'a village boy, 14: high ponytail, brown jacket, green trousers, arms folded, nervous face'),
    48: ('Z_gov_21', 44, '비늘갑옷의 군관', M, 0, 'a veteran army officer, 44: red headscarf, scale armour over a red robe, a sabre in one hand, stern face'),
    49: ('Z_merchant_6', 48, '장부 적는 살찐 상인', M, 0, 'a fat merchant, 48: oiled topknot, brown vest over a cream robe, a brush and an account book, sly smile'),
    50: ('Z_demon_2', 27, '염주를 건 교도', M, 0, 'a cult swordsman, 27: long wild black hair, black robe with red flames, prayer beads, a long sword, sly smile'),
    51: ('Z_civ_50', 14, '빈손의 가난한 소년', M, 0, 'a skinny poor boy, 14: messy tied hair, patched brown jacket, green trousers, hands at his sides, shy smile'),
    52: ('Z_inn_4', 35, '술동이를 든 주모', F, 0, 'an innkeeper woman, 35: high bun with a red flower, red jacket, cream apron, a wine jar under one arm, loud laugh'),
    54: ('K_sect_g1f_4', 34, '정파 문파 일대제자 여 얼굴4', F, 1, 'a senior disciple of an orthodox sect, 34: long high ponytail, blue martial robe, green sash, sheathed sword, arms folded, cold face'),
    56: ('K_sect_g2f_5', 26, '정파 문파 이대제자 여 얼굴5, 검은 옷', F, 1, 'a swordswoman, 26: long high ponytail, black robe with coloured trim and wave patterns, a sword at the belt, cold face', 'silver'),
    57: ('Z_black_22', 26, '몸을 낮춘 사파 검수', M, 0, 'a dark-path fighter, 26: long wild hair, ragged wine-black clothes, crouching, a hand on the sheathed sabre, cold face'),
    58: ('Z_monk_10', 55, '짚신을 막대에 건 떠돌이 고승', M, 0, 'a wandering ascetic monk from the west, 55: dark skin, bald, thick black beard, patched red robe over one shoulder, a staff with a straw shoe, stern face'),
    59: ('Z_merchant_7', 45, '저울을 든 좌판 주인', M, 0, 'a stout market trader, 45: loud laugh, brown jacket, a steelyard balance in one hand, a coin pouch at the belt'),
    60: ('Z_gov_22', 40, '두루마리를 안은 고관', M, 0, 'a high official, 40: black gauze hat, red court robe with a ship badge, scrolls in one arm, stern face'),
    61: ('Z_monk_11', 36, '막대를 짚은 무승', M, 0, 'a fighting monk, 36: shaved head with dots, big wooden beads, ragged grey robe, a splintered staff, pointing one finger, stern face'),
    62: ('K_sect_g3f_5', 17, '정파 문파 삼대제자 여 얼굴5', F, 1, 'a young disciple of an orthodox sect, 17: two buns with green ribbons, blue martial robe, green sash, sheathed sword, bright smile'),
    63: ('Z_civ_51', 16, '삐딱하게 웃는 가난한 소년', M, 0, 'a skinny poor youth, 16: small topknot, torn grey vest, rope belt, sandals, one hand on the hip, sly grin'),
    64: ('K_sect_g3m_7', 18, '정파 문파 삼대제자 남 얼굴7', M, 1, 'a young disciple of an orthodox sect, 18: high ponytail, blue martial robe, green sash, sheathed sword, stern face'),
    65: ('K_sect_g2m_7', 26, '정파 문파 이대제자 남 얼굴7', M, 1, 'a disciple of an orthodox sect, 26: loose half-tied hair, slouching, blue martial robe, green sash, sheathed sword, tired face'),
    66: ('Z_monk_12', 13, '비질하는 어린 비구니', F, 1, 'a young nun, 13: shaved head, blue robe, green sash and wraps, a broom in both hands, calm face'),
    67: ('Z_civ_52', 24, '봇짐을 진 가난한 길손', M, 0, 'a poor traveller, 24: tied messy hair, patched dark jacket, a big bundle and bedroll, a walking stick, cold face'),
    68: ('Z_gov_23', 33, '쇠사슬을 든 여포두', F, 0, 'a woman constable, 33: wide black hat with a red tassel, red and black uniform, a chain in one hand, a sabre at the belt, cold face'),
    69: ('Z_civ_53', 19, '부채를 문 부잣집 도령', M, 0, 'a spoiled young master, 19: gold hair crown, white silk robe with gold brocade, a folded fan at his chin, nervous face'),
    70: ('Z_civ_54', 21, '뒷짐 진 가난한 청년', M, 0, 'a poor young man, 21: wild tied hair, ragged grey vest, rope belt, hands behind his back, calm smile'),
    71: ('Z_demon_3', 23, '문신한 젊은 교도', M, 0, 'a young cultist, 23: shaved sides, burnt forearms, black and red vest, a sabre in one hand, sly grin'),
    72: ('Z_shady_9', 21, '단도를 돌리는 소매치기', F, 0, 'a pickpocket, 21: short wild hair, many-pocketed dark vest, a small knife spinning on one finger, sly smile'),
    73: ('Z_gov_24', 30, '비어복의 금의위 여위사', F, 0, 'a woman officer of the imperial guard, 30: tall black hat, red robe with flying fish, a sabre at the belt, sly smile'),
    74: ('Z_fish_5', 44, '그물을 멘 어부', M, 0, 'a fisherman, 44: straw hat, leathery tanned skin, open vest, a net over one shoulder, a fish basket, warm smile'),
    75: ('K_sect_elm_5', 68, '정파 문파 장로 남 얼굴5', M, 1, 'an elder of a small orthodox sect, 68: grey thinning hair, gaunt stern face, plain blue robe, green sash, wooden staff'),
    76: ('K_sect_g3f_6', 18, '정파 문파 삼대제자 여 얼굴6', F, 1, 'a young disciple of an orthodox sect, 18: one thick braid over the shoulder, blue martial robe, green sash, sheathed sword, shy smile'),
    77: ('Z_beggar_8', 74, '장법을 펴는 개방 노고수', M, 0, 'an old master of the beggar sect, 74: long white beard, patched grey robe, a straw hat on his back, sandals, one palm pushed forward, calm face'),
    78: ('K_sect_g3m_8', 19, '정파 문파 삼대제자 남 얼굴8', M, 1, 'a young disciple of an orthodox sect, 19: long half-tied hair, narrow eyes, blue martial robe, green sash, sheathed sword, cold face'),
    79: ('Z_shadow_3', 26, '단검을 쥔 여살수', F, 0, 'a woman killer, 26: hair in a bun with a thin braid, black clothes, a dagger held high, a rope at the belt, cold face'),
    80: ('Z_mart_5', 16, '목검을 든 무관 소녀', F, 0, 'a girl of a village martial hall, 16: neat bun, plain navy robe, a wooden sword in both hands, bright smile'),
    81: ('Z_demon_4', 23, '갈고리 칼을 든 여교도', F, 0, 'a woman cultist, 23: short wild hair, black robe with red sash, a hooked knife, cruel grin'),
    82: ('Z_shadow_4', 32, '비수를 두른 살수', M, 0, 'a killer, 32: long braid over the shoulder, dark grey clothes, a belt of throwing knives, hands behind his back, cold face'),
    83: ('Z_black_23', 42, '쇠사슬을 멘 산적 두령', M, 0, 'a mountain bandit chief, 42: thick beard, gap teeth, fur vest over a bare chest, a chain with an iron weight over one shoulder, loud laugh'),
    84: ('Z_med_3', 28, '두루마리를 쥔 젊은 의원', M, 0, 'a young physician, 28: dark cap, plain green robe, a rolled case in one hand, calm face'),
    85: ('Z_shadow_5', 18, '비수를 쥔 어린 살수', M, 0, 'a young killer, 18: short black hair, hollow eyes, plain black clothes, a knife in one hand, blank face'),
    86: ('Z_civ_55', 34, '큰 짐을 진 길손', M, 0, 'a cheerful traveller, 34: short beard, patched grey jacket, a huge pack with gourds, a walking stick, confident smile'),
    87: ('K_sect_g3m_9', 21, '정파 문파 삼대제자 남 얼굴9, 흰 옷', M, 1, 'a young swordsman, 21: long high ponytail, white robe with a coloured vest and sash, a drawn sword pointed down, confident smile', 'lavender'),
    88: ('Z_merchant_8', 56, '주판을 든 상단 총관', F, 0, 'a steward of a trading house, 56: greying hair in a bun, brown robe, an account book and an abacus, warm smile'),
    90: ('K_sect_elm_6', 56, '정파 도문 장로 남 얼굴6', M, 1, 'a Taoist elder, 56: black headband with a yin-yang jade, long beard, grey-blue robe, a sword on his back, horsetail whisk, stern face', 'slate'),
    91: ('Z_gov_25', 40, '창을 짚은 장수', M, 0, 'an army general, 40: plumed helmet, lamellar armour, red cape, a long spear, stern face'),
    93: ('K_sect_g2f_6', 28, '정파 문파 이대제자 여 얼굴6, 가죽 갑옷', F, 1, 'a martial woman, 28: tanned skin, hair in a bun, navy tunic with leather shoulder guards, a sabre at the belt, stern face', 'navy'),
}
KEYED = {n: r[6] for n, r in TABLE.items() if len(r) > 6}
HEAD = 'NPC portrait kept as drawn from our own earlier drafts, chosen by the user on 2026-12-31. Korean murim webtoon style, full body, transparent background. Character ('


def key_cloth(a, how):
    """옷의 한 갈래를 키 파랑(색상 .585)으로 물들인다. 머리(위 17%)와 살색, 쇠붙이 대부분은 건드리지 않는다."""
    al = a[..., 3] > 0
    ys = np.where(al.any(1))[0]
    top = ys[0] + int((ys[-1] - ys[0]) * .17)
    x = a[..., :3].astype(float) / 255
    mx, mn = x.max(2), x.min(2)
    d = mx - mn + 1e-6
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    s = d / (mx + 1e-6)
    cool = (h > .52) & (h < .80)
    m = {'lavender': cool & (s > .17) & (mx > .3), 'navy': cool & (s > .10) & (mx > .12),
         'slate': cool & (s > .09) & (mx > .22), 'silver': (s < .16) & (mx > .34)}[how] & al
    m[:top] = False
    foot = ys[0] + int((ys[-1] - ys[0]) * (.905 if how == 'silver' else 1.1))
    m[foot:] = False
    w = ndimage.gaussian_filter(ndimage.binary_opening(m, iterations=1).astype(float), .7)
    w = np.where(ndimage.binary_dilation(m), w, 0)[..., None]
    gain = {'lavender': 1.0, 'navy': 1.75, 'slate': 1.25, 'silver': .86}[how]
    v = np.clip(mx * gain, 0, .95)
    sat = .56
    p, q, t = v * (1 - sat), v * (1 - sat * .51), v * (1 - sat * .49)
    blue = np.stack([p, q, v], 2)  # 색상 .585
    x = x * (1 - w) + blue * w
    a[..., :3] = (x * 255).round().clip(0, 255)
    return a


if __name__ == '__main__':
    rosters = {n: json.loads((root / 'art' / n).read_text(encoding='utf-8')) for n in ('roster_post.json', 'roster_player.json')}
    for n, rowt in TABLE.items():
        gid, age, ko, sex, keyed, text = rowt[:6]
        src = Path(picks[str(n)])
        a = np.array(Image.open(src).convert('RGBA'))
        al = a[..., 3]
        al[al < 48] = 0  # 배경을 지울 때 남은 옅은 얼룩
        lab, k = ndimage.label(al > 0, np.ones((3, 3)))
        size = ndimage.sum(al > 0, lab, range(1, k + 1))
        al[np.isin(lab, 1 + np.where(size < 60)[0])] = 0  # 떨어진 티끌
        a[al == 0] = 0
        if n in KEYED:
            a = key_cloth(a, KEYED[n])
        im = Image.fromarray(a)
        im = ImageOps.expand(im.crop(im.getbbox()), 12, (0, 0, 0, 0))
        im.thumbnail((760, 960), Image.Resampling.LANCZOS)
        im.save(root / 'art/chars' / (gid + '.png'), optimize=True)
        left, top, right, bottom = im.getbbox()
        ImageOps.contain(im.crop((left, top, right, top + int((bottom - top) * .38))), (180, 180), Image.Resampling.LANCZOS).save(root / 'art/thumbs' / (gid + '.webp'), quality=90)
        rows = rosters['roster_player.json' if gid.startswith('P_') else 'roster_post.json']
        row = next((r for r in rows if r['id'] == gid), None)
        if row is None:
            row = {'id': gid}
            rows.append(row)
        row.update({'ko': ko, 'age': age, 'sex': sex, 'src': src.name, 'srcSha256': hashlib.sha256(src.read_bytes()).hexdigest()})
        if text:
            row['prompt'] = HEAD + ('a man' if sex == M else 'a woman') + '): ' + text + '.'
            if keyed:
                row['pal'] = 'monk' if '_monk_' in gid else 'civ'
        print(gid, im.size)
    for name, d in rosters.items():
        (root / 'art' / name).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
