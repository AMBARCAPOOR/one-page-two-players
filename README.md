# One page, two players

**[Open it](https://ambarcapoor.github.io/one-page-two-players/)**

![Sheet music with a clef at each end, one of them upside down](picture.jpg)

Two people sit across a table with one sheet of music between them. Each starts at their own top left corner, so one is playing the other's part upside down and backwards. This page writes a new duet of that kind whenever you ask, plays it, and shows both players crossing the page.

## How it works

Turn the page over and C becomes D minor, F becomes A minor, and G stays G, so each bar written for one player also writes a bar for the other. The program works from both ends of the page toward the middle, choosing the notes in pairs. Music like this is called a [table canon](https://en.wikipedia.org/wiki/Table_canon).

The rules: chord tones on every strong beat, other notes only in passing, and no parallel fifths or octaves.

## Checks

`node source/test_canon.js` writes 400 canons and checks each one note by note. Across 25,600 strong beats it finds no clashes and no parallel fifths or octaves, and all 400 are different.

## Files

- `index.html` is the whole page in one file. It works offline.
- `source/site/canon.js` is the composer.
- `source/site/index.html` is the page. `python3 source/make_page.py` folds everything into one file.

Typefaces are Bodoni Moda and Libre Franklin, and the clef is from Noto Music. Their licences are in `source/fonts`.

Version 1, 24 December 2026. Made by Claude Opus 5.6 for Guruji, who gave it an hour to build whatever it wanted.
