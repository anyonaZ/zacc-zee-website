# The Inner Pyramid: how to write and seal it

The Inner Pyramid is the hidden part of the site. Visitors find a way in through one of the thresholds on the public pages, then walk from chamber to chamber by answering questions, keeping still, humming a note and so on. Every chamber is encrypted. The words you write never reach GitHub in plain text.

This guide covers:

- how to start your own pyramid from the example
- how to write a chamber
- how to seal and publish
- how it works, and what it cannot protect

## 1. Start from the example

The repository has an example pyramid with placeholder words, in `docs/labyrinth/example-vault/`. Its answers are listed in [`example-vault/walkthrough.md`](example-vault/walkthrough.md). The example shows only on the dev server and in the preview build, never on the live site.

To start your own, on the laptop:

```sh
cp -r docs/labyrinth/example-vault vault
```

Then make two changes in `vault/labyrinth.yml`:

- Replace the `secret:` line with `secret: REPLACE`. The first seal makes a new secret and writes it into the file.
- Keep the file safe. Every chamber's key and address is made from this secret. If you change or lose it, every chamber moves and every seeker loses their progress.

`vault/` is ignored by Git, so nothing in it is ever committed.

## 2. Write a chamber

Each chamber is one Markdown file in `vault/chambers/`. Files are read in name order, so start the names with numbers (`01-entrance.md`).

The file has a front matter block, then the chamber's words:

```markdown
---
id: queens                     # a short name, a-z 0-9 and -; never shown
number: V                      # shown as "Chamber V"
name: The Queen's Chamber
purpose: "The Mirror. Know Thyself."   # quote any line that has a colon in it
place: queens                  # where it sits on the seeker's map (see below)
stage: 3                       # optional: the seeker's depth when they get here (1 to 4)
sign: "𓏏"                      # optional: the sign this chamber gives
gives: [scanner]               # optional: torch, scanner, rod
doors:                         # the ways into this chamber
  - from: ascending
    label: The chamber ahead
    answer: myself
hints:                         # shown one at a time when the seeker asks the eye
  - The scanner sees what the eye does not.
---
The chamber's words, in Markdown.
```

### The doors

A door is written on the chamber it leads **into**, with `from:` naming the chamber it leads out of. The seeker sees the door in the `from` chamber, under its `label`.

Each door has exactly one of these:

