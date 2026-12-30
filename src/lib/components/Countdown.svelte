<script>
  let { number } = $props();
</script>

<section class="scene">
  {#key number}<div class="pop" aria-live="polite">{number}</div>{/key}
</section>

<style>
  div {
    color: var(--hot);
    font: 700 min(62vw, 52vh) / 1 var(--display);
    text-shadow: 0 0.035em 0 var(--paper);
  }
</style>
