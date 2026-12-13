export const FILE_NAME = 'passaver.txt';
export const PASSWORD_LENGTH = 20;
const SEPARATOR = '----------------------------------------';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?/';
/* ---------- Password ---------- */
// Unbiased random integer in [0, max) using rejection sampling.
function randomInt(max) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buffer = new Uint32Array(1);
    do {
        crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return buffer[0] % max;
}
function pick(chars) {
    return chars[randomInt(chars.length)];
}
export function generatePassword(length = PASSWORD_LENGTH) {
    const all = LOWER + UPPER + DIGITS + SYMBOLS;
    // Guarantee one character from every group, fill the rest from all groups.
    const chars = [pick(LOWER), pick(UPPER), pick(DIGITS), pick(SYMBOLS)];
    while (chars.length < length) {
        chars.push(pick(all));
    }
    // Fisher-Yates shuffle so the guaranteed characters are not always first.
    for (let i = chars.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
}
/* ---------- Site name ---------- */
const SECOND_LEVEL_LABELS = new Set(['co', 'com', 'org', 'net', 'gov', 'edu', 'ac']);
// "https://www.example.com/login/1" -> "example"
export function extractSiteName(rawUrl) {
    if (!rawUrl)
        return '';
    let url;
    try {
        url = new URL(rawUrl);
    }
    catch {
        return '';
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:')
        return '';
    const host = url.hostname.toLowerCase();
    // IP addresses and IPv6 stay as they are.
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':'))
        return host;
    const parts = host.replace(/^www\./, '').split('.');
    if (parts.length === 1)
        return parts[0];
    const tld = parts[parts.length - 1];
    const second = parts[parts.length - 2];
    // Handles names like "site.co.uk" or "site.com.au".
    if (parts.length >= 3 && tld.length === 2 && SECOND_LEVEL_LABELS.has(second)) {
        return parts[parts.length - 3];
    }
    return second;
}
export function extractOrigin(rawUrl) {
    if (!rawUrl)
        return '';
    try {
        return new URL(rawUrl).origin;
    }
    catch {
        return '';
    }
}
/* ---------- Saved folder (IndexedDB) ---------- */
const DB_NAME = 'passaver';
const STORE_NAME = 'kv';
const DIR_KEY = 'directory';
function openDb() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}
export async function saveDirectory(handle) {
    const db = await openDb();
    await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(handle, DIR_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
    db.close();
}
export async function loadDirectory() {
    const db = await openDb();
    const handle = await new Promise((resolve, reject) => {
        const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(DIR_KEY);
        request.onsuccess = () => resolve(request.result ?? null);
        request.onerror = () => reject(request.error);
    });
    db.close();
    return handle;
}
export async function hasPermission(dir) {
    return (await dir.queryPermission({ mode: 'readwrite' })) === 'granted';
}
// Must be called from a click handler when it needs to ask the user.
export async function ensurePermission(dir) {
    if (await hasPermission(dir))
        return true;
    return (await dir.requestPermission({ mode: 'readwrite' })) === 'granted';
}
/* ---------- Note file ---------- */
export async function ensureNoteFile(dir) {
    await dir.getFileHandle(FILE_NAME, { create: true });
}
export async function readNotes(dir) {
    try {
        const fileHandle = await dir.getFileHandle(FILE_NAME);
        return await (await fileHandle.getFile()).text();
    }
    catch (error) {
        if (error instanceof DOMException && error.name === 'NotFoundError')
            return '';
        throw error;
    }
}
export function parseEntries(text) {
    const entries = [];
    for (const block of text.split(SEPARATOR)) {
        const site = /^Site:[ \t]*(.*)$/m.exec(block)?.[1]?.trim();
        const username = /^Username:[ \t]*(.*)$/m.exec(block)?.[1]?.trim();
        if (site !== undefined && username !== undefined) {
            entries.push({ site, username });
        }
    }
    return entries;
}
// Same site with a different username is fine. Same site and same username is a duplicate.
export function isDuplicate(entries, site, username) {
    const s = site.toLowerCase();
    const u = username.toLowerCase();
    return entries.some((e) => e.site.toLowerCase() === s && e.username.toLowerCase() === u);
}
function formatDate(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return (`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}`);
}
export async function appendEntry(dir, data) {
    const existing = await readNotes(dir);
    const prefix = existing === '' || existing.endsWith('\n') ? existing : existing + '\n';
    const block = [
        `Site: ${data.site}`,
        `URL: ${data.url}`,
        `Username: ${data.username}`,
        `Password: ${data.password}`,
        `Saved: ${formatDate(new Date())}`,
        SEPARATOR,
        '',
    ].join('\n');
    const fileHandle = await dir.getFileHandle(FILE_NAME, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(prefix + block);
    await writable.close();
}
/* ---------- Extension pages ---------- */
export function openManager(view) {
    void chrome.tabs.create({ url: chrome.runtime.getURL(`manager.html#${view}`) });
}
