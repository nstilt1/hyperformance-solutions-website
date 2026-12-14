---
title: Daydream Filter, a project for beginners
summary: Make a whole web page drift through the rainbow while you hold down a button. You'll write your first JavaScript along the way.
level: beginner
languages: javascript, html, css
minutes: 50
requires:
related:
photos: colorful flowers
warning: photosensitivity
---

You'll build a button that shifts every color on a page for as long as you hold it. It takes about fifteen lines of code, and you'll understand every one of them.

Three languages work together on a web page:

- **HTML** says what is on the page.
- **CSS** says how it looks.
- **JavaScript** changes things while the page is open.

Each step asks for one small change. Press **Run** to try your code. Nothing you type can break anything, so experiment.

```html preview
<style>
  body { margin: 0; height: 100vh; display: grid; place-items: center; background: #2b1055; overflow: hidden; }
  div { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); }
  img { width: 100%; height: 100%; object-fit: cover; }
  button { position: relative; padding: 14px 22px; font: 600 16px Arial, sans-serif; border: 0; border-radius: 99px; background: #fff; color: #2b1055; cursor: pointer; box-shadow: 0 4px 20px #0006; touch-action: none; user-select: none; -webkit-user-select: none; }
</style>
<div>
  <img src="{{flower 1}}" alt=""><img src="{{flower 5}}" alt=""><img src="{{flower 3}}" alt="">
  <img src="{{flower 4}}" alt=""><img src="{{flower 2}}" alt=""><img src="{{flower 6}}" alt="">
</div>
<button id="hold">Hold to daydream</button>
<script>
  let page = document.getElementsByTagName("html")[0];
  let button = document.getElementById("hold");
  let hueShift = 0;
  let timer;
  let stop = () => clearInterval(timer);
  let start = () => {
    stop();
    timer = setInterval(() => {
      page.style = "filter: hue-rotate(" + hueShift + "deg)";
      hueShift = ++hueShift % 360;
    }, 30);
  };
  button.onpointerdown = start;
  button.onpointerup = button.onpointerleave = button.onpointercancel = stop;
  button.onkeydown = (event) => { if (event.key === " " && !event.repeat) start(); };
  button.onkeyup = button.onblur = stop;
</script>
```

```html page
<h1 id="title">My daydream page</h1>
<p id="caption">Six photos, ready for some color.</p>
{{html}}
<div id="gallery">
  {{photos 6}}
</div>
```

```css page
body { margin: 0; padding: 16px; background: #fdf6ff; color: #24123f; font-family: Arial, sans-serif; }
h1 { margin: 0; font-size: 24px; }
p { margin: 6px 0 14px; }
#gallery { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 8px; }
button { margin-bottom: 14px; padding: 12px 20px; font: bold 16px Arial, sans-serif; color: #fff; background: #d6246e; border: 0; border-radius: 99px; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; }
```

## Keep a number in a variable

A **variable** is a name for a value you want to use later. `let` creates one:

```js
let score = 10;
```

Read that as "let `score` be 10". The `=` doesn't ask a question. It puts the value on the right into the name on the left.

A whole number like `10` is called an **integer**. It doesn't need quotes.

**Your turn:** `hueShift` will hold how far to shift the colors, in degrees. Change it from `0` to `90`, then press **Run**. Its value shows up under your code.

```js start
let hueShift = 0;
```

```js solution
let hueShift = 90;
```

```checks
- hueShift is the number 90
  test: hueShift === 90
  hint: Write the number on its own: let hueShift = 90;
```

## Join text together

Text in code is called a **string**, and it goes inside quotes: `"hi"`.

Use `+` to join strings. This is called **concatenation**:

```js
"hi" + " " + "mom"
```

That makes `"hi mom"`. The middle piece, `" "`, is a string holding a single space. JavaScript joins exactly what you give it and never adds spaces for you.

**Your turn:** this code makes `"himom"`. Add the missing space as its own string in the middle.

```js start
let message = "hi" + "mom";
```

```js solution
let message = "hi" + " " + "mom";
```

```checks
- message is "hi mom"
  test: message === "hi mom"
  hint: There should be exactly one space between the words.
- You joined three strings with +
  test: uses(/(["'])hi\1\s*\+\s*(["']) \2\s*\+\s*(["'])mom\3/)
  hint: Put " " between the other two strings, with a + on each side.
```

## Join text and a number

You can join a number to a string too. JavaScript turns the number into text first:

