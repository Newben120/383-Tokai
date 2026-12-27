import hashlib,subprocess,urllib.parse,concurrent.futures as C,os
B='https://newben120.github.io/383-Tokai/';F=subprocess.run(['git','ls-files','-z','site'],capture_output=True,text=True).stdout.split('\0')[:-1]
def f(p):
    u=B+urllib.parse.quote(p[5:]);r=subprocess.run(['curl','-s','--max-time','40','-w','%{http_code}','-o','-',u+'?v=6e74bfc'],capture_output=True)
    return p,r.stdout[-3:]==b'200' and hashlib.sha256(r.stdout[:-3]).digest()==hashlib.sha256(open(p,'rb').read()).digest(),r.stdout[-3:]
with C.ThreadPoolExecutor(8) as X:R=list(X.map(f,F))
bad=[(p,c) for p,o,c in R if not o];print(len(R),'files, mismatch',len(bad),bad[:8])
