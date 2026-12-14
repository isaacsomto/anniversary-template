// Everything your partner reads lives in this file. Change the words, point the
// photo paths at your own pictures, and the page lays itself out.
//
// Photos and videos: put the files in the photos/ folder and write the file
// name in `src`, for example src: 'photos/first-date.jpg' or
// src: 'photos/beach.mp4'. Videos loop silently in their frame and play with
// sound when tapped (the song pauses, then comes back). Leave src empty and a
// soft stand-in shows instead. Any shape of photo works.
//
// Every .jpg also needs a lighter copy with the same name in photos/sm/ (about
// 900 px on its longest side). It shows first so a frame is never empty on a slow
// connection, then the full photo replaces it. A video needs a still with the
// same name ending in .poster.jpg (beach.mp4 -> beach.poster.jpg), also in photos/sm/.
//
// A frame can hold several pictures in turn: use `media: [...]` in place of
// `src`. Write { src, caption } for a picture that has its own line.
//
// Add `chapter` to a moment to start a new chapter just before it, and
// `chapterNote` for the line in script under the chapter's name. The first
// chapter is shown in rows of frames: `rows` says how many frames go in each
// row (1, 2 or 3) and should add up to the number of moments in that chapter.
// The second chapter is a gallery that slides sideways.
//
// The questions (see `quiz`) appear after the first chapter. Your partner
// writes each answer in their own words.
//
// Songs: put the audio files in music/ and list them below. `start` is
// where each one begins, in seconds. They play in order, one after another,
// from the moment the page opens. Use songs you have the right to share.
//
// Film: put the video in photos/ (an .mp4 works everywhere) and write its
// path in film.src. Leave it empty and the film section is left out.

