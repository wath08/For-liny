<script>
  import { NAME } from '#lib/config.js';
</script>

<section class="scene">
  <h2>Happy New Year</h2>
  <strong>{NAME}</strong>
  <p>2027</p>
</section>

<style>
  h2 { font-size: clamp(25px, 7vw, 40px); font-weight: 500; }
  strong { color: #ff8fb0; font: 700 min(31vw, 210px) / 1.15 var(--display); animation: pop 0.9s 0.5s var(--bounce) backwards; }
  p { margin: 6px 0 0; color: #ffd66b; font: 700 clamp(38px, 12vw, 68px) / 1 var(--display); }
</style>
