// Run before serving locally. The Docker build provides the zip utility.
import {execFileSync} from 'node:child_process';
import {copyFile, mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import editions from './dist/catalog.js';

const output = fileURLToPath(new URL('./dist/packs/',import.meta.url));
await mkdir(output,{recursive:true});
const staging = await mkdtemp(join(tmpdir(),'vidlunex-pack-'));
try {
  for (const edition of editions) {
    const [background,surface,accent,text] = edition.colors;
    const manifest = {
      format:'vidlunex.theme',version:1,id:edition.id,name:edition.themeName,
      wallpaper:'wallpaper.jpg',colors:{background,surface,accent,text},
      controls:{cornerRadius:edition.radius,iconStroke:edition.stroke}
    };
    await writeFile(join(staging,'theme.json'),JSON.stringify(manifest,null,2)+'\n');
    await copyFile(new URL('./dist/media/'+edition.art+'.jpg',import.meta.url),join(staging,'wallpaper.jpg'));
    const target = join(output,edition.id+'.zip');
    await rm(target,{force:true});
    execFileSync('zip',['-q','-0','-X',target,'theme.json','wallpaper.jpg'],{cwd:staging});
  }
} finally {
  await rm(staging,{recursive:true,force:true});
}
