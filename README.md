# Anniversary template

A website you give someone you love on your anniversary. It opens like a small
museum of the two of you: framed photos with handwritten captions, a few
questions for them to answer, your Valentine's days side by side, a letter that
writes itself with a pen, and a gift in an envelope at the end. A song plays
the whole way through.

It was made for an iPad first and works on phones and laptops too. There is no
build step, no framework and nothing to install. You change one file of words,
drop in your photos and put it online for free.

Made by Isaac Somto.

**See the demo:** https://isaacsomto.github.io/anniversary-template/

To make your own, click **Use this template** at the top of this page (or download
the folder), then follow the steps below.

## What's in the folder

| Path | What it is |
| --- | --- |
| `content.js` | Every word on the page, and which photo goes where. This is the file you edit. |
| `photos/` | Your photos and videos. The couple here now is sample footage to replace (credits in `photos/CREDITS.txt`). |
| `photos/sm/` | A lighter copy of every photo (see below). |
| `photos/small/` | Small copies for the fast slideshow in the first frame. |
| `music/` | The song. A sample one is there now (credit in `music/CREDITS.txt`). |
| `art/` | The flowers, paintings and gold frame. Credits in `art/CREDITS.txt`. |
| `index.html`, `story.js` | The page itself. You don't need to touch these. |

## 1. See it on your computer

The page loads its files as modules, so it has to be opened through a small
local server rather than by double-clicking `index.html`. On a Mac, open
Terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser. Add `?open` to the address
(http://localhost:8000/?open) to skip the opening cards while you work.

## 2. Make it yours

Open `content.js` in any text editor. Each part has a note above it saying
what it does. In order down the page:

1. **Names, dates and title** at the top.
2. **The opening cards** (`intro`): the lines they tap through before the
   page opens.
3. **Moments**: one line per photo, with a date and a caption. Start a
   chapter with `chapter` and `chapterNote`. The first chapter shows its
   photos in rows; `rows: [2, 3, 1, 2]` means a row of 2, then 3, then 1, then
   2, and should add up to the number of photos in that chapter. The second
   chapter is a gallery that slides sideways as you scroll.
4. **Questions** (`quiz`): they answer each one in their own words.
5. **Song** (`songs`).
6. **Valentine's days**.
7. **The letter**, your name under it, and a portrait for the oval frame.
8. **The gift** in the envelope.
9. **The closing words**.

### Photos

1. Put your photos in `photos/` and write their names in `content.js`, for
   example `src: 'photos/first-date.jpg'`. Any shape works.
2. Every `.jpg` needs a lighter copy with the same name in `photos/sm/`. It
   shows first so a frame is never blank on a slow connection, then the full
   photo takes its place. On a Mac this makes them all at once:

   ```bash
   for f in photos/*.jpg; do sips -Z 900 "$f" --out photos/sm/; done
   ```

3. The slideshow in the first frame uses copies from `photos/small/`:

   ```bash
   for f in photos/*.jpg; do sips -Z 600 "$f" --out photos/small/; done
   ```

4. If you change `introPhoto`, change the matching `preload` line near the
   top of `index.html` too, so the opening photo loads first.
5. Delete the stand-in photos you no longer use.

Videos work too (`.mp4` is safest). They loop silently in their frame and
play with sound when tapped. Each video needs a still image with the same name
ending in `.poster.jpg` in `photos/sm/`, so `photos/beach.mp4` needs
`photos/sm/beach.poster.jpg`. A screenshot of the first frame is fine.

### The song

The template plays a sample song, Slow Jam by Kevin MacLeod. To use your own,
put an `.mp3` in `music/`, list it in `songs` and delete `music/slow-jam.mp3`:

```js
songs: [
  { src: 'music/our-song.mp3', title: 'Our Song', artist: 'Someone', start: 0 },
],
```

`start` is the second the song begins at. Only put music online that you have
the right to share. If you keep the song out of a public copy of your site,
add `music/*.mp3` to `.gitignore`.

## 3. Get their answers by email (free)

The answers are saved on their device as they write. After the last question
there is a **Send my answers** button that emails you every answer at once.

1. Go to https://web3forms.com and enter the email you want the answers sent
   to. They send you an access key (a long code).
2. Paste it into `content.js`:

   ```js
   answers: {
     web3formsKey: 'paste-your-key-here',
   },
   ```

The key is meant to sit in a web page. All it can do is send emails to you.
You also get an email when they tap **Get the card details from me** on the
gift, so you know to send them.

## 4. Put it online (free, on Vercel)

1. Put this folder on GitHub (GitHub Desktop: File, Add Local Repository,
   then Publish repository; keep it private if it holds your real photos).
2. Go to https://vercel.com, sign in with GitHub, click **Add New**, then
   **Project**, and import the repository.
3. Leave every setting as it is and click **Deploy**. A minute later you have
   an address like `your-project.vercel.app`.

Every push to GitHub updates the site within a minute. `vercel.json` keeps
search engines from listing the site and caches photos so it opens fast on a
second visit. Anyone with the link can still open it, so only send it to them.

## When you change something

At the bottom of `index.html` the page loads `story.js?v=10`, and the first
line of `story.js` loads `content.js?v=10`. After a change, raise both numbers
by one so phones and iPads fetch the new files together instead of mixing an
old page with a new one.

## Before you send the link

- Open it on the device they'll use, with the sound on. iPhones and iPads stay
  silent in silent mode.
- Tap through the opening cards, check the song plays and every photo loads.
- Never put real card numbers in `content.js`. The card on the gift is only a
  picture; the button asks you for the details.

## Credits and licence

The code is MIT licensed (see `LICENSE`). The sample photos and videos are by
Gustavo Fring on Pexels, under the Pexels licence; they're only there to
show the page, so swap them for your own. The sample song, Slow Jam by Kevin
MacLeod (incompetech.com), is CC BY 4.0: keep its credit if you keep the song.
The artwork in `art/` keeps its own
terms: the flowers and paintings are public domain from Wikimedia Commons, and
the gold frame is a photograph by Sailko under CC BY 3.0, which asks that you
keep the credit. Full list in `art/CREDITS.txt`.
