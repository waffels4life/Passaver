import { FILE_NAME, ensureNoteFile, ensurePermission, hasPermission, loadDirectory, readNotes, saveDirectory, } from './lib.js';
function el(id) {
    return document.getElementById(id);
}
const title = el('title');
const message = el('message');
const actionBtn = el('actionBtn');
const notesBox = el('notes');
const switchLink = el('switchLink');
function show(text, kind = '') {
    message.textContent = text;
    message.className = `status ${kind}`;
}
/* ---------- Folder view ---------- */
async function folderView() {
    title.textContent = 'Choose a folder';
    notesBox.hidden = true;
    switchLink.textContent = 'Open notes file';
    switchLink.href = '#notes';
    const current = await loadDirectory();
    show(current
        ? `Current folder: ${current.name}. Pick another one to change it.`
        : `Passaver keeps one file, ${FILE_NAME}, in the folder you choose.`);
    actionBtn.hidden = false;
    actionBtn.textContent = current ? 'Change folder' : 'Choose folder';
    actionBtn.onclick = async () => {
        try {
            const dir = await window.showDirectoryPicker({ id: 'passaver', mode: 'readwrite' });
            await saveDirectory(dir);
            await ensureNoteFile(dir);
            show(`Done. Notes will be saved in ${dir.name}/${FILE_NAME}. You can close this tab.`, 'ok');
            actionBtn.textContent = 'Change folder';
        }
        catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError')
                return;
            show('Could not use this folder. Try a different one.', 'error');
        }
    };
}
/* ---------- Notes view ---------- */
async function notesView() {
    title.textContent = FILE_NAME;
    notesBox.hidden = true;
    actionBtn.hidden = true;
    switchLink.textContent = 'Change folder';
    switchLink.href = '#folder';
    const dir = await loadDirectory();
    if (!dir) {
        show('No folder chosen yet.');
        actionBtn.hidden = false;
        actionBtn.textContent = 'Choose folder';
        actionBtn.onclick = () => {
            location.hash = 'folder';
        };
        return;
    }
    const load = async () => {
        try {
            const text = await readNotes(dir);
            show(`${dir.name}/${FILE_NAME}`);
            notesBox.textContent = text === '' ? 'No saved passwords yet.' : text;
            notesBox.hidden = false;
            actionBtn.hidden = true;
        }
        catch {
            show('Could not read the file. Choose the folder again.', 'error');
        }
    };
    if (await hasPermission(dir)) {
        await load();
        return;
    }
    show('Passaver needs your permission to read the folder.');
    actionBtn.hidden = false;
    actionBtn.textContent = 'Allow access';
    actionBtn.onclick = async () => {
        if (await ensurePermission(dir)) {
            await load();
        }
        else {
            show('Access was not allowed.', 'error');
        }
    };
}
function route() {
    void (location.hash === '#notes' ? notesView() : folderView());
}
window.addEventListener('hashchange', route);
route();
