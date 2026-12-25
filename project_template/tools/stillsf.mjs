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
const out=process.argv[2]; const frames=process.argv.slice(3).map(Number); fs.mkdirSync(out,{recursive:true});
const b = await bundle({entryPoint:''+process.cwd()+'/src/index.tsx', publicDir:''+process.cwd()+'/public'});
const opts={browserExecutable:chromePath(),chromiumOptions:{gl:'swangle'},logLevel:'error'};
const comp = await selectComposition({serveUrl:b,id:'Episode',...opts});
for (const f of frames) await renderStill({composition:comp,serveUrl:b,output:`${out}/f${f}.png`,frame:f,...opts});
