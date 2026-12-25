import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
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
const sc = JSON.parse(fs.readFileSync(''+process.cwd()+'/src/data/episodeScript.json','utf8')).scenes;
const from = Number(process.argv[2]||0), to = Number(process.argv[3]||sc.length);
const out=''+process.cwd()+'/out/shots'; fs.mkdirSync(out,{recursive:true});
const b = await bundle({entryPoint:''+process.cwd()+'/src/index.tsx', publicDir:''+process.cwd()+'/public'});
const opts={browserExecutable:chromePath(),chromiumOptions:{gl:'swangle'},logLevel:'error'};
const comp = await selectComposition({serveUrl:b,id:'Episode',...opts});
for (let i=from;i<to;i++){ const s=sc[i]; const f=s.startFrame+Math.min(s.durationInFrames-1,Math.floor(s.durationInFrames*0.55));
  await renderStill({composition:comp,serveUrl:b,output:`${out}/${String(i).padStart(2,'0')}_${s.id}.png`,frame:f,...opts}); }
console.log('done');
