# For Liny

A New Year 2027 surprise built with SvelteKit.

You need Node.js 22.17 or newer.

    npm install
    npm run dev

Open the address it prints, usually http://localhost:5173.

- Words and song: `src/lib/config.js`
- Background song with no video box: put your song file at `static/song.mp3`
- Order and timing of the scenes: `src/routes/+page.svelte`
- Flowers, rainbow and light show: `src/lib/garden.js`

## Put it online

`npm run build` makes a `build` folder. Drag that folder onto https://app.netlify.com/drop
while signed in to a free Netlify account, and send the link it gives you.
