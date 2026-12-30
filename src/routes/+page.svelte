<script>
  import { fade } from 'svelte/transition';
  import { NAME } from '#lib/config.js';
  import { chime, setMuted, tick, unlock } from '#lib/chimes.js';
  import Bouquet from '#lib/components/Bouquet.svelte';
  import Calendar from '#lib/components/Calendar.svelte';
  import Countdown from '#lib/components/Countdown.svelte';
  import Envelope from '#lib/components/Envelope.svelte';
  import Garden from '#lib/components/Garden.svelte';
  import Meadow from '#lib/components/Meadow.svelte';
  import Note from '#lib/components/Note.svelte';
  import SongPlayer from '#lib/components/SongPlayer.svelte';
  import SoundButton from '#lib/components/SoundButton.svelte';
  import Wishes from '#lib/components/Wishes.svelte';

  // open -> count -> calendar -> night -> note -> bloom
  let scene = $state('open');
  let number = $state(3);
  let second = $state(57);
  let bouquetReady = $state(false);
  let song;
  let songBox = $state(false);
  let muted = $state(false);
  const dark = $derived(['night', 'note', 'bloom'].includes(scene));

  $effect(() => setMuted(muted));

  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  async function play() {
    unlock();
    song.stop();
    bouquetReady = false;
    second = 57;

    scene = 'count';
    for (number = 3; number > 0; number--) {
      tick();
      await wait(1000);
    }

    scene = 'calendar';
    await wait(1500);
    while (second < 59) {
      second++;
      tick();
      await wait(1000);
    }
    second = 60;
    chime();
    await wait(2300);

    scene = 'night';
    await wait(6500);
    scene = 'note';
  }

  function showFlowers() {
    song.start(); // plays the moment she taps the button
    bouquetReady = false;
    scene = 'bloom';
  }
</script>

<svelte:head>
  <title>For {NAME}</title>
  <meta name="description" content="A little New Year surprise." />
</svelte:head>

<main class={{ dark }}>
  <Garden {scene} player={songBox} onready={() => (bouquetReady = true)} />
  <Meadow hidden={dark} />

  {#if scene === 'open'}
    <div out:fade={{ duration: 300 }}><Envelope onopen={play} /></div>
  {:else if scene === 'count'}
    <Countdown {number} />
  {:else if scene === 'calendar'}
    <div transition:fade={{ duration: 400 }}><Calendar {second} /></div>
  {:else if scene === 'night'}
    <div transition:fade={{ duration: 500 }}><Wishes /></div>
  {:else if scene === 'note'}
    <Note player={songBox} onclose={showFlowers} />
  {:else}
    <div in:fade={{ duration: 600, delay: 700 }}>
      <Bouquet ready={bouquetReady} player={songBox} onnote={() => (scene = 'note')} onreplay={play} />
    </div>
  {/if}

  <SongPlayer bind:this={song} bind:visible={songBox} {muted} />
  {#if dark}<SoundButton bind:muted />{/if}
</main>

<style>
  main { position: fixed; inset: 0; background: var(--pink); transition: background 1s; }
  .dark { background: var(--night); color: #ffe9ef; }
</style>
