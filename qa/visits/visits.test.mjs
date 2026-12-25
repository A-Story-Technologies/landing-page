/**
 * What the site may record about a visit, and what it must never record
 * (src/lib/analytics.ts, src/lib/visitorCookie.ts). Run by `npm run check`.
 *
 * Each case loads both modules fresh into a small pretend browser and reads
 * what was sent. The database's side is site-events-sql.test.mjs.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const read = (path) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const compile = (source) =>
    ts.transpileModule(source, {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
    }).outputText;
const dataUrl = (code) => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
const cookieCode = compile(read('src/lib/visitorCookie.ts'));
const analyticsCode = compile(read('src/lib/analytics.ts')).replaceAll('import.meta.env', 'globalThis.fixtureEnv');

const ENV = { VITE_SUPABASE_URL: 'https://fixture.invalid', VITE_SUPABASE_ANON_KEY: 'anon' };
const put = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
let loads = 0;

async function browser({ at = '/', host = 'astoryapp.com', referrer = '', env = ENV, nav = {}, status = 201, stored = {}, jar = {}, width = 1280, blocked = false } = {}) {
    const url = new URL(at, `https://${host}`);
    const b = { sent: [], jar: new Map(Object.entries(jar)), writes: [], stored, clock: 0, requests: 0 };
    const document = new EventTarget();
    Object.assign(document, { referrer, hidden: false });
    Object.defineProperty(document, 'cookie', {
        configurable: true,
        get: () => [...b.jar].map(([k, v]) => `${k}=${v}`).join('; '),
        set: (line) => {
            b.writes.push(line);
            const [, name, value] = line.match(/^([^=]+)=([^;]*)/);
            if (/Max-Age=0/.test(line)) b.jar.delete(name);
            else if (!blocked) b.jar.set(name, value);
        },
    });
    const window = new EventTarget();
    window.setTimeout = () => 1; // batches go out when the test says so
    put('window', window);
    put('document', document);
    put('navigator', { webdriver: false, ...nav });
    put('location', url);
    put('innerWidth', width);
    put('performance', { now: () => b.clock });
    put('localStorage', {
        getItem: (k) => { if (blocked) throw new Error('blocked'); return stored[k] ?? null; },
        setItem: (k, v) => { if (blocked) throw new Error('blocked'); stored[k] = v; },
        removeItem: (k) => { if (blocked) throw new Error('blocked'); delete stored[k]; },
    });
    put('fixtureEnv', env);
    put('fetch', async (address, init) => {
        b.requests++;
        b.address = address;
        b.init = init;
        b.sent.push(...JSON.parse(init.body));
        if (status === 'offline') throw new TypeError('Failed to fetch');
        return { status };
    });
    const cookieUrl = dataUrl(`/* ${++loads} */\n${cookieCode}`);
    b.cookie = await import(cookieUrl);
    b.analytics = await import(dataUrl(analyticsCode.replace('"./visitorCookie"', JSON.stringify(cookieUrl))));
    b.go = (path) => { url.pathname = path; b.analytics.pageViewed(path); };
    b.hide = async () => {
        document.hidden = true;
        document.dispatchEvent(new Event('visibilitychange'));
        await new Promise((r) => setImmediate(r));
    };
    b.show = () => { document.hidden = false; document.dispatchEvent(new Event('visibilitychange')); };
    b.analytics.initAnalytics();
    return b;
}
const passed = [];
const test = async (name, run) => {
    try { await run(); } catch (error) { console.error(`FAIL: ${name}`); throw error; }
    passed.push(name);
};

await test('A visit: page views, a step, and only the seconds the tab was visible', async () => {
    const b = await browser({ at: '/?utm_source=Email&email=rosa@example.invalid', width: 375 });
    b.go('/');
    b.clock = 4000;
    b.go('/how-it-works/');
    b.analytics.track('film_play', { file: 'a-story-film-720.mp4' });
    b.clock = 6000;
    await b.hide();
    b.clock = 90000;
    b.show();
    b.clock = 93000;
    await b.hide();
    assert.deepEqual(b.sent.map((e) => [e.event, e.path, e.props]), [
        ['page_view', '/', {}],
        ['page_left', '/', { seconds: 4 }],
        ['page_view', '/how-it-works', {}],
        ['film_play', '/how-it-works', { file: 'a-story-film-720.mp4' }],
        ['page_left', '/how-it-works', { seconds: 2 }],
        ['page_left', '/how-it-works', { seconds: 3 }],
    ]);
    assert.equal(b.requests, 2, 'batched');
    assert.equal(b.address, 'https://fixture.invalid/rest/v1/site_events');
    assert.equal(b.init.keepalive, true);
    assert.equal(new Set(b.sent.map((e) => e.visit_id)).size, 1);
    assert(b.sent.every((e) => e.source === 'email' && e.device === 'phone' && e.visitor_id === null));
    assert(!JSON.stringify(b.sent).includes('rosa'), 'no query string');
});

await test('Private family pages send nothing, even for track()', async () => {
    const b = await browser();
    for (const path of ['/p/rosa', '/P/rosa', '/contribute/rosa', '/l', '/l/', '/join', '/join/AB12CD', '/c/rosa', '/account', '/__design/a-story-home-vnext']) {
        b.go(path);
        b.clock += 5000;
        b.analytics.track('contact_mailto');
    }
    await b.hide();
    assert.deepEqual(b.sent, []);
});

await test('An unknown address is /404, and a guide is its route', async () => {
    const b = await browser();
    b.go('/rosa-nguyen-secret');
    b.go('/guides/rosa');
    await b.hide();
    assert.deepEqual(b.sent.map((e) => e.path), ['/404', '/guides/:slug']);
});

await test('No cookie or storage before a yes; the cookie after one; gone when withdrawn', async () => {
    const b = await browser();
    b.go('/');
    await b.hide();
    assert.deepEqual([b.writes, b.stored, b.cookie.cookieChoice()], [[], {}, 'unasked']);

    b.cookie.chooseCookie(true);
    assert.match(b.writes.at(-1), /^as_visitor=[a-f0-9]{32}; Max-Age=15552000; Path=\/; SameSite=Lax; Secure$/);
    assert.deepEqual([b.stored, b.cookie.cookieChoice()], [{}, 'yes']);
    b.go('/pricing');
    await b.hide();
    assert.equal(b.sent.at(-1).visitor_id, b.jar.get('as_visitor'));

    b.cookie.chooseCookie(false);
    b.go('/questions');
    await b.hide();
    assert.deepEqual([b.jar.size, b.stored, b.cookie.cookieChoice()], [0, { as_visitor_choice: 'no' }, 'no']);
    assert.equal(b.sent.at(-1).visitor_id, null, 'a no is still counted, without the cookie');
});

await test('A yes and a no each start a new visit, with no extra page view', async () => {
    const b = await browser();
    b.go('/');
    b.clock = 5000;
    b.cookie.chooseCookie(true);
    b.clock = 8000;
    b.analytics.track('film_play');
    b.cookie.chooseCookie(false);
    b.clock = 10000;
    await b.hide();
    const [view, before, film, after] = b.sent;
    assert.deepEqual(b.sent.map((e) => [e.event, e.props.seconds, Boolean(e.visitor_id)]), [
        ['page_view', undefined, false],
        ['page_left', 5, false], // the time before the yes stays unjoined
        ['film_play', undefined, true],
        ['page_left', 5, false], // the page was left after the no
    ]);
    assert.deepEqual(b.sent.map((e) => e.props.continued), [undefined, undefined, true, true], 'the dashboard must not count it twice');
    assert.equal(b.requests, 3, 'rows from before and after an answer never travel together');
    assert.equal(before.visit_id, view.visit_id);
    assert.equal(new Set([view.visit_id, film.visit_id, after.visit_id]).size, 3);
});

await test('A returning visitor is recognised, and a no in another tab is followed', async () => {
    const b = await browser({ jar: { as_visitor: 'a'.repeat(32) } });
    b.go('/');
    b.jar.delete('as_visitor');
    b.analytics.track('film_play');
    await b.hide();
    assert.deepEqual(b.sent.map((e) => e.visitor_id), ['a'.repeat(32), null]);
    assert.notEqual(b.sent[0].visit_id, b.sent[1].visit_id);
});

await test('Global Privacy Control and Do Not Track: nothing recorded, never asked, an old cookie removed', async () => {
    for (const nav of [{ globalPrivacyControl: true }, { doNotTrack: '1' }]) {
        const b = await browser({ nav, jar: { as_visitor: 'a'.repeat(32) } });
        assert.equal(b.jar.size, 0);
        assert.equal(b.cookie.cookieChoice(), 'browser-says-no');
        b.cookie.chooseCookie(true);
        assert.equal(b.jar.size, 0);
        b.go('/');
        b.analytics.track('film_play');
        await b.hide();
        assert.equal(b.analytics.analyticsEnabled(), false);
        assert.equal(b.requests, 0);
    }
});

await test('A signal switched on during the visit is followed at once, waiting rows included', async () => {
    const nav = {};
    const b = await browser({ nav });
    b.go('/');
    navigator.globalPrivacyControl = true;
    b.go('/pricing');
    b.analytics.track('film_play');
    await b.hide();
    assert.equal(b.requests, 0);
});

await test('A browser that blocks cookies and storage is asked once', async () => {
    for (const yes of [true, false]) {
        const b = await browser({ blocked: true });
        b.cookie.chooseCookie(yes);
        assert.equal(b.cookie.cookieChoice(), 'no');
    }
});

await test('Props: numbers, flags and short labels only', async () => {
    const b = await browser();
    b.go('/contact');
    b.analytics.track('contact_sent', {
        topic: 'A question', ok: true, n: 2,
        email: 'rosa@example.invalid', note: 'My mother was born in Hue, and she would like to tell you about it',
        nested: { a: 1 }, list: ['a'], none: null, nan: NaN, half: 1.5, phone: 12025550100, 'Bad key': 1,
    });
    b.analytics.track('contact_sent', Object.fromEntries(Array.from({ length: 20 }, (_, i) => ['k' + i, i])));
    b.analytics.track('not_an_event');
    await b.hide();
    const steps = b.sent.filter((e) => e.event !== 'page_view');
    assert.equal(steps.length, 2);
    assert.deepEqual(steps[0].props, { topic: 'A question', ok: true, n: 2 });
    assert.equal(Object.keys(steps[1].props).length, 12);
});

await test('Sources and screens', async () => {
    const cases = [
        ['', '', 'direct'],
        ['', 'https://www.google.co.uk/', 'google'],
        ['', 'https://l.facebook.com/l.php?u=secret', 'facebook'],
        ['', 'https://t.co/abc', 'x'],
        ['', 'https://chatgpt.com/', 'chatgpt'],
        ['', 'https://astoryapp.com/samples/', 'site'],
        ['', 'https://notgoogle.example/rosa', 'other'],
        ['', 'https://netflix.com/', 'other'],
        ['', 'https://duckduckgo.com/', 'duckduckgo'],
        ['', 'https://claude.ai/', 'claude'],
        ['', 'https://www.perplexity.ai/', 'perplexity'],
        ['', 'https://mail.google.com/', 'email'],
        ['?utm_source=', '', 'direct'],
        ['?utm_source=Facebook', 'https://www.google.com/', 'facebook'],
        ['?utm_source=chatgpt.com', '', 'chatgpt'],
        ['?utm_source=rosa-nguyen', 'https://www.google.com/', 'other'],
        ['?utm_source=12025550100', '', 'other'],
    ];
    for (const [search, referrer, expected] of cases) {
        const b = await browser({ at: '/' + search, referrer, width: 800 });
        b.go('/');
        await b.hide();
        assert.equal(b.sent[0].source, expected, referrer || search || 'direct');
        assert.equal(b.sent[0].device, 'tablet');
    }
});

await test('A missing or closed table stops sending; a passing error does not', async () => {
    for (const [status, requests] of [[404, 1], [401, 1], [403, 1], [429, 2], [500, 2], ['offline', 2]]) {
        const b = await browser({ status });
        b.go('/');
        await b.hide();
        b.show();
        b.go('/pricing');
        await b.hide();
        assert.equal(b.requests, requests, String(status));
    }
});

await test('Off without settings, away from astoryapp.com and under automation', async () => {
    for (const options of [{ env: {} }, { env: null }, { host: 'localhost:5173' }, { host: 'app.astoryapp.com' }, { host: 'preview.astoryapp.com' }, { host: 'astoryapp.com.example' }, { nav: { webdriver: true } }]) {
        const b = await browser(options);
        assert.equal(b.analytics.analyticsEnabled(), false);
        b.go('/');
        b.analytics.track('film_play');
        await b.hide();
        assert.equal(b.requests, 0);
    }
    const www = await browser({ host: 'www.astoryapp.com' });
    assert.equal(www.analytics.analyticsEnabled(), true);
});

await test('track() never throws', async () => {
    const b = await browser();
    b.go('/');
    put('fetch', () => { throw new Error('blocked'); });
    b.analytics.track('film_play', null);
    b.analytics.track();
    Object.defineProperty(document, 'cookie', { get() { throw new Error('sandboxed'); } });
    assert.equal(b.cookie.cookieChoice(), 'unasked');
    b.analytics.track('film_play');
    b.go('/pricing');
    await b.hide();
});

await test('Every route in App.tsx is a page, private, or on its way elsewhere', async () => {
    const b = await browser();
    const app = read('src/App.tsx');
    const routes = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]).filter((p) => p !== '*');
    assert(routes.length > 25);
    for (const route of routes) assert.notEqual(b.analytics.pagePattern(route.replace(':slug', 'x').replace(':code', 'x')), '/404', `${route}: add it to PAGES or PRIVATE`);
});

await test('The SQL lists of events, pages and sources are the site’s lists', async () => {
    const quoted = (text, quote) => [...text.matchAll(new RegExp(`${quote}([a-z0-9/:_-]+)${quote}`, 'g'))].map((m) => m[1]).sort();
    const site = (name) => quoted(read('src/lib/analytics.ts').replace(/\/\*[\s\S]*?\*\//g, '').match(new RegExp(`const ${name} = (?:new Set\\()?\\[([\\s\\S]*?)\\]`))[1], '"');
    const sql = (column) => quoted(read('supabase/site-events.sql').match(new RegExp(`check \\(${column} in \\(([\\s\\S]*?)\\)\\)`))[1], "'");
    assert.deepEqual(sql('event'), site('EVENTS'));
    assert.deepEqual(sql('path'), [...site('PAGES'), '/guides/:slug', '/404'].sort());
    assert.deepEqual(sql('source'), site('SOURCES'));
});

await test('Every option a form reports is a label that survives', async () => {
    for (const [file, name] of [
        ['src/pages/site/Contact.tsx', 'TOPICS'],
        ['src/pages/site/CollaborationForm.tsx', 'IDEAS'],
        ['src/pages/site/DemoBooking.tsx', 'SIZES'],
        ['src/pages/site/Care.tsx', 'CARE_KINDS'],
        ['src/lib/demoRequest.ts', 'INSTITUTION_KINDS'],
    ]) {
        const options = [...read(file).match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\]`))[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
        assert(options.length > 2, name);
        for (const option of options) assert.match(option, /^[A-Za-z0-9 &'_:.,-]{1,40}$/, `${name}: ${option}`);
    }
});

console.log(`PASS: ${passed.length} groups\n- ${passed.join('\n- ')}`);
