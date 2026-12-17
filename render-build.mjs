import {build} from 'esbuild'
import {cp,mkdir,writeFile,readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {brotliCompressSync,gzipSync,constants} from 'node:zlib'
await mkdir('render-dist',{recursive:true})
await cp('public','render-dist',{recursive:true})
await build({stdin:{contents:"import {createRoot} from 'react-dom/client';import Page from './app/page';import './app/globals.css';createRoot(document.getElementById('root')).render(<Page/>)",loader:'tsx',resolveDir:process.cwd()},bundle:true,jsx:'automatic',external:['/*.woff2','/*.svg','/*.jpg','/*.webp'],minify:true,outfile:'render-dist/league.js',define:{'process.env.NODE_ENV':'"production"'}})
// Script and styles carry a content stamp so phones can cache them for good and still pick up every release.
const stamp=async file=>createHash('sha256').update(await readFile('render-dist/'+file)).digest('hex').slice(0,12)
await writeFile('render-dist/index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#101938"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Amin Games"><title>The Amin Games | Family league</title><link rel="manifest" href="/manifest.json"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="preload" as="font" type="font/woff2" href="/lilita.woff2" crossorigin><link rel="stylesheet" href="/league.css?v='+await stamp('league.css')+'"><link rel="icon" href="/favicon.svg"></head><body><div id="root"></div><script src="/league.js?v='+await stamp('league.js')+'"></script></body></html>')
await import('./photo-cache.mjs')
await build({entryPoints:['practice.jsx'],bundle:true,jsx:'automatic',minify:true,outfile:'render-dist/practice.js',define:{'process.env.NODE_ENV':'"production"'}})
await writeFile('render-dist/practice.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Practice • The Amin Games</title><link rel="stylesheet" href="/league.css"><style>.practiceBar{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:6px;padding:10px;color:white}.practiceBar button{font-size:15px;padding:6px}.practiceBar a{color:white}</style><div id="root"></div><script src="/practice.js"></script></html>')

// Squeeze text files once here so the server never compresses on the fly.
for(const file of await readdir('render-dist')){
 if(!/\.(html|js|css|svg|json|txt)$/.test(file))continue
 const data=await readFile('render-dist/'+file)
 await writeFile('render-dist/'+file+'.br',brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:11}}))
 await writeFile('render-dist/'+file+'.gz',gzipSync(data,{level:9}))
}
