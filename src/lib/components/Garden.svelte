<script>
  import { onMount } from 'svelte';
  import { NAME } from '#lib/config.js';
  import { boom } from '#lib/chimes.js';
  import { createGarden } from '#lib/garden.js';
  let { scene, player, onready } = $props();
  let canvas;
  let garden = $state.raw();

  onMount(() => {
    // Keep space at the bottom for the buttons, and for the song box on phones.
    const reserve = (width) => (player && width < 900 ? 236 : 80);
    garden = createGarden(canvas, {
      name: NAME,
      reserve,
      onReady: () => onready(),
      onBurst: boom
    });
    return () => garden.destroy();
  });

  $effect(() => {
    player; // make room when the song box shows
    garden?.resize();
  });
  $effect(() => garden?.show(scene, scene === 'bloom'));
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas { position: fixed; inset: 0; width: 100%; height: 100%; }
</style>
