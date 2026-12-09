const fs=require('node:fs'); const path=require('node:path');
const root=path.resolve(__dirname,'..'); const dest=path.join(root,'web/vendor');
fs.mkdirSync(dest,{recursive:true});
for(const [src,out] of [['build/three.min.js','three.min.js'],['LICENSE','THREE-LICENSE.txt']])fs.copyFileSync(path.join(root,'node_modules/three',src),path.join(dest,out));
console.log('Local Three.js assets prepared.');
