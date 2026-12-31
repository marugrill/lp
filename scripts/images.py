# サイトの画像を、アプリの画面と印から作る。使い方：python3 scripts/images.py（アプリのフォルダは ~/kefugoto）
import json,os
from PIL import Image,ImageDraw,ImageFont
A=os.path.expanduser('~/kefugoto'); O=os.path.join(os.path.dirname(__file__),'..','assets'); V=A+'/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
G=json.load(open(V+'/glyphmaps/Ionicons.json')); f=ImageFont.truetype(V+'/Fonts/Ionicons.ttf',88)
for n in 'umbrella trash calendar shirt restaurant bag-handle sunny school cube home card document-text gift cart thermometer warning flame time flag wallet share-social create checkmark-circle notifications alarm barcode pricetag people heart moon camera location'.split():
    c=Image.new('RGBA',(96,96),(0,0,0,0)); ImageDraw.Draw(c).text((48,48),chr(G[n+'-outline']),font=f,fill=(255,255,255,255),anchor='mm'); c.save(f'{O}/i/{n}.png',optimize=True)
for n,x in (('outfit','outfit_photo_5'),('knit','clothing_only_1'),('dress','red_dress_1'),('ramen','stylish_ramen_only')): s=Image.open(f'{A}/assets/demo/{x}.jpg').convert('RGB'); s.thumbnail((1200,1200),Image.LANCZOS); s.save(f'{O}/{n}.jpg',quality=82,optimize=True)
for n in 'home trash wear dates money school family cards widget notify album meal'.split():
    s=Image.open(f'{A}/docs/store/画像/元/{n}.png').convert('RGB'); s.resize((600,1304),Image.LANCZOS).save(f'{O}/shot-{n}.jpg',quality=84,optimize=True)
P=os.path.join(O,'..','press','assets')
for x in os.listdir(P):
    if x.startswith(('screenshot-','view-')): os.remove(f'{P}/{x}')
for i in range(1,11):
    s=Image.open(f'{A}/docs/store/画像/{i}.png').convert('RGB'); s.save(f'{P}/screenshot-{i:02}.png',optimize=True); s.resize((330,717),Image.LANCZOS).save(f'{P}/view-{i:02}.jpg',quality=84)
