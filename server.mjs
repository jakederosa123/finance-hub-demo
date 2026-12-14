import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const files = new Map([['/',['index.html','text/html']],['/demo.mjs',['demo.mjs','text/javascript']],['/forecast.mjs',['forecast.mjs','text/javascript']]]);
createServer(async (req,res)=>{
 const file=files.get(req.url);
 if(!file || req.method!=='GET'){res.writeHead(404).end();return}
 try{res.writeHead(200,{'Content-Type':file[1]+'; charset=utf-8','Cache-Control':'no-store'}).end(await readFile(new URL(file[0],import.meta.url)))}
 catch{res.end()}
}).listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'));
