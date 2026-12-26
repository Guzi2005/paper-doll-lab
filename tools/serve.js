import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export async function serve(port=0){
  const host='127.0.0.1';
  const server=createServer(async(req,res)=>{
    const route=req.url==='/'?'/demo/index.html':req.url.split('?')[0];
    const match=/^\/(?:demo|src)\/[a-z0-9-]+\.(html|css|js|webp|png|json)$/.exec(route);
    if(match&&req.method==='GET')try{
      const data=await readFile(new URL('..'+route,import.meta.url));
      const type={html:'text/html',js:'text/javascript',webp:'image/webp',png:'image/png',json:'application/json',css:'text/css'}[match[1]];
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
        'Content-Security-Policy':"default-src 'self'; connect-src 'self'; img-src 'self' blob: data:; frame-ancestors 'none'"});
      return res.end(data);
    }catch{}
    res.writeHead(404).end();
  });
  await new Promise((resolve,reject)=>server.once('error',reject).listen(port,host,resolve));
  return {url:'http://'+host+':'+server.address().port,close:()=>server.close()};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log('Papier à Porter · '+(await serve(Number(process.env.PORT||4173))).url);
}
