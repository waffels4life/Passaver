<p align="center">
  <img src="assets/logo.svg" alt="Passaver" width="160" />
</p>

# Passaver

**Open it. Copy the password. Save. Done.**

Passaver is a tiny browser extension that creates a random password for the site you are on and saves it, with your username, into a plain text note on your computer. That's all it does.

## Why does this exist?

Because I had to reset my password for the third time. For one site. Yes.

The rule is simple: never use the same password on every site. So I used to pick a random password and never write it down anywhere. As if that were the hardest job in the world. So I built Passaver.

It is made for people who want the simplest thing possible: open it, copy the password, (type a username if you feel like it), and save. From now on you always have your password and username. Hooray!

## How it works

1. Click the extension icon. A new random 20-character password is created every time you open it.
2. The name field is filled in automatically from the site address. For `https://www.example.com/login/1/other` it uses `example`. Leave it, or type your username instead.
3. Press **Copy** to copy the password.
4. Press **Save to notes** to write the site, address, username and password into `passaver.txt`.

The first time you save, Passaver asks you to choose a folder. It creates `passaver.txt` there. If the file is ever missing, it is created again.

### Password rules

- Always 20 characters.
- Letters (lower and upper case), numbers and symbols, mixed in random order.
- At least one character from each group.
- Made with the browser's secure random generator (`crypto.getRandomValues`), not `Math.random`.

### Duplicate check

Before saving, Passaver reads the note and compares:

| Site | Username | Result |
|------|----------|--------|
| same | same | Error, nothing is saved |
| same | different | Saved |
| different | any | Saved |

### Settings (gear icon)

- **Open notes file**: shows `passaver.txt` in a new tab.
- **Change folder**: choose a different folder for the note.

There is nothing else to configure. That is on purpose.

## Note file format

```
Site: example
URL: https://www.example.com
Username: arsam
Password: <the generated password>
Saved: 2026-12-13 10:20
----------------------------------------
```

## Install

You need a Chromium-based browser (Chrome, Edge, Brave, ...). Firefox is not supported because it does not have the folder access API that Passaver uses.

1. Download or clone this project.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `dist` folder.

## Build from source

You need Node.js.

```bash
npm install
npm run build
```

Then reload the extension in `chrome://extensions`.

Any change in `src/` or `public/` needs a new build, because the extension always loads from `dist/`.

## Project structure

```
src/lib.ts       password, site name, folder storage, note file logic
src/popup.ts     the popup window
src/manager.ts   the folder picker and notes viewer page
public/          HTML, CSS, icons and manifest (copied to dist)
dist/            the built extension you load in the browser
```

## FAQ

**There are much better and more secure password managers. Why should I use this one?**

Because here in Iran even the simplest site often will not load, and many of those tools are out of reach. Also, I am a computer engineer, so I don't care that other ones exist. I build my own.

**How is the text file kept safe?**

By a very strong and reasonable creature called a human. You. Do you really think you cannot look after one file? Is a hundred people using your laptop?

I mean use your brain. The passwords are stored as plain text. Anyone who can open the file can read every password. Just keep the folder somewhere only you can reach.

**Wouldn't it be nice to put a password on the text file?**

Ah, of course. The whole point of this program is that you don't have to remember passwords. And now you want to add a password to the program that fights forgotten passwords? If your memory were that good, you would not be here. So no. Forget that one and goodbye to all your sites.

## Notes

- After you restart the browser, it may ask again for permission to use the folder. Allow it, then press Save again.
- Passaver only reads the address of the tab you open it on. It sends nothing anywhere.
- Everything happens on your device. nothing is sent anywhere.

## About the project

This is version 1.0, and it is my very first browser extension and my very first TypeScript project. I built it to solve a real problem of mine.

If you find a bug, just leave it be. I probably don't know how to fix it.