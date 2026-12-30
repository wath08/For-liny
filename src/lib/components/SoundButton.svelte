<script>
  let { muted = $bindable() } = $props();
</script>

<button onclick={() => (muted = !muted)} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
  <svg viewBox="0 0 24 24" fill="none" stroke="#ffe9ef" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 9v6h4l5 4V5L8 9Z" fill="#ffe9ef" />
    {#if !muted}<path d="M17 9q2 3 0 6M20 6q4 6 0 12" />{/if}
  </svg>
</button>

<style>
  button { position: fixed; z-index: 5; top: 12px; right: 12px; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border-radius: 50%; background: var(--plum); }
  svg { width: 22px; }
</style>
