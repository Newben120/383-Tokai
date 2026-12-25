"""Select a fully closed physical-reel run; never mix photos mid-capture."""
import json
def roll_folder(qa):
 for q in [qa/'a/physical-release',qa/'a/physical-stops']:
  try:
   s=json.loads((q/'session.json').read_text());cat=json.loads((q/'catalog.json').read_text())
   want={*(f'front-{i:02d}.png' for i in range(1,20)),*(f'side-{i:02d}.png' for i in range(1,31))}
   if {i['file'] for i in s['captures']}==want and not s['errors'] and len(cat['front'])==19 and len(cat['side'])==30 and all((q/p).is_file() for p in want):return q
  except (OSError,KeyError,ValueError):pass
 raise RuntimeError('No intact captured set of all 49 physical reels')

def viewer_folder(qa):
 for q in [qa/'f/gallery-release',qa/'f/gallery-final']:
  try:
   s=json.loads((q/'session.json').read_text())
   if len(s['captures'])>=20 and not s['errors'] and all((q/r['file']).is_file() for r in s['captures']):return q
  except (OSError,KeyError,ValueError):pass
 raise RuntimeError('No complete set of photographed vehicle views')
