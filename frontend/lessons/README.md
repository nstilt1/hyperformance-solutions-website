# Writing lessons

Each lesson is one Markdown file in this folder. The file name is its address:
`daydream-filter.md` is `/lessons/daydream-filter`. Adding a file is all it takes
to add a lesson: the catalog, links, pages and sitemap are built from these files.

There are two ways to write one, and they produce the same format:

- **Studio:** run the dev server and open `/studio`. Saving writes the file here. It only exists in local development.
- **By hand (or with an AI assistant):** copy `daydream-filter.md` and edit it.

Before committing, run `bun run lessons:check`, then press **Test all steps** in the
studio. That runs every solution (all checks must pass) and every starter (at least
one check must fail).

## Settings

| Key | Meaning |
| --- | --- |
| `title`, `summary` | Shown on the card |
| `level` | `beginner`, `intermediate`, `advanced` or `expert` |
| `languages` | Comma list: `javascript`, `html`, `css` (`python` and `rust` can be listed, but their code can't run yet) |
| `minutes` | Rough length |
| `requires` | Lessons to do first, by file name without `.md`. The other lesson shows this one under "Unlocks" automatically |
| `related` | Related lessons. One side is enough; the link shows on both |
| `photos` | Openverse search for `{{photos N}}` |
| `warning` | `photosensitivity` shows a warning before the first step |

## Layout

Text before the first `## ` heading is the introduction. Each `## ` heading starts a
step. A code fence with a role after its language is part of the lesson; a fence
without a role is an example for the reader.

| Fence | Meaning |
| --- | --- |
| `html preview` | Introduction only. A small page, shown live on the card |
| `html page`, `css page` | The page the learner works on. It carries over to later steps until replaced |
| `js setup` | Hidden code that runs before the learner's |
| `js start`, `css start`, `html start` | What the learner edits. Several make tabs |
| `js solution`, `css solution`, `html solution` | A working answer for each `start` |
| `checks` | How the step is marked |

In `html page`, `{{photos 6}}` becomes `<img id="photo-1">` to `<img id="photo-6">`,
and `{{html}}` is where the learner's HTML goes. `{{flower 1}}` to `{{flower 6}}` are built-in
drawings to use as an image's `src`, in previews too. Other images need an `https:` address.

Steps with an interval should have a speed slider. Put this in `html page` and have
the learner wait `60 - speed.value` milliseconds, so a higher number is faster:

```html
<input id="speed" type="range" min="1" max="59" value="30" data-interval-from="60">
```

`data-interval-from` makes the page restart running intervals when the slider moves.
Sliders and text boxes keep their value between runs if they have an id.

## Checks

```
- What the learner should see
  test: a JavaScript expression that is true when it's right
  hint: shown when it isn't
```

Tests run in order in the learner's page and can read their top-level variables. Extra
lines of a test or hint are indented four spaces. They can use `await` and these helpers:

| Helper | Result |
| --- | --- |
| `style("#box", "color")` | The computed style |
| `hue("#box")` | Degrees of `hue-rotate`, 0 to 359, or `null` |
| `uses("setInterval(")` | True if the code contains this. Ignores spaces and JavaScript comments. Also takes a regular expression |
| `await wait(500)` | Waits that many milliseconds |
| `await changes(() => hue("html"), 500)` | True if the value is different after the wait |
| `logged("hi mom")` | True if `console.log` printed exactly this line |
| `press("#button")`, `release("#button")` | Presses or lets go |

Check the result first, and use `uses` only when the method itself is the point.