```js
let age = 30;
"I am " + age + " years old"
```

That makes `"I am 30 years old"`. Notice that `age` has no quotes. With quotes it would be the word "age" and not the number inside the variable.

**Your turn:** soon you'll need the text `hue-rotate(90deg)`. Build it from three pieces, with `hueShift` in the middle.

```js start
let hueShift = 90;
let filterText = "hue-rotate(" + "deg)";
```

```js solution
let hueShift = 90;
let filterText = "hue-rotate(" + hueShift + "deg)";
```

```checks
- filterText is "hue-rotate(90deg)"
  test: filterText === "hue-rotate(" + hueShift + "deg)" && hueShift === 90
  hint: Add hueShift, without quotes, between the two strings. It needs a + on each side.
- The number comes from the hueShift variable
  test: uses('+hueShift+')
  hint: Use the variable's name, so the text changes whenever the number does.
```

## Change colors with a CSS filter

Now for some CSS. A CSS **filter** changes how something looks after it's drawn. For example:

- `blur(4px)` makes it blurry
- `grayscale(1)` removes the color
- `hue-rotate(90deg)` moves every color around the color wheel

The color wheel is a circle, so it has 360 degrees. Turning it by 360 brings every color back to where it started.

**Your turn:** this CSS picks the element whose id is `photo-1`. Change its filter to `hue-rotate(90deg)`. Then try other numbers, and try searching for different photos.

```css start
#photo-1 {
  filter: none;
}
```

```css solution
#photo-1 {
  filter: hue-rotate(90deg);
}
```

```checks
- The first photo's hue is rotated
  test: hue("#photo-1") > 0
  hint: Replace none with hue-rotate(90deg). Keep the semicolon at the end.
- The second photo is unchanged
  test: style("#photo-2", "filter") === "none"
  hint: Keep #photo-1 at the start, so only that photo changes.
```

## Name what you want to change

Programmers look things up all the time. Good search words make that much easier, so start by finding the right name for what you want to change.

**Question:** what's another word for **color**? It's the word for where a color sits on the color wheel, such as red, green or blue.

**Your turn:** type your answer between the empty quotes. The second line joins it into a search you'll use in the next step.

```js start
let word = "";
let search = "change " + word + " css";
```

```js solution
let word = "hue";
let search = "change " + word + " css";
```

```checks
- word is another word for color
  test: word.trim().toLowerCase() === "hue"
  hint: It has three letters and starts with h. You've already seen it in your code.
- search is ready to use
  test: search.toLowerCase() === "change hue css"
  hint: Type only your answer, with no extra spaces, and leave the second line as it was.
```

## Look it up

Now use your search for real. Mozilla, the makers of Firefox, run a free guide to HTML, CSS and JavaScript called **MDN**. Programmers of every level use it.

