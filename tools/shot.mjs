// 사용: node tools/shot.mjs "<쿼리>" out.png waitMs [evalJS] [w h]
import { spawn } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [q, out, wait = '2000', js = '', W = '390', H = '844'] = process.argv.slice(2);
const root = '/downloads/fate-shards'; const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', json: 'application/json' };
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); } else { res.writeHead(200, { 'content-type': mime[f.split('.').pop()] || 'application/octet-stream' }); res.end(d); } }); }).listen(0);
const port = srv.address().port;
const ch = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9333', '--user-data-dir=/tmp/chr' + Date.now(), `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = {}; const logs = [];
async function connect() { for (let i = 0; i < 40; i++) { try { const j = await (await fetch('http://127.0.0.1:9333/json')).json(); const t = j.find(x => x.type === 'page'); if (t) return t.webSocketDebuggerUrl; } catch (e) { } await sleep(250); } throw new Error('no chrome'); }
const send = (m, p = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p })); });
(async () => {
  ws = new WebSocket(await connect()); await new Promise(r => ws.onopen = r);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) pend[m.id](m.result || m.error); else if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.args.map(a => a.value ?? a.description).join(' ')); else if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)); };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?${q}` });
  await sleep(+wait);
  if (js) { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); console.log('eval:', JSON.stringify(r.result?.value ?? r.exceptionDetails?.text)); await sleep(+(process.env.AFTER || 1200)); }
  const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out, Buffer.from(s.data, 'base64'));
  console.log(logs.slice(0, 15).join('\n')); ch.kill(); srv.close(); process.exit(0);
})().catch(e => { console.error(e); ch.kill(); process.exit(1); });
