"""Read-only server of committed files for explicitly labelled historical reconstruction."""
import functools,subprocess,sys,mimetypes
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from urllib.parse import urlsplit,unquote
rev=sys.argv[1];port=int(sys.argv[2]);subprocess.check_call(['git','rev-parse','--verify',rev])
@functools.lru_cache(maxsize=512)
def blob(path):return subprocess.check_output(['git','show',rev+':'+path],stderr=subprocess.DEVNULL)
class H(BaseHTTPRequestHandler):
 def do_GET(self):
  p=unquote(urlsplit(self.path).path).lstrip('/')
  if '..'in p.split('/'):self.send_error(400);return
  if not p or p.endswith('/'):p+='index.html'
  try:b=blob(p)
  except subprocess.CalledProcessError:self.send_error(404);return
  self.send_response(200);self.send_header('Content-Type',mimetypes.guess_type(p)[0]or'application/octet-stream');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
 def log_message(self,*a):pass
ThreadingHTTPServer(('127.0.0.1',port),H).serve_forever()
