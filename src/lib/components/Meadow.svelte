<script>
  // Flat tulips along the bottom of the pink scenes.
  let { hidden } = $props();
  const front = ['#e0315f', '#fff7f9', '#ff7f6b', '#ffd66b'];
  const side = ['#b81f49', '#ffdbe5', '#e2604d', '#f0b93f'];
  const tulips = Array.from({ length: 25 }, (_, i) => ({
    x: 24 + i * 48,
    y: 108 - ((i * 37) % 50),
    front: front[i % 4],
    side: side[i % 4]
  }));
</script>

<svg class={{ hidden }} viewBox="0 0 1200 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M0 150Q300 118 620 146T1200 138V190H0Z" fill="#f590ad" />
  {#each tulips as { x, y, front, side }}
    <path d="M{x} 190V{y}" stroke="#3f8f5b" stroke-width="6" />
    <path d="M{x} 186q-24-12-20-46 20 14 20 46" fill="#57ab72" />
    <path d="M{x - 19} {y - 32}q9 5 12 13 3-13 7-17 4 4 7 17 3-8 12-13 5 42-19 42t-19-42" fill={front} />
    <path d="M{x} {y - 36}q14 26 0 46 24 0 19-42-9 5-12 13-3-13-7-17" fill={side} />
  {/each}
</svg>

<style>
  svg { position: fixed; inset: auto 0 0; width: 100%; height: min(24vh, 190px); transition: transform 1s; }
  .hidden { transform: translateY(110%); }
</style>
