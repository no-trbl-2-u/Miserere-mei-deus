#!/usr/bin/env node
'use strict';
// Phone-screen driver for the web build. One daemon per tester; see README.md.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const CTL = Number(process.env.DRIVER_PORT || 4700);
const WEB = CTL + 1;
const [, , cmd = 'help', ...rest] = process.argv;

function flag(name, dflt) {
    const i = rest.indexOf('--' + name);
    return i >= 0 ? rest[i + 1] : dflt;
}

function client(line) {
    const req = http.request({ host: '127.0.0.1', port: CTL, method: 'POST' }, (res) => {
        let b = '';
        res.on('data', (d) => (b += d));
        res.on('end', () => process.stdout.write(b + '\n'));
    });
    req.on('error', () => {
        console.error('driver is not running: use `start`');
        process.exit(1);
    });
    req.end(line);
}

const quote = (a) => (/[\s;"]/.test(a) ? JSON.stringify(a) : a);

if (cmd === 'start') {
    const out = path.resolve(flag('out', '.'));
    fs.mkdirSync(path.join(out, 'shots'), { recursive: true });
    const log = fs.openSync(path.join(require('os').tmpdir(), `driver-${CTL}.log`), 'a');
    const child = spawn(process.execPath, [__filename, 'serve', ...rest], {
        detached: true,
        stdio: ['ignore', log, log],
    });
    child.unref();
    let tries = 0;
    const ping = () => {
        http.get({ host: '127.0.0.1', port: CTL, path: '/ping' }, () => client('see'))
            .on('error', () => (++tries > 100 ? console.error('start failed') : setTimeout(ping, 200)));
    };
    ping();
} else if (cmd === 'serve') {
    serve();
} else if (cmd === 'do') {
    client(rest.join(' '));
} else if (cmd === 'help') {
    console.log(fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8'));
} else {
    client([cmd, ...rest].map(quote).join(' '));
}

async function serve() {
    const { chromium } = require('playwright');
    const webDir = path.resolve(flag('web'));
    const out = path.resolve(flag('out', '.'));
    const [width, height] = flag('size', '390x844').split('x').map(Number);
    const logFile = path.join(out, 'log.jsonl');
    const shotDir = path.join(out, 'shots');
    const lookFile = path.join(require('os').tmpdir(), `look-${CTL}.png`);
    const types = { '.js': 'application/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };

    http.createServer((req, res) => {
        let f = path.join(webDir, decodeURIComponent(req.url.split('?')[0]));
        if (!f.startsWith(webDir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(webDir, 'index.html');
        res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
        fs.createReadStream(f).pipe(res);
    }).listen(WEB, '127.0.0.1');

    const profile = path.join(require('os').tmpdir(), `profile-${CTL}-${path.basename(out)}`);
    let ctx, page, cdp;
    const errors = [];
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const screen = () => {
        try { return new URL(page.url()).pathname; } catch { return '-'; }
    };
    const log = (entry) => fs.appendFileSync(logFile, JSON.stringify({ t: new Date().toISOString(), screen: screen(), ...entry }) + '\n');

    async function open() {
        const executablePath = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
        ctx = await chromium.launchPersistentContext(profile, {
            executablePath,
            viewport: { width, height }, screen: { width, height },
            deviceScaleFactor: 2, hasTouch: true, isMobile: true,
        });
        // Nothing but the local build is reachable: no test play can reach a live service.
        await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => {
            log({ action: 'blocked-request', host: new URL(r.request().url()).host });
            r.abort();
        });
        page = ctx.pages()[0] || (await ctx.newPage());
        cdp = await ctx.newCDPSession(page);
        page.on('pageerror', (e) => { errors.push(String(e)); log({ action: 'page-error', error: String(e).slice(0, 600) }); });
        page.on('console', (m) => { if (m.type() === 'error') log({ action: 'console-error', error: m.text().slice(0, 400) }); });
        page.on('dialog', async (d) => { log({ action: 'dialog', text: d.message() }); await d.accept(); });
        await page.goto(`http://127.0.0.1:${WEB}/`);
        await sleep(2500);
    }

    const scan = () => page.evaluate(() => {
        const W = innerWidth, H = innerHeight;
        const shown = (el) => {
            let o = 1;
            for (let e = el; e; e = e.parentElement) {
                const s = getComputedStyle(e);
                if (s.display === 'none' || s.visibility === 'hidden') return false;
                o *= Number(s.opacity);
            }
            return o > 0.12;
        };
        // Hit-test by paint order, pointer-events forced on, so a covered screen or tab is not reported.
        const force = document.createElement('style');
        force.textContent = '*{pointer-events:auto!important}';
        document.head.appendChild(force);
        const opaque = (e) => {
            if (['IMG', 'CANVAS', 'VIDEO'].includes(e.tagName)) return false;
            const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
            return !!m && (m.length < 4 || Number(m[3]) > 0.85) && shown(e);
        };
        const onTop = (el, x, y) => {
            if (x < 0 || y < 0 || x >= W || y >= H) return false;
            for (const hit of document.elementsFromPoint(x, y)) {
                if (el.contains(hit) || hit.contains(el)) return true;
                const b = hit.getBoundingClientRect();
                if (b.width >= W * 0.9 && b.height >= H * 0.7 && opaque(hit)) return false;
            }
            return false;
        };
        const texts = [], taps = [], scrolls = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n; (n = walker.nextNode());) {
            const t = n.textContent.replace(/\s+/g, ' ').trim();
            const el = n.parentElement;
            if (!t || !el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE'].includes(el.tagName)) continue;
            const r = document.createRange();
            r.selectNodeContents(n);
            const b = r.getBoundingClientRect();
            const x = Math.round(b.x + b.width / 2), y = Math.round(b.y + b.height / 2);
            if (b.width < 2 || !shown(el) || !onTop(el, x, y)) continue;
            texts.push({ x, y, t });
        }
        for (const el of document.querySelectorAll('input,textarea')) {
            const b = el.getBoundingClientRect();
            if (b.width && shown(el)) texts.push({ x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2), t: `[input: ${el.value || el.placeholder || ''}]` });
        }
        for (const el of document.querySelectorAll('button,a,[role=button],[tabindex="0"]')) {
            const b = el.getBoundingClientRect();
            const x = Math.round(b.x + b.width / 2), y = Math.round(b.y + b.height / 2);
            if (b.width < 4 || b.height < 4 || !shown(el) || !onTop(el, x, y)) continue;
            const off = el.getAttribute('aria-disabled') === 'true' || el.disabled;
            taps.push({ x, y, w: Math.round(b.width), h: Math.round(b.height), t: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 90), off });
        }
        for (const el of document.querySelectorAll('div')) {
            const s = getComputedStyle(el);
            const b = el.getBoundingClientRect();
            const x = b.x + b.width / 2, y = b.y + b.height / 2;
            const v = /(auto|scroll)/.test(s.overflowY) && el.scrollHeight - el.clientHeight > 12;
            const h = /(auto|scroll)/.test(s.overflowX) && el.scrollWidth - el.clientWidth > 12;
            if ((!v && !h) || !shown(el) || !onTop(el, x, y)) continue;
            scrolls.push({ x: Math.round(x), y: Math.round(y), v: v ? [Math.round(el.scrollTop), el.scrollHeight - el.clientHeight] : null, h: h ? [Math.round(el.scrollLeft), el.scrollWidth - el.clientWidth] : null });
        }
        force.remove();
        const order = (a, b) => a.y - b.y || a.x - b.x;
        return { texts: texts.sort(order), taps: taps.sort(order), scrolls };
    });

    async function see() {
        const s = await scan();
        const lines = [`== ${screen()}  ${width}x${height} ==`];
        let row = [], rowY = -99;
        const flush = () => { if (row.length) lines.push(`y${rowY}  ${row.join('  |  ')}`); row = []; };
        for (const e of s.texts) {
            if (Math.abs(e.y - rowY) > 6) { flush(); rowY = e.y; }
            row.push(`${e.t} @${e.x}`);
        }
        flush();
        lines.push('-- tappable (x,y wxh) --');
        for (const b of s.taps) lines.push(`${b.x},${b.y} ${b.w}x${b.h} ${b.t || '(no text)'}${b.off ? ' (greyed)' : ''}`);
        for (const c of s.scrolls) lines.push(`scrollable at ${c.x},${c.y}${c.v ? ` down ${c.v[0]}/${c.v[1]}px` : ''}${c.h ? ` right ${c.h[0]}/${c.h[1]}px` : ''}`);
        if (errors.length) lines.push(`!! ${errors.splice(0).join(' | ').slice(0, 500)}`);
        return lines.join('\n');
    }

    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    async function drag(x1, y1, x2, y2, ms = 450) {
        await touch('touchStart', x1, y1);
        await sleep(60);
        for (let i = 1; i <= 15; i++) {
            await touch('touchMove', x1 + ((x2 - x1) * i) / 15, y1 + ((y2 - y1) * i) / 15);
            await sleep(ms / 15);
        }
        await touch('touchEnd');
    }
    // Two fingers around x,y; scale below 1 zooms out, above 1 zooms in.
    async function pinch(x, y, scale) {
        const from = scale < 1 ? 120 : 50;
        const send = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }] });
        await send('touchStart', from);
        for (let i = 1; i <= 12; i++) { await send('touchMove', from * (1 + ((scale - 1) * i) / 12)); await sleep(30); }
        await send('touchEnd');
    }
    async function point(args) {
        if (args.length >= 2 && !isNaN(args[0]) && !isNaN(args[1])) return [Number(args[0]), Number(args[1])];
        const want = String(args[0]).toLowerCase();
        const s = await scan();
        const all = [...s.texts, ...s.taps].filter((e) => e.t.toLowerCase().includes(want));
        const exact = all.filter((e) => e.t.toLowerCase() === want);
        const hit = (exact.length ? exact : all)[Number(args[1] || 0)];
        if (!hit) throw new Error(`no visible text "${args[0]}"`);
        return [hit.x, hit.y];
    }

    async function capture(clipScale, format, quality) {
        const r = await cdp.send('Page.captureScreenshot', { format, quality, clip: { x: 0, y: 0, width, height, scale: clipScale } });
        return Buffer.from(r.data, 'base64');
    }

    async function run(words) {
        const [c, ...a] = words;
        let quiet = false, note = '';
        if (c === 'tap') { const [x, y] = await point(a); await page.touchscreen.tap(x, y); }
        else if (c === 'doubletap') { const [x, y] = await point(a); await page.touchscreen.tap(x, y); await sleep(80); await page.touchscreen.tap(x, y); }
        else if (c === 'hold') { const [x, y] = await point(a); const ms = Number((isNaN(a[0]) ? a[1] : a[2]) || 800); await touch('touchStart', x, y); await sleep(ms); note = await see(); await touch('touchEnd'); note = `while held:\n${note}\nafter release:`; }
        else if (c === 'drag') { await drag(...a.map(Number)); }
        else if (c === 'pinch') { await pinch(Number(a[0]), Number(a[1]), Number(a[2])); }
        else if (c === 'type') { await page.keyboard.type(a.join(' ')); }
        else if (c === 'key') { await page.keyboard.press(a[0]); }
        else if (c === 'wait') { await sleep(Number(a[0] || 1000)); }
        else if (c === 'reload') { await page.reload(); await sleep(2500); }
        else if (c === 'back') { await page.goBack().catch(() => {}); await sleep(800); }
        else if (c === 'forward') { await page.goForward().catch(() => {}); await sleep(800); }
        else if (c === 'reopen') { await ctx.close(); await open(); }
        else if (c === 'see') { /* print only */ }
        else if (c === 'note') { log({ action: 'note', text: a.join(' ') }); return ''; }
        else if (c === 'look') {
            fs.writeFileSync(lookFile, await capture(0.5, 'png'));
            quiet = true; note = lookFile;
        } else if (c === 'shot') {
            const n = fs.readdirSync(shotDir).filter((f) => f.endsWith('.webp')).length + 1;
            const slug = a.join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'screen';
            const name = `${String(n).padStart(3, '0')}-${slug}.webp`;
            let buf;
            for (const [scale, q] of [[1, 55], [1, 35], [0.75, 45], [0.5, 60], [0.5, 35]]) {
                buf = await capture(scale, 'webp', q);
                if (buf.length <= 150000) break;
            }
            fs.writeFileSync(path.join(shotDir, name), buf);
            quiet = true; note = `shots/${name} ${Math.round(buf.length / 1024)}KB`;
        } else if (c === 'stop') { log({ action: 'stop' }); setTimeout(() => ctx.close().then(() => process.exit(0)), 100); return 'stopped'; }
        else throw new Error(`unknown command ${c}`);
        if (c !== 'see') log({ action: c, args: a, ...(c === 'shot' ? { file: note.split(' ')[0] } : {}) });
        if (quiet) return note;
        if (['tap', 'doubletap', 'drag', 'pinch', 'hold', 'type', 'key'].includes(c)) await sleep(700);
        return note ? `${note}\n${await see()}` : await see();
    }

    // `a; b; c` runs in order; only the last command's screen is printed, plus every look/shot line.
    function parse(line) {
        const cmds = [[]];
        for (const m of line.matchAll(/"((?:\\.|[^"\\])*)"|(;)|([^\s;"]+)/g)) {
            if (m[2]) cmds.push([]);
            else cmds[cmds.length - 1].push(m[1] !== undefined ? JSON.parse(`"${m[1]}"`) : m[3]);
        }
        return cmds.filter((c) => c.length);
    }

    await open();
    log({ action: 'open', size: `${width}x${height}` });
    let queue = Promise.resolve();
    http.createServer((req, res) => {
        if (req.method === 'GET') return res.end('ok');
        let body = '';
        req.on('data', (d) => (body += d));
        req.on('end', () => {
            queue = queue.then(async () => {
                const printed = [];
                try {
                    const cmds = parse(body);
                    for (let i = 0; i < cmds.length; i++) {
                        const out = await run(cmds[i]);
                        if (i === cmds.length - 1 || ['look', 'shot'].includes(cmds[i][0])) printed.push(out);
                    }
                } catch (e) {
                    printed.push(`ERROR: ${e.message.split('\n')[0]}`);
                    log({ action: 'driver-error', error: e.message.slice(0, 300), line: body });
                }
                res.end(printed.join('\n'));
            });
        });
    }).listen(CTL, '127.0.0.1');
}
