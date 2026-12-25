import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
// Pakai Chromium Playwright yang sudah terpasang (sandbox); atau set CHROME_PATH; atau biarkan Remotion mengunduh sendiri.
function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const root = '/opt/pw-browsers';
  try { for (const d of fs.readdirSync(root)) { const p = path.join(root, d, 'chrome-linux64', 'chrome'); if (d.startsWith('chromium-') && fs.existsSync(p)) return p; } } catch (e) {}
  return undefined;
}
fs.mkdirSync(process.cwd() + '/out', {recursive: true});
const range = process.argv[2] ? process.argv[2].split('-').map(Number) : null;
const outFile = process.argv[3] || ''+process.cwd()+'/out/episode.mp4';
const b = await bundle({entryPoint:''+process.cwd()+'/src/index.tsx', publicDir:''+process.cwd()+'/public'});
const opts={browserExecutable:chromePath(),chromiumOptions:{gl:'swangle'},logLevel:'error'};
const comp = await selectComposition({serveUrl:b,id:'Episode',...opts});
const t0=Date.now();
await renderMedia({composition:comp,serveUrl:b,codec:'h264',outputLocation:outFile,concurrency:Number(process.env.CONC||2),imageFormat:'jpeg',jpegQuality:88,crf:22,x264Preset:'veryfast',pixelFormat:'yuv420p',frameRange:range,
  onProgress:({renderedFrames,encodedFrames})=>{ if(renderedFrames%25===0) fs.writeFileSync(''+process.cwd()+'/out/progress.txt',`${renderedFrames} rendered, ${encodedFrames} encoded, ${((Date.now()-t0)/1000).toFixed(0)}s\n`);},
  ...opts});
fs.writeFileSync(''+process.cwd()+'/out/progress.txt','DONE '+((Date.now()-t0)/1000).toFixed(0)+'s\n');
