import {
  appendEntry,
  ensurePermission,
  extractOrigin,
  extractSiteName,
  generatePassword,
  isDuplicate,
  loadDirectory,
  openManager,
  parseEntries,
  readNotes,
} from './lib.js';

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

const passwordEl = el<HTMLElement>('password');
const copyBtn = el<HTMLButtonElement>('copyBtn');
const nameInput = el<HTMLInputElement>('name');
const saveBtn = el<HTMLButtonElement>('saveBtn');
const statusEl = el<HTMLElement>('status');
const settingsBtn = el<HTMLButtonElement>('settingsBtn');
const menu = el<HTMLElement>('menu');

let site = '';
let origin = '';
const password = generatePassword();

function setStatus(message: string, kind: 'ok' | 'error' | '' = ''): void {
  statusEl.textContent = message;
  statusEl.className = `status ${kind}`;
}

async function init(): Promise<void> {
  passwordEl.textContent = password;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  site = extractSiteName(tab?.url);
  origin = extractOrigin(tab?.url);
  nameInput.value = site;

  if (!site) {
    setStatus('Open a website first, then click the extension.', 'error');
  }
}

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(password);
    copyBtn.textContent = 'Copied';
    copyBtn.classList.add('done');
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
      copyBtn.classList.remove('done');
    }, 1500);
  } catch {
    setStatus('Could not copy. Select the password and copy it by hand.', 'error');
  }
});

nameInput.addEventListener('input', () => {
  saveBtn.disabled = false;
  saveBtn.textContent = 'Save to notes';
  setStatus('');
});

saveBtn.addEventListener('click', async () => {
  if (!site) {
    setStatus('No website found on this tab.', 'error');
    return;
  }
  const username = nameInput.value.trim() || site;

  try {
    const dir = await loadDirectory();
    if (!dir) {
      openManager('folder');
      window.close();
      return;
    }

    if (!(await ensurePermission(dir))) {
      setStatus('Folder access was not allowed. Click Save again and allow it.', 'error');
      return;
    }

    const entries = parseEntries(await readNotes(dir));
    if (isDuplicate(entries, site, username)) {
      setStatus(`"${username}" is already saved for ${site}. Use another name.`, 'error');
      return;
    }

    await appendEntry(dir, { site, url: origin, username, password });
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saved';
    setStatus('Saved to passaver.txt', 'ok');
  } catch (error) {
    if (error instanceof DOMException && error.name === 'NotFoundError') {
      setStatus('The folder was not found. Choose it again from the menu.', 'error');
    } else {
      setStatus('Could not save the note. Choose the folder again from the menu.', 'error');
    }
  }
});

/* ---------- Settings menu ---------- */

function closeMenu(): void {
  menu.hidden = true;
  settingsBtn.setAttribute('aria-expanded', 'false');
}

settingsBtn.addEventListener('click', (event) => {
  event.stopPropagation();
  menu.hidden = !menu.hidden;
  settingsBtn.setAttribute('aria-expanded', String(!menu.hidden));
});

document.addEventListener('click', closeMenu);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

el<HTMLButtonElement>('openNotes').addEventListener('click', () => {
  openManager('notes');
  window.close();
});

el<HTMLButtonElement>('changeFolder').addEventListener('click', () => {
  openManager('folder');
  window.close();
});

void init();
