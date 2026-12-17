import {build} from 'esbuild'
import {cp,mkdir,writeFile} from 'node:fs/promises'
await mkdir('render-dist',{recursive:true})
await cp('public','render-dist',{recursive:true})
await build({stdin:{contents:"import {createRoot} from 'react-dom/client';import Page from './app/page';import './app/globals.css';createRoot(document.getElementById('root')).render(<Page/>)",loader:'tsx',resolveDir:process.cwd()},bundle:true,jsx:'automatic',external:['/*.woff2','/*.svg','/*.jpg'],minify:true,outfile:'render-dist/league.js',define:{'process.env.NODE_ENV':'"production"'}})
await writeFile('render-dist/index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#101938"><title>The Amin Games | Family league</title><link rel="stylesheet" href="/league.css"><link rel="icon" href="/favicon.svg"></head><body><div id="root"></div><script src="/league.js"></script></body></html>')
await import('./photo-cache.mjs')
await build({entryPoints:['practice.jsx'],bundle:true,jsx:'automatic',minify:true,outfile:'render-dist/practice.js',define:{'process.env.NODE_ENV':'"production"'}})
await writeFile('render-dist/practice.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Practice • The Amin Games</title><link rel="stylesheet" href="/league.css"><style>.practiceBar{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:6px;padding:10px;color:white}.practiceBar button{font-size:15px;padding:6px}.practiceBar a{color:white}</style><div id="root"></div><script src="/practice.js"></script></html>')
