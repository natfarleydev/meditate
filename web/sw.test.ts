import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');

// A browser's cache storage, shared by every version of the worker.
function fakeBrowser(site: Record<string, string>) {
  const stores = new Map<string, Map<string, Response>>();
  const open = async (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name)!;
    return {
      addAll: async (requests: { url: string }[]) =>
        requests.forEach(({ url }) => store.set(url, new Response(site[url]))),
      match: async ({ url }: { url: string }) => store.get(url)?.clone(),
    };
  };
  const caches = { open, keys: async () => [...stores.keys()], delete: async (name: string) => stores.delete(name) };

  return {
    cacheNames: () => [...stores.keys()],
    startWorker(CACHE: string, FILES: string[]) {
      const handlers: Record<string, (event: object) => void> = {};
      runInNewContext(source, {
        CACHE,
        FILES,
        Response,
        caches,
        Request: function (url: string) { return { url }; },
        fetch: async () => { throw new Error('offline'); },
        addEventListener: (type: string, handler: (event: object) => void) => { handlers[type] = handler; },
      });
      const send = async (type: string, event = {}) => {
        let result: unknown;
        const settle = (promise: unknown) => { result = promise; };
        handlers[type]({ ...event, waitUntil: settle, respondWith: settle });
        return (await result) as Response;
      };
      return {
        install: () => send('install'),
        activate: () => send('activate'),
        get: (url: string, headers = {}) => send('fetch', { request: { url, headers: new Headers(headers) } }),
      };
    },
  };
}

test('an installed site opens without a connection', async () => {
  const worker = fakeBrowser({ '/': 'the page' }).startWorker('v1', ['/']);
  await worker.install();
  assert.equal(await (await worker.get('/')).text(), 'the page');
});

test('a new version replaces the old one', async () => {
  const browser = fakeBrowser({ '/': 'the page' });
  await browser.startWorker('meditate-v1', ['/']).install();
  const next = browser.startWorker('meditate-v2', ['/']);
  await next.install();
  await next.activate();
  assert.deepEqual(browser.cacheNames(), ['meditate-v2']);
});

test("a new version leaves other sites' files alone", async () => {
  const browser = fakeBrowser({ '/': 'the page' });
  await browser.startWorker('another-site', ['/']).install();
  const worker = browser.startWorker('meditate-v1', ['/']);
  await worker.install();
  await worker.activate();
  assert.deepEqual(browser.cacheNames(), ['another-site', 'meditate-v1']);
});

test('audio can be fetched in parts, which Safari needs to play it', async () => {
  const worker = fakeBrowser({ '/bell.m4a': '0123456789' }).startWorker('v1', ['/bell.m4a']);
  await worker.install();

  const middle = await worker.get('/bell.m4a', { range: 'bytes=2-4' });
  assert.equal(middle.status, 206);
  assert.equal(middle.headers.get('content-range'), 'bytes 2-4/10');
  assert.equal(await middle.text(), '234');

  const rest = await worker.get('/bell.m4a', { range: 'bytes=7-' });
  assert.equal(rest.headers.get('content-range'), 'bytes 7-9/10');
  assert.equal(await rest.text(), '789');
});
