import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import editions from './dist/catalog.js';
import {iconNames,themeManifest} from './theme-kit.mjs';
import {zip} from './zip.mjs';

await mkdir(new URL('./dist/packs/',import.meta.url),{recursive:true});
const inventory=[];
for(const edition of editions) {
  const art=await readFile(new URL('./dist/media/'+edition.art+'.'+(edition.extension||'jpg'),import.meta.url));
  let entries;
  if(edition.collection==='legends') {
    const skin=new URL('./dist/skins/'+edition.id+'/',import.meta.url);
    await mkdir(new URL('./icons/',skin),{recursive:true});
    entries=[['theme.json',JSON.stringify(themeManifest(edition),null,2)+'\n'],['wallpaper.png',art],['preview.png',await readFile(new URL('./dist/media/'+edition.art+'-preview.png',import.meta.url))]];
    for(const name of ['surface.png','bar.png','linen.png','ornament.png',...iconNames.map(key=>'icons/'+key+'.png')]){
      const bytes=await readFile(new URL('./dist/artwork/'+edition.id+'/'+name,import.meta.url));
      await writeFile(new URL(name,skin),bytes);entries.push([name,bytes]);
    }
    entries.push(['README-ar.txt',edition.themeName+' — Vidlunex\n\nخلفية أصلية، قماش مطرّز، أزرار مزخرفة، و19 أيقونة مجسّمة بخلفيات شفافة.\npreview.png: التصميم المعتمد.\nwallpaper.png: الخلفية المستقلة.\nsurface.png وbar.png: خامات الأجزاء الأفقية.\nlinen.png: نسيج الأجزاء الطويلة.\nornament.png: زخرفة الأوراق والزهور.\nicons/: صور الأيقونات الجاهزة.\ntheme.json: بيانات الأصول والمحافظة على توزيع الواجهة.\n\nيمكن استخدام صورة الخلفية بشكل مستقل. ملف ZIP حزمة أصول تصميم ولا يثبت نفسه داخل التطبيقات. تطبيق الثيم الكامل يحتاج إلى دعم التطبيق لاستيراد هذه الأصول.\nتبقى أماكن الأزرار وأحجامها وترتيبها كما هي.\n']);
  } else {
    const [background,surface,accent,text]=edition.colors;
    entries=[['theme.json',JSON.stringify({format:'vidlunex.theme',version:1,id:edition.id,name:edition.themeName,wallpaper:'wallpaper.jpg',colors:{background,surface,accent,text},controls:{cornerRadius:edition.radius,iconStroke:edition.stroke}},null,2)+'\n'],['wallpaper.jpg',art]];
  }
  const bytes=zip(entries);
  await writeFile(new URL('./dist/packs/'+edition.id+'.zip',import.meta.url),bytes);
  inventory.push({id:edition.id,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),files:entries.map(([name])=>name)});
}
await writeFile(new URL('./dist/packs/inventory.json',import.meta.url),JSON.stringify(inventory,null,2)+'\n');
console.log('Built '+inventory.length+' downloadable theme packs.');