| Door | What opens it |
|---|---|
| `answer: myself` | A word or a few words. Case, spaces and punctuation are ignored. |
| `parts:` | Several answers at once, such as three plugs. Write a list of `{label: First plug, answer: red}`. Add `type: sign` to a part to make it a sign the seeker picks. The door says only that something still holds, never which part. |
| `signs: true` | Every sign the chambers give, in the order of the files. |
| `stillness: 42` | Keeping still for that many seconds: no scrolling, clicking, tapping or typing. Moving the mouse is allowed. |
| `compass: north` | Facing that direction with a phone (`north`, `east`, `south`, `west` or degrees). |
| `voice: A` | Humming or singing that note, any octave (C, C#, D … B). |
| `night: true` | Coming between 18:00 and 06:00 by the visitor's own clock. |
| `outside: true` | A small mark beside a box that takes any answer and gives nothing back. |
| `scan: true` | A door seen only with the scanner on. |
| `from: threshold` | Only on the Entrance: every threshold on the public site leads here. Exactly one chamber has it. |

A chamber can have several doors. The example gives the compass, stillness and voice doors a second door that opens with a word, so seekers on a laptop, or who cannot hum, can still pass.

### What a chamber can hold

| In the front matter | What it does |
|---|---|
| `mirror:` | A list of questions. The seeker's answers stay in their browser. |
| `coffer: true` | Shows the seeker's own answers to the Mirror. |
| `keepsake: true` | The seeker writes their name, sees it in signs and saves it as a cartouche picture. |
| `shelf: true` | Hidden scrolls with `chamber:` set to this chamber's id appear here (see HANDOFF.md, "To write a sealed scroll"). Seal the scrolls before the chambers; `npm run seal` does both, in that order. |
| `pit: true` | A false door back to the home page. |
| `newest: true` | Lists the newest articles and glimpsed scrolls. |
| `void: true` | A chamber with no way in yet. |

To put doors behind doors inside one chamber, split its words with a marker. The text after a marker opens only with the answer written in it:

```markdown
The first door.

<!-- layer: another door -->

What is behind it, opened with the words "another door".
```

### Places on the map

`place` decides where a chamber lights up on the seeker's map: `entrance`, `north-corridor`, `subterranean`, `well-shaft`, `ascending`, `queens`, `gantenbrink`, `grand-gallery`, `two-truths`, `antechamber`, `kings`, `relieving-1` to `relieving-5`, `star-shafts`, `big-void`. To add a place, add its shape to `src/scripts/map.ts`.

### Stages

`stage` is how deep the seeker has gone. From stage 1, the cursor's capstone glows as a red sun. Stages are proven by keys that the seal makes and hides inside the chambers, so nobody can reach a stage by editing their browser's storage.

## 3. Seal and publish

```sh
npm run seal
```

This seals the scrolls in `vault/scrolls/`, then every chamber in `vault/chambers/`. It writes:

- `src/content/chambers/<address>.json`: one encrypted file per chamber
- `src/labyrinth/real.json`: the Entrance's address, the stage checks and the typed words, stored as salted hashes
- `vault/walkthrough.md`: every chamber's address, door and answer, for you only. **It never leaves `vault/`.**

Commit `src/content/chambers/` and `src/labyrinth/real.json`, then push. Once `real.json` exists, the site serves your chambers and the example disappears from every build.

Sealing again gives the same addresses and, for an unchanged chamber, the same bytes, so Git shows only what really changed. A chamber you delete from the vault is removed from `src/content/chambers/` on the next seal.

The example is sealed with `npm run seal -- --example`.

## 4. The thresholds

Every threshold leads to the Entrance. The code is in `src/scripts/thresholds.ts`.

| Threshold | Where | How |
|---|---|---|
| The eye | the logo in the header | hold it for three seconds |
| The rain | the home page | click a column of rain while it falls in gold |
| The band | anywhere | type the words of the glyph band (`words.band` in `labyrinth.yml`) |
| The scroll | anywhere | type the word the How we work phases spell: Hear, Outline, Raise, Unveil, Support (`words.scroll`) |
| The T | About | click the faint hairline at the foot of the founder's story |
| The moon | the footer | click the moon when it is full |
| The box | How we work | select all: a line appears outside the box |
| The source | every page's HTML | a comment says to type `enter()` in the console |
| The corridor | the 404 page | a crack in the fallen stone |

`/sanctum` is a false door: `robots.txt` forbids it, so the curious go and look, and find a painted door.

Search engines are kept out of the whole pyramid. `robots.txt` forbids crawling `/p/` (the chambers and the papyrus) and `/sanctum`. Each page also says `noindex, nofollow` in its HTML and in an `X-Robots-Tag` header (`public/_headers`). The pages are left out of the sitemap. Listing `/p/` in `robots.txt` shows that the folder exists, but nothing in it opens without a key.

If you rename the How we work phases, change `words.scroll` to match and seal again.

## 5. How it works, and what it cannot protect

- **Keys and addresses.** Each chamber gets a key and an address made from the vault's secret (HMAC-SHA256). The chamber is encrypted with its key (AES-256-GCM).
- **Doors.** A chamber's doors sit inside it. Each door holds the next chamber's key, locked under its answer (PBKDF2-SHA256, 600,000 rounds, about a second per try on a phone).
- **The papyrus.** When a seeker opens a door, the key is kept in their browser, in their papyrus (`/p/papyrus`). The papyrus also gives a restore code to carry their progress to another browser. Nothing is sent anywhere.
- **The Entrance is public.** Its key is in its page, because anyone who finds a threshold must be able to open it. The same goes for anyone who reads the site's code.
- **Doors that open to an action are honest gates, not locks.** Stillness, the compass, the note, night, the mark outside the box and the scanner door hand over a token kept inside the chamber they leave. A seeker who already stands in that chamber and reads its decrypted code can skip the action. They still need to have reached that chamber.
- **Short answers can be guessed.** "down" falls to a few guesses. For anything personal, use a longer answer. Deeper chambers are also safer, because a guesser must first reach the chamber before them.
- **The restore code holds every key a seeker found.** Anyone they give it to can walk where they walked.
- **Losing the secret moves every chamber.** Keep a copy of `vault/` somewhere safe and private (not on GitHub).
