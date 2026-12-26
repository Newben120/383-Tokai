"""Serve this exhibit on this machine only (with --lan also to devices on the same network); no downloads or configuration changes."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import argparse,socket
def main():
 p=argparse.ArgumentParser(description='383系 A4編成のローカル展示（本人の端末内のみ）')
 p.add_argument('--port',type=int,default=8080,help='例: 8080。0なら空いているポートを自動選択')
 p.add_argument('--lan',action='store_true',help='同じネットワークのスマートフォンからも開けるようにする（信頼できるネットワークだけで使用）')
 a=p.parse_args();root=Path(__file__).resolve().parent/'site'
 if not (root/'index.html').is_file():p.error('同じフォルダの site/ に index.html が必要です。ZIPはファイル単体ではなく全体を展開してください。')
 if not 0<=a.port<65536:p.error('ポートは0〜65535です。')
 class H(SimpleHTTPRequestHandler):
  extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript; charset=utf-8','.m4a':'audio/mp4','.webp':'image/webp','.mp4':'video/mp4'}
 try:s=ThreadingHTTPServer(('0.0.0.0' if a.lan else '127.0.0.1',a.port),partial(H,directory=str(root)))
 except OSError as e:p.exit(1,'指定ポートでは起動できません。--port 0 を添えて再実行してください。\n'+str(e)+'\n')
 print('ここを開いてください / Open: http://127.0.0.1:'+str(s.server_port)+'/  (Ctrl+C to quit)',flush=True)
 if a.lan:
  try:
   with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as u:u.connect(('192.0.2.1',9));ip=u.getsockname()[0] # no packet is sent
  except OSError:ip='このパソコンのIPアドレス'
  print('スマートフォンでは / On your phone: http://'+ip+':'+str(s.server_port)+'/',flush=True)
 try:s.serve_forever()
 except KeyboardInterrupt:pass
 finally:s.server_close()
if __name__=='__main__':main()