1. Open [Google](https://www.google.com) in a new tab.
2. Type `change hue css` and press Enter.
3. Find the result from **developer.mozilla.org** about `hue-rotate()` and open it.

Don't try to read the whole page. Look at the examples near the top, then come back here.

**Your turn:** you've been measuring in degrees, or `deg`. MDN's examples show other units too, including one that counts whole trips around the color wheel. Use that unit to rotate the second photo **halfway** around.

```css start
#photo-2 {
  filter: hue-rotate(0deg);
}
```

```css solution
#photo-2 {
  filter: hue-rotate(0.5turn);
}
```

```checks
- The second photo is rotated halfway around the color wheel
  test: hue("#photo-2") === 180
  hint: Halfway is the same as 180deg. Look for an example on the MDN page with the comment "Half-turn rotation".
- You used the unit you found on MDN
  test: uses(/hue-rotate\(\s*[-+]?0?\.50*turn\s*\)/i)
  hint: The unit is an ordinary word, and the number before it is a half, written as a decimal.
```

## Give an element an id

HTML is made of **elements**. Each one has a **tag** name, and it can have **attributes** that describe it:

```html
<p id="caption">Hello!</p>
```

Here the tag is `p`, the attribute is `id`, and the attribute's value is `caption`. An id is a name for one element, so no two elements on a page should share one.

Choose **Page and HTML** above the page to see its HTML. Point at a line and that element gets an outline.

**Your turn:** add a button to the page, and give it the id `dream-button`.

```html start
<button>Hold to daydream</button>
```

```html solution
<button id="dream-button">Hold to daydream</button>
```

```checks
- The page has a button
  test: document.querySelector("button") !== null
  hint: Keep the opening <button> tag and the closing </button> tag.
- Its id is dream-button
  test: document.querySelector("button").id === "dream-button"
  hint: Inside the opening tag, after the word button, add a space and id="dream-button"
```

## Find one element by its id

JavaScript can find an element by its id:

```js
let words = document.getElementById("caption");
```

`document` is the whole page. The id goes in quotes because it's a string, and it has to match the HTML exactly, including capital letters.

Choose **Page and HTML** to look up the ids on this page.

**Your turn:** make `photo` hold the **fourth** photo. After you press Run, point at `photo` under your code to outline the element it holds.

```js start
let heading = document.getElementById("title");
let photo = document.getElementById("");
```

```js solution
let heading = document.getElementById("title");
let photo = document.getElementById("photo-4");
```

```checks
- photo holds the fourth photo
  test: photo === document.querySelector("#photo-4")
  hint: Find the fourth img in the HTML and copy its id between the quotes.
- You used getElementById
  test: uses(/getElementById\(\s*["'`]photo-4["'`]\s*\)/)
  hint: Write document.getElementById("photo-4")
```

## Pick an item from an array

An **array** is a list of values in square brackets:

```js
let pets = ["cat", "dog", "fish"];
```

To get one item out, write its position in square brackets. That position is called an **index**, and counting starts at **0**:

| Code | Value |
| --- | --- |
| `pets[0]` | `"cat"` |
| `pets[1]` | `"dog"` |
| `pets[2]` | `"fish"` |

The last index is always one less than the number of items.

**Your turn:** make `first` hold `"red"` and `last` hold `"violet"`, using an index for each.

```js start
let colors = ["red", "yellow", "green", "violet"];
let first = colors[1];
let last = colors[1];
```

```js solution
let colors = ["red", "yellow", "green", "violet"];
let first = colors[0];
let last = colors[3];
```

```checks
- first is "red"
  test: first === "red" && uses(/first\s*=\s*colors\s*\[/)
  hint: Counting starts at 0, so the first item is colors[0].
- last is "violet"
  test: last === "violet" && uses(/last\s*=\s*colors\s*\[/)
  hint: There are four items. Count along them from 0.
```

## Find elements by their tag

An id finds one element. A tag name can find many:

```js
let photos = document.getElementsByTagName("img");
```

Look closely: it says get**Elements**, with an s. You get a list, even when there's only one match. Pick from the list with an index, the same way you did with an array.

The whole page sits inside one `html` element. Changing that element changes everything on the page at once, so it's the one your project needs.

**Your turn:** make `thirdPhoto` hold the third photo, and `page` hold the `html` element itself instead of a list.

```js start
let photos = document.getElementsByTagName("img");
let thirdPhoto = photos[0];
let page = document.getElementsByTagName("html");
```

```js solution
let photos = document.getElementsByTagName("img");
let thirdPhoto = photos[2];
let page = document.getElementsByTagName("html")[0];
```

```checks
- thirdPhoto holds the third photo
  test: thirdPhoto === document.querySelector("#photo-3")
  hint: Counting starts at 0, so the third item isn't at index 3.
- page holds the html element
  test: page === document.documentElement
  hint: The list has one item. Add [0] to the end of the line to take it out.
```

## Change a property

An **attribute** is written in the HTML. When the page opens, JavaScript gets an object for each element, and that object has **properties** you can read and change. Use a dot to reach one:

```js
let title = document.getElementById("title");
title.textContent = "Hello!";
```

Every element has a `style` property, which matches its `style` attribute. You can give it a string of CSS:

```js
title.style = "color: green";
```

**Your turn:** set the style of `photo` so its filter is `hue-rotate(120deg)`. Build the string with `hueShift` in the middle, as you did earlier.

```js start
let hueShift = 120;
let photo = document.getElementById("photo-2");
photo.style = "filter: none";
```

```js solution
let hueShift = 120;
let photo = document.getElementById("photo-2");
photo.style = "filter: hue-rotate(" + hueShift + "deg)";
```

```checks
- The second photo's hue is rotated by 120 degrees
  test: hue("#photo-2") === 120
  hint: The finished string should read filter: hue-rotate(120deg)
- The number comes from hueShift
  test: uses('+hueShift+')
  hint: "filter: hue-rotate(" + hueShift + "deg)"
```

## Make a variable count

You can change a variable after you create it. Leave out `let` this time, because the variable already exists:

```js
let lives = 3;
lives = lives - 1;
```

Adding or subtracting 1 is so common that it has a shortcut:

- `lives++` adds 1. This is called **incrementing**.
- `lives--` subtracts 1. This is called **decrementing**.

You can also write `++lives`. Both add 1, but `++lives` hands you the **new** value and `lives++` hands you the **old** one.

### Going back to zero

The `%` sign gives you the **remainder** after dividing. `361 % 360` is `1`, and `360 % 360` is `0`. That's handy for a circle, because 360 degrees is the same as 0.

**Your turn:** use `++` to add 1 to `up` and `--` to subtract 1 from `down`. Then finish the last line so `hueShift` goes up by 1 and wraps around to 0 when it reaches 360.

```js start
let up = 10;
let down = 10;
let hueShift = 359;

// Change up and down here

hueShift = ++hueShift;
```

```js solution
let up = 10;
let down = 10;
let hueShift = 359;

up++;
down--;

hueShift = ++hueShift % 360;
```

```checks
- up is now 11
  test: up === 11 && uses(/\+\+\s*up|up\s*\+\+/)
  hint: On its own line, write up++;
- down is now 9
  test: down === 9 && uses(/--\s*down|down\s*--/)
  hint: On its own line, write down--;
- hueShift wrapped around to 0
  test: hueShift === 0 && uses("% 360")
  hint: Add % 360 before the last semicolon.
```

## Repeat code with a loop

A **loop** runs the same code again and again. A `for` loop has three parts inside its brackets:

```js
for (let i = 0; i < 3; i++) {
  console.log(i);
}
```

1. `let i = 0` creates a counter.
2. `i < 3` is the **stop condition**. The loop keeps going while this is true.
3. `i++` runs after each turn.

This prints 0, 1 and 2. Those are also the indexes of a three-item list, so loops and lists go well together.

**Your turn:** this loop only colors two photos. Change the stop condition so it reaches all six.

```js start
let photos = document.getElementsByTagName("img");

for (let i = 0; i < 2; i++) {
  let hueShift = i * 60;
  photos[i].style = "filter: hue-rotate(" + hueShift + "deg)";
}
```

```js solution
let photos = document.getElementsByTagName("img");

for (let i = 0; i < photos.length; i++) {
  let hueShift = i * 60;
  photos[i].style = "filter: hue-rotate(" + hueShift + "deg)";
}
```

```checks
- All six photos have their own color shift
  test: [0, 1, 2, 3, 4, 5].every((n) => hue("#photo-" + (n + 1)) === n * 60)
  hint: There are six photos. You can write 6, or photos.length to count them for you.
- You used a for loop
  test: uses(/for\s*\(/)
  hint: Keep the for loop and change only the number in the middle part.
```

## Use an interval for movement

Could a loop make the colors move? Press **Run** and see.

The loop counts from 0 to 180, but you only see the end. A loop finishes **all its turns at once**, before the browser draws the page again.

To see each change, you need time between them. `setInterval` runs your code, waits, and runs it again:

```js
setInterval(() => {
  // this part repeats
}, 30);
```

The `() => { }` is a **function**, which is code saved up to run later. The `30` is the wait in milliseconds. There are 1,000 milliseconds in a second, so this runs about 33 times a second.

| Use | When you want |
| --- | --- |
| A loop | to handle many things right now |
| An interval | to change something over time |

**Your turn:** replace the `for` loop with a `setInterval` that waits `30` milliseconds. Inside it, set the style and then add 1 to `hueShift`, wrapping around at 360.

```js start
let page = document.getElementsByTagName("html")[0];
let hueShift = 0;

for (let i = 0; i < 180; i++) {
  page.style = "filter: hue-rotate(" + hueShift + "deg)";
  hueShift = ++hueShift % 360;
}
```

```js solution
let page = document.getElementsByTagName("html")[0];
let hueShift = 0;

let timer = setInterval(() => {
  page.style = "filter: hue-rotate(" + hueShift + "deg)";
  hueShift = ++hueShift % 360;
}, 30);
```

```checks
- You used setInterval
  test: uses("setInterval(")
  hint: Change the for line to setInterval(() => { and the last line to }, 30);
- The whole page's color keeps changing
  test: await changes(() => hue("html"), 600)
  hint: Both lines from the loop belong inside the curly braces of setInterval.
- It moves in small steps
  test: await (async () => { let a = hue("html"); await wait(120); let d = (hue("html") - a + 360) % 360; return d > 0 && d < 60; })()
  hint: Add 1 to hueShift each time, and wait 30 milliseconds.
```

## Make it stop

That interval never ends on its own. Moving color can be tiring to look at, and for some people it can trigger a seizure, so a good project knows when to stop.

`setInterval` gives you a number that identifies the timer. Hand it to `clearInterval` to stop it:

```js
clearInterval(timer);
```

To decide when, use `if`. It runs its code only when the condition in the brackets is true:

```js
if (score >= 100) {
  console.log("You win!");
}
```

`>=` means "is greater than or equal to".

**Your turn:** `runFor` says how many milliseconds to run, and `elapsed` counts how many have passed. Inside the interval, add an `if` that clears `timer` once `elapsed` reaches `runFor`.

```js start
let page = document.getElementsByTagName("html")[0];
let hueShift = 0;
let runFor = 2000;
let elapsed = 0;

let timer = setInterval(() => {
  page.style = "filter: hue-rotate(" + hueShift + "deg)";
  hueShift = ++hueShift % 360;
  elapsed = elapsed + 30;

  // Stop here when elapsed reaches runFor
}, 30);
```

```js solution
let page = document.getElementsByTagName("html")[0];
let hueShift = 0;
let runFor = 2000;
let elapsed = 0;

let timer = setInterval(() => {
  page.style = "filter: hue-rotate(" + hueShift + "deg)";
  hueShift = ++hueShift % 360;
  elapsed = elapsed + 30;

  if (elapsed >= runFor) {
    clearInterval(timer);
  }
}, 30);
```

```checks
- The color starts moving
  test: await changes(() => hue("html"), 400)
  hint: Keep the style line inside the interval.
- It stops by itself after about runFor milliseconds
  test: runFor > 0 && runFor <= 5000 && (await wait(runFor * 1.3 + 400), !(await changes(() => hue("html"), 500)))
  hint: Inside the interval, write if (elapsed >= runFor) { clearInterval(timer); }
- The stopping point comes from runFor
  test: uses(/(elapsed\s*>=?\s*runFor|runFor\s*<=?\s*elapsed)/)
  hint: Compare elapsed with runFor, so changing one number changes how long it runs.
```

## Hold to daydream

Time to finish the project. The safest control is one the visitor holds down: let go, and it stops.

You can save a function in a variable and run it later by writing its name with brackets, like `stop()`. You can also give a function to an element, to run when something happens:

```js
button.onpointerdown = start;
```

That means "when someone presses the button, run `start`". There are no brackets after `start` here, because you're handing the function over and not running it yet.

**Your turn:** fill in the two functions.

1. In `start`, set `timer` to an interval that shifts the page's color.
2. In `stop`, clear that timer.

Then press and hold your button.

```html start
<button id="dream-button">Hold to daydream</button>
```

```html solution
<button id="dream-button">Hold to daydream</button>
```

```js start
let page = document.getElementsByTagName("html")[0];
let button = document.getElementById("dream-button");
let hueShift = 0;
let timer;

let stop = () => {
  // Clear the timer here
};

let start = () => {
  stop();
  // Start the interval here: timer = setInterval(...)
};

button.onpointerdown = start;
button.onpointerup = stop;
button.onpointerleave = stop;
```

```js solution
let page = document.getElementsByTagName("html")[0];
let button = document.getElementById("dream-button");
let hueShift = 0;
let timer;

let stop = () => {
  clearInterval(timer);
};

let start = () => {
  stop();
  timer = setInterval(() => {
    page.style = "filter: hue-rotate(" + hueShift + "deg)";
    hueShift = ++hueShift % 360;
  }, 30);
};

button.onpointerdown = start;
button.onpointerup = stop;
button.onpointerleave = stop;
```

```checks
- Nothing moves until you press the button
  test: !(await changes(() => hue("html"), 300))
  hint: The setInterval belongs inside start, so it only runs when the button is pressed.
- Holding the button shifts the colors
  test: press("#dream-button"), await changes(() => hue("html"), 500)
  hint: In start, write timer = setInterval(() => { ... }, 30); with the two lines from earlier inside.
- Letting go stops them
  test: press("#dream-button"), await wait(200), release("#dream-button"), await wait(50), !(await changes(() => hue("html"), 400))
  hint: In stop, write clearInterval(timer);
```
