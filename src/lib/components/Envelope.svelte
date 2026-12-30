<script>
  import { NAME } from '#lib/config.js';
  let { onopen } = $props();
</script>

<section class="scene">
  <h1>For {NAME}</h1>
  <button onclick={onopen} aria-label="Open your New Year surprise">
    <svg viewBox="0 0 330 220" aria-hidden="true">
      <rect x="6" y="14" width="318" height="202" rx="22" fill="#eb9db4" />
      <rect x="6" y="6" width="318" height="202" rx="22" fill="#fff7f9" />
      <path d="M10 196 135 96h60l125 100q-6 12-18 12H28q-12 0-18-12Z" fill="#ffe3eb" />
      <path d="M9 18Q14 6 28 6h274q14 0 19 12L184 124q-19 14-38 0Z" fill="#ff9fb9" />
      <path d="M9 18Q14 6 28 6h274q14 0 19 12L184 116q-19 14-38 0Z" fill="#ffb5c9" />
      <circle cx="165" cy="118" r="35" fill="#b81f49" />
      <circle cx="165" cy="115" r="35" fill="#e0315f" />
      <path d="M165 134c-29-19-20-35-9-35 6 0 9 5 9 7 0-2 3-7 9-7 11 0 20 16-9 35Z" fill="#fff7f9" />
    </svg>
  </button>
  <p>Tap the envelope</p>
</section>

<style>
  h1 { margin-bottom: 26px; font-size: clamp(36px, 10vw, 52px); }
  button { padding: 0; animation: bob 3s ease-in-out infinite; }
  svg { display: block; width: min(72vw, 330px); height: auto; }
  p { margin: 24px 0 12vh; font-size: 19px; }
  @keyframes bob { 50% { transform: translateY(-10px) rotate(-2deg); } }
</style>