export const STORY = {
  title: 'Two years',
  // the names at the top of the page, in the menu
  names: 'Alex ❤️ Sam',
  dates: 'Jan 1, 2024 – Jan 1, 2026',
  opening: 'A beautiful',

  // The first frame flicks through these, fast. Smaller copies load quicker,
  // so they live in photos/small/ (about 600 px). Add or remove any. `speed` is
  // seconds per photo.
  slideshow: {
    speed: 0.35,
    photos: [
      'photos/small/photo-13.jpg', 'photos/small/photo-14.jpg', 'photos/small/photo-16.jpg', 'photos/small/photo-11.jpg',
      'photos/small/photo-01.jpg', 'photos/small/photo-05.jpg',
    ],
  },

  // The photo in the gold frame on the opening screen. When the page burns open it
  // glides into the hero and becomes its first frame.
  introPhoto: 'photos/intro.jpg', // also named near the top of index.html, so it loads first

  // The line on the opening screen; the page burns open from it.
  openLabel: 'Some flames never fade.',

  // The cards to tap through before the page burns open. `big` is in script,
  // `small` sits under it. Add, remove or reword as many as you like.
  intro: [
    { big: 'Hi my love,', small: 'happy anniversary.' },
    { big: 'Turn your sound up.', small: 'There is a song waiting.' },
    { big: 'Take your time with it.', small: 'Tap when you are ready.' },
  ],
  forWhom: 'For you',

  // In date order. Write your own caption for each one.
  moments: [
    { chapter: 'The first year', chapterNote: 'where it all started', rows: [2, 3, 1, 2], src: 'photos/photo-01.jpg', date: '1 Jan 2024', caption: 'Where it all started.' },
    { src: 'photos/photo-02.jpg', date: '14 Jan 2024', caption: 'You and your shopping bags.' },
    { src: 'photos/clip-2.mp4', date: '2 Feb 2024', caption: 'A video loops quietly in its frame. Tap it for sound.' },
    { src: 'photos/photo-04.jpg', date: '20 Feb 2024', caption: 'You, busy as always.' },
    { src: 'photos/photo-05.jpg', date: '3 Mar 2024', caption: 'My favourite person.' },
    { src: 'photos/photo-06.jpg', date: '1 Apr 2024', caption: 'The day it became official.' },
    { media: ['photos/photo-07.jpg', 'photos/photo-08.jpg', 'photos/photo-03.jpg'], date: 'Jun 2024', caption: 'A frame can hold a few photos in turn.' },
    { src: 'photos/photo-09.jpg', date: '30 Dec 2024', caption: 'The end of our first year.' },

    { chapter: 'The second year', chapterNote: 'still choosing each other', src: 'photos/photo-10.jpg', date: '1 Feb 2025', caption: 'Still making you laugh.' },
    { src: 'photos/clip-1.mp4', date: '5 May 2025', caption: 'Dancing in the living room.' },
    { media: ['photos/photo-12.jpg', { src: 'photos/photo-11.jpg', caption: 'a picture can have its own line' }], date: 'Aug 2025', caption: 'Exactly where I want to be.' },
    { src: 'photos/photo-15.jpg', date: '1 Jan 2026', caption: 'Two years, and counting.' },
  ],

  // Questions to answer in their own words, shown after the first chapter.
  // Add `failed` to a question and a red slip says "You failed" with that line
  // once it's answered.
  quiz: {
    after: 3,
    done: 'All answered. I’ll read every word.',
    list: [
      { ask: 'What do you think is my favourite memory of us?' },
      { ask: 'What is your favourite memory of us?' },
      { ask: 'What’s one thing about you that I never get tired of?', failed: 'Trick question. All of you.' },
      { ask: 'What’s one experience you’d love us to have together?' },
    ],
  },

  // Where the answers go. They are kept on the device as they're written; after
  // the last one there's a "Send my answers" button and you get them all in one
  // email, using a free access key from web3forms.com (see README). The gift's
  // "Get the card details from me" button emails you too. Leave the key empty
  // and nothing is sent.
  answers: {
    web3formsKey: '',
  },

  // The sample song is Slow Jam by Kevin MacLeod (credit in music/CREDITS.txt).
  // Swap in your own song: put the file in music/ and change the line below.
  songs: [
    { src: 'music/slow-jam.mp3', title: 'Slow Jam', artist: 'Kevin MacLeod', start: 0 },
  ],

  // Two Valentine's days, side by side. Each frame plays its photos and
  // videos in turn. The big year behind each frame comes from the date.
  valentines: {
    title: 'Valentine’s',
    note: 'two of them, so far',
    days: [
      { date: '14 Feb 2024', media: ['photos/valentine-1.jpg', 'photos/clip-3.mp4', 'photos/valentine-2.jpg'], caption: 'Our first Valentine’s together.', hold: 2200 },
      { date: '14 Feb 2025', media: ['photos/valentine-3.jpg', 'photos/clip-4.mp4', 'photos/valentine-4.jpg'], caption: 'And just like that, our second.', hold: 2200 },
    ],
  },

  film: { src: '', caption: 'A minute of us.' },

  // The letter. A blank line starts a new paragraph. {black:ME} and
  // {purple:YOU} come out in that colour with a little flower after them.
  letter: `My love,

Happy anniversary! ❤️

Two whole years of {black:ME} and {purple:YOU}. Write here about how it started, and what you still think about when you look back.

This is the place for the things you mean but don't say often enough. Keep it as long or as short as you like; the pen writes every word.

I love you.`,
  signature: 'Your name',
  // The portrait for the oval frame on the left page of the letter book.
  letterPhoto: 'photos/portrait.jpg',

  // The last envelope. Leave any line blank to show dots. Anyone with the page
  // link can read this file, so never put real card details here: the card on
  // the page is only a picture.
  gift: {
    label: 'One more thing',
    note: 'Write what the gift is for.',
    limit: '$50',
    shown: '1234 5678 9012 3456',
    ask: 'Get the card details from me',
    askFallback: 'Message me. I have them ready for you.',
  },

  // A line above the closing words.
  verse: 'Here’s to many more.',

  // A line break here starts a new line on the page.
  ending: 'Happy anniversary\nto us',
};
