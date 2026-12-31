import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
const root = fileURLToPath(new URL('.', import.meta.url));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const server = createServer(async (req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(resolve(root)+sep)){res.writeHead(403);res.end();return}
  const body=await readFile(file);
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(body);
 }catch{res.writeHead(404);res.end('Not found')}
});
const requestedPort = Number(process.env.PORT || 3000);
if (!Number.isInteger(requestedPort) || requestedPort < 1 || requestedPort > 65535) {
 console.error('PORT must be an integer between 1 and 65535.');
 process.exit(1);
}
let port = requestedPort;
server.on('error', error=>{
 if(error.code==='EADDRINUSE' && port < Math.min(requestedPort+20,65535)){
  console.log('Port '+port+' is in use. Trying '+(port+1)+'...');
  port++;
  server.listen(port,'127.0.0.1');
 }else{
  console.error('Could not start portfolio server:',error.message);
  process.exitCode=1;
 }
});
server.on('listening',()=>console.log('Portfolio running at http://127.0.0.1:'+port+' — press Ctrl+C to stop.'));
server.listen(port,'127.0.0.1');
