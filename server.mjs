import {createServer} from 'node:http';
import editions from './dist/catalog.js';
import {readFile,stat,readdir} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {brotliCompressSync,gzipSync} from 'node:zlib';

const files = {
  'media/uezy-brand.png':'image/png',
  'media/uezy-favicon-32.png':'image/png',
  'media/uezy-favicon-64.png':'image/png',
  'media/uezy-touch-icon.png':'image/png',
  'media/uezy-orb.png':'image/png',
  'index.html':'text/html; charset=utf-8',
  'style.css':'text/css; charset=utf-8',
  'app.js':'text/javascript; charset=utf-8',
  'catalog.js':'text/javascript; charset=utf-8',
  'theme-preview.js':'text/javascript; charset=utf-8',
  'packs/inventory.json':'application/json; charset=utf-8',
  'fonts/sans.woff':'font/woff',
  'fonts/kufi-bold.woff':'font/woff',
  'fonts/OFL.txt':'text/plain; charset=utf-8'
};
const downloads = new Map();
for (const edition of editions) {
  const {art,id}=edition,ext=edition.extension||'jpg';
  files['media/'+art+'.'+ext]=ext==='png'?'image/png':'image/jpeg';
  files['media/'+art+'.webp']='image/webp';
  files['packs/'+id+'.zip']='application/zip';
  downloads.set('/download/wallpapers/'+art+'.'+ext,{path:'/media/'+art+'.'+ext,filename:'Vidlunex-'+art+'.'+ext});
  downloads.set('/download/themes/'+id+'.zip',{path:'/packs/'+id+'.zip',filename:'Vidlunex-'+id+'.zip'});
  if(edition.collection==='legends') {
    files['media/'+art+'-preview.png']='image/png';
    for(const name of ['surface.png','bar.png','linen.png','ornament.png']) files['skins/'+id+'/'+name]='image/png';
    for(const name of await readdir(new URL('./dist/skins/'+id+'/icons/',import.meta.url)))
      if(/^[a-z-]+\.png$/.test(name)) files['skins/'+id+'/icons/'+name]='image/png';
  }
}
const assets=new Map();
for(const [name,type] of Object.entries(files)) {
  const url=new URL('./dist/'+name,import.meta.url),info=await stat(url),hash=createHash('sha256');
  for await(const bytes of createReadStream(url)) hash.update(bytes);
  const etag='"'+hash.digest('hex')+'"',asset={type,url,size:info.size,etag};
  if(type.startsWith('text/')||type.includes('json')||type==='image/svg+xml') {
    asset.bytes=await readFile(url);asset.br=brotliCompressSync(asset.bytes);asset.gzip=gzipSync(asset.bytes);
  }
  assets.set('/'+name,asset);
}
const security = {
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'",
  'Strict-Transport-Security':'max-age=31536000',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy':'same-origin',
  'Cross-Origin-Resource-Policy':'same-origin'
};
const canonicalHosts = new Set(['vidlunex.com','www.vidlunex.com']);
function simple(res,status,body,extra = {},head = false) {
  res.writeHead(status,{...security,'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8',...extra});
  res.end(head ? undefined : body);
}
function usesEncoding(header,preferred) {
  return header.split(',').some(entry => {
    const [token,...params] = entry.trim().toLowerCase().split(';');
    return token===preferred && !params.some(value => /^\s*q\s*=\s*0(?:\.0*)?\s*$/.test(value));
  });
}
const server = createServer({maxHeaderSize:8192},(req,res) => {
  const head = req.method==='HEAD';
  if (!head && req.method!=='GET') return simple(res,405,'Method not allowed',{Allow:'GET, HEAD'});
  const target=(req.url || '/').split('?')[0];
  const host=(req.headers.host || '').toLowerCase().split(':')[0];
  if (req.headers['x-forwarded-proto']==='http' && canonicalHosts.has(host)) {
    res.writeHead(308,{...security,Location:'https://'+host+target,'Cache-Control':'no-store'});return res.end();
  }
  if (target==='/healthz') return simple(res,200,'ok',{},head);
  const path = target==='/' || target==='/themes' || target==='/themes/' ? '/index.html' :
    target.startsWith('/themes/') ? target.slice(7) : target;
  const download = downloads.get(path);
  const asset = assets.get(download?.path || path);
  if (!asset) return simple(res,404,'Not found',{},head);
  const accepts=String(req.headers['accept-encoding'] || '');
  const encoding = asset.br && usesEncoding(accepts,'br') ? 'br' : asset.gzip && usesEncoding(accepts,'gzip') ? 'gzip' : null;
  const bytes = encoding ? asset[encoding] : asset.bytes;
  const headers={...security,'Content-Type':asset.type,'Cache-Control':'public, max-age=0, must-revalidate',ETag:asset.etag,Vary:'Accept-Encoding'};
  if (download) headers['Content-Disposition']='attachment; filename="'+download.filename+'"';
  if (req.headers['if-none-match']===asset.etag) {
    res.writeHead(304,headers);return res.end();
  }
  if (encoding) headers['Content-Encoding']=encoding;
  const length=bytes?bytes.length:asset.size;
  const range=req.headers.range;
  if(!encoding) headers['Accept-Ranges']='bytes';
  if(range&&!encoding&&(!req.headers['if-range']||req.headers['if-range']===asset.etag)) {
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    let start=match&&match[1]?Number(match[1]):0;
    let end=match&&match[2]?Number(match[2]):length-1;
    if(match&&!match[1]&&match[2]) {start=Math.max(0,length-Number(match[2]));end=length-1;}
    if(!match||(!match[1]&&!match[2])||start>=length||start>end||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)) return simple(res,416,'Range not satisfiable',{'Content-Range':'bytes */'+length},head);
    end=Math.min(end,length-1);
    res.writeHead(206,{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+length,'Content-Length':end-start+1});
    if(head)return res.end();
    if(bytes)return res.end(bytes.subarray(start,end+1));
    return createReadStream(asset.url,{start,end}).on('error',()=>res.destroy()).pipe(res);
  }
  res.writeHead(200,{...headers,'Content-Length':length});
  if(head)return res.end();
  if(bytes)return res.end(bytes);
  createReadStream(asset.url).on('error',()=>res.destroy()).pipe(res);
});
server.headersTimeout=10000;
server.requestTimeout=15000;
server.keepAliveTimeout=5000;
server.maxRequestsPerSocket=100;
server.listen(Number(process.env.PORT || 8080),'0.0.0.0');
process.on('SIGTERM',() => server.close());
