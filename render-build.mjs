import {build} from 'esbuild'
import {cp,mkdir,writeFile} from 'node:fs/promises'
await mkdir('render-dist',{recursive:true})
await cp('public','render-dist',{recursive:true})
await build({stdin:{contents:"import {createRoot} from 'react-dom/client';import Page from './app/page';import './app/globals.css';createRoot(document.getElementById('root')).render(<Page/>)",loader:'tsx',resolveDir:process.cwd()},bundle:true,jsx:'automatic',external:['/*.woff2','/*.svg'],minify:true,outfile:'render-dist/league.js',define:{'process.env.NODE_ENV':'"production"'}})
await writeFile('render-dist/index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>The Amin Games | Family league</title><link rel="stylesheet" href="/league.css"><link rel="icon" href="/favicon.svg"></head><body><div id="root"></div><script src="/league.js"></script></body></html>')
await import('./photo-cache.mjs')
