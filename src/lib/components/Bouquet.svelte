<script>
  import { NAME } from '#lib/config.js';
  let { ready, player, onnote, onreplay } = $props();
</script>

<section class="scene">
  <header>
    <h2>For you, {NAME}</h2>
    <p>27 tulips for 2027. Tap them!</p>
  </header>
  <nav class={{ ready, player }}>
    <button onclick={onnote}>Read the note</button>
    <button onclick={onreplay}>Play again</button>
  </nav>
</section>

<style>
  .scene { place-content: space-between center; padding: max(24px, 4vh) 16px 20px; pointer-events: none; }
  h2 { color: #ffd9e3; font-size: clamp(28px, 8vw, 46px); }
  p { margin: 8px 0 0; color: #f3b4c6; }
  nav { display: flex; gap: 10px; opacity: 0; transition: opacity 1s; }
  nav.ready { opacity: 1; pointer-events: auto; }
  button { padding: 10px 20px; border-radius: 99px; background: var(--plum); font-size: 16px; }
  @media (max-width: 899px) {
    .player { position: absolute; right: 10px; bottom: 66px; flex-direction: column; width: calc(100% - 248px); max-width: 150px; }
    .player button { padding: 10px 6px; }
  }
</style>
