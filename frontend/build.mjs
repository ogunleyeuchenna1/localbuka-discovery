import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('public',{recursive:true});
await build({entryPoints:['frontend/app.jsx'],bundle:true,outfile:'public/app.js',minify:true});
await copyFile('frontend/index.html','public/index.html');
