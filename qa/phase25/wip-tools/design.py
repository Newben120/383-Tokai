"""The lettering of the 383, metres; origin = middle of the '383' group, y up from the middle height of the figures."""
from fit383 import *
import face
from fitkana_shape import shape_of
SCALE={'3':(.083,.097),'8':(.083,.097),'0':(.083,.0965),'1':(.083,.097),'4':(.083,.097),'モ':(.078,.095),'ハ':(.087,.072),'サ':(.080,.080),'ク':(.071,.077),'ロ':(.081,.089),'-':(.0345,.0145),'・':(.030,.028)}
ST=1.04
def place(word):
    i=word.index('383');o=[];kana=word[:i].replace('・','')
    for k,ch in enumerate(kana):o.append((ch,-.1055-.1075*(len(kana)-k)))
    if '・' in word:o.append(('・',o[0][1]-(.103 if kana[0]=='ク' else .115)))
    o+=[('3',-.1075),('8',0),('3',.1075),('-',.194)];t=word[i+4:]
    o+= [('1',.255),('0',.341)] if t[0]=='1' else []
    if t[-1]=='4':o.append(('4',.4485 if len(t)>1 else .284))
    return o
def letters(word,st=ST):return [(ch,x,shape_of(ch,*SCALE[ch],st)) for ch,x in place(word)]
