<script>
  import { fly } from 'svelte/transition';
  import { backIn } from 'svelte/easing';
  import { NAME, NOTE, SIGN } from '#lib/config.js';
  let { player, onclose } = $props();
</script>

<div class={['scene', { player }]} role="dialog" tabindex="-1" aria-label="A note for you">
  <div class="card pop" out:fly={{ y: -900, duration: 850, easing: backIn }}>
    <svg viewBox="0 0 64 58" aria-hidden="true">
      <path d="M32 56C-6 32 2 4 18 4c8 0 13 6 14 10C33 10 38 4 46 4c16 0 24 28-14 52Z" fill="#e0315f" stroke="#fff7f9" stroke-width="4" />
      <path d="M13 22q0-8 7-9" stroke="#ff9fb9" stroke-width="4" stroke-linecap="round" fill="none" />
    </svg>
    <div class="paper">
      <h2>Dear {NAME},</h2>
      {#each NOTE as line}<p>{line}</p>{/each}
      <p class="sign">{SIGN}</p>
      <footer><button onclick={onclose}>One more thing for you</button></footer>
    </div>
  </div>
</div>

<style>
  .scene { padding: 16px; color: var(--ink); }
  .card {
    position: relative;
    width: min(100%, 460px);
    padding: 16px;
    border-radius: 32px;
    background:
      repeating-linear-gradient(90deg, #ff8fb080 0 14px, #0000 14px 28px),
      repeating-linear-gradient(#ff8fb080 0 14px, #0000 14px 28px),
      #fff;
  }
  svg { position: absolute; z-index: 2; top: -20px; left: 50%; width: 64px; margin-left: -32px; }
  .paper { max-height: calc(100dvh - 90px); overflow-y: auto; padding: 38px clamp(18px, 5vw, 32px) 0; border-radius: 20px; background: var(--paper); text-align: left; }
  h2 { margin-bottom: 12px; color: var(--hot); font-size: 30px; }
  p { margin: 0 0 12px; }
  .sign { font-weight: 600; }
  footer { position: sticky; bottom: 0; padding: 6px 0 20px; background: var(--paper); text-align: center; }
  button { padding: 12px 24px; border-radius: 99px; background: var(--hot); color: #fff; }
  /* On phones, leave room for the song box below the note. */
  @media (max-width: 899px) {
    .player { padding: 62px 16px 242px; }
    .player .paper { max-height: calc(100dvh - 336px); }
  }
</style>
