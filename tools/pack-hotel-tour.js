// Package the preview as one HTML document so it works from file:// too.
import {build} from 'vite'
import {cast,files as cases} from '../recital/files.js'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const at=file=>new URL('../'+file,import.meta.url)
const read=file=>readFileSync(at(file),'utf8').replace(/\r\n?/g,'\n')
const source='recital/walkthrough/'
const result=await build({root,configFile:false,publicDir:false,logLevel:'error',
  // Retain the receptionist model and deterministic scene variations, but
  // leave the entire case script out of the downloadable HTML.
  plugins:[{name:'quiet-walk',enforce:'pre',load(id){
    if(id.endsWith('/recital/hud.js'))return 'export const draw=()=>{},drawWalk=()=>{},overlay=()=>{}'
    if(!id.endsWith('/recital/files.js'))return
    return `export const cast=[{actor:${cast[0].actor}}],files=Array(${cases.length})
      export const conversation=()=>({lines:[]}),lineSpeaker=()=>({}),outcome=()=>({}),notebook=()=>[]`
  }}],
  build:{write:false,lib:{entry:source+'walk.js',name:'MeridianWalk',formats:['iife']},
    cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}})
const files=(Array.isArray(result)?result[0]:result).output
const js=files.find(f=>f.type==='chunk').code
const css=files.find(f=>f.fileName.endsWith('.css')).source
if(files.length!==2||/url\(\s*['"]?(?!['"]?data:)/.test(css))throw Error('Walkthrough has external dependencies')
const licenses=['three','@fontsource/outfit'].map(p=>read('node_modules/'+p+'/LICENSE')).join('\n')
const html=read(source+'index.html')
  .replace('</head>',()=>'<style>'+css+'</style>\n</head>')
  .replace('<script type="module" src="./walk.js"></script>',()=>
    '<script type="text/plain" id="licenses">'+licenses+'</script>\n<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
const dest='docs/temp/hotel/'
mkdirSync(at(dest),{recursive:true})
writeFileSync(at(dest+'index.html'),html.replace(/[ \t]+$/gm,''))
console.log('Built '+dest+'index.html ('+Buffer.byteLength(html)+' bytes)')
