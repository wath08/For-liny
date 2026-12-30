<script>
  // second counts 57, 58, 59, 60. At 60 it is midnight and the page tears off.
  let { second } = $props();
  const midnight = $derived(second >= 60);
  const time = $derived(midnight ? ['12', '00', '00'] : ['11', '59', String(second)]);
</script>

{#snippet page(month, day, weekday)}
  <b>{month}</b><strong>{day}</strong><span>{weekday}</span>
{/snippet}

<section class="scene">
  <div class="calendar">
    <div class="page">{@render page('January 2027', 1, 'Friday')}</div>
    <div class={['page', { torn: midnight }]}>{@render page('December 2026', 31, 'Thursday')}</div>
    <i style="left: 22%"></i><i style="right: 22%"></i>
  </div>
  <div class={['clock', { midnight }]} role="timer">
    <span>{time[0]}</span>:<span>{time[1]}</span>:{#key second}<span class="pop">{time[2]}</span>{/key}
    <small>{midnight ? 'AM' : 'PM'}</small>
  </div>
</section>

<style>
  .calendar { position: relative; width: min(74vw, 310px, 44vh); aspect-ratio: 0.9; margin-bottom: 26px; }
  .page {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-rows: 27% 1fr auto;
    overflow: hidden;
    border-radius: 26px;
    background: var(--paper);
    box-shadow: 0 8px 0 var(--shade);
    transform-origin: 10% 0;
  }
  .page b { display: grid; place-content: center; padding-top: 10px; background: var(--hot); color: #fff; font: 700 clamp(18px, 5vw, 25px) / 1 var(--display); }
  .page strong { display: grid; place-content: center; font: 700 min(36vw, 150px, 22vh) / 1 var(--display); }
  .page span { padding-bottom: 16px; font-size: 18px; font-weight: 600; }
  .torn {
    transform: translate(40%, 130%) rotate(38deg);
    opacity: 0;
    transition: transform 1s cubic-bezier(0.5, 0, 0.8, 0.6), opacity 0.3s 0.7s;
  }
  i { position: absolute; top: -13px; width: 14px; height: 34px; border: 3px solid var(--ink); border-radius: 9px; background: #fff; }
  .clock { display: flex; gap: 7px; align-items: center; margin-bottom: 10vh; font: 700 clamp(28px, 9vw, 42px) / 1 var(--display); }
  .clock span { width: 1.75em; padding: 0.34em 0; border-radius: 16px; background: var(--paper); box-shadow: 0 5px 0 var(--shade); }
  .clock small { width: 1.7em; font-size: 0.55em; }
  .midnight span { background: var(--hot); color: #fff; box-shadow: 0 5px 0 #a81b43; }
</style>
