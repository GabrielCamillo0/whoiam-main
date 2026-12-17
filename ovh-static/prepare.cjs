const fs = require('node:fs');
const path = require('node:path');
const allowed = /\.(html|css|js|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|xml|txt|avif|mp4|webm|ogg|mp3)$/i;
const roots = new Set(['public','assets','images','img','fonts','media']);
function copy(dir, relative = '') {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    if (entry.name.startsWith('.') || ['private','api','scripts'].includes(entry.name) || entry.isSymbolicLink()) continue;
    const rel=path.join(relative,entry.name), src=path.join(dir,entry.name);
    if(entry.isDirectory()) { if (!relative && !roots.has(entry.name)) continue; copy(src,rel); }
    else if(entry.isFile() && allowed.test(entry.name)) {
      const dest=path.join('/site',rel);
      fs.mkdirSync(path.dirname(dest),{recursive:true}); fs.copyFileSync(src,dest);
    }
  }
}
copy('/source');
if (!fs.existsSync('/site/index.html')) throw new Error('Missing index.html');
