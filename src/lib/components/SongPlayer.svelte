<script>
  // Plays static/song.mp3 in the background with nothing on screen. While that file is
  // missing, the official YouTube player is used, and YouTube needs it to stay visible.
  import { onMount } from 'svelte';
  import { SONG } from '#lib/config.js';
  let { muted, visible = $bindable(false) } = $props();
  let holder;
  let audio;
  let youtube = $state.raw();
  let useYouTube = $state(false);
  let playing = $state(false);

  onMount(() => {
    audio = new Audio(SONG.file);
    audio.preload = 'auto';
    audio.onloadedmetadata = rewind;
    audio.onended = replay;
    audio.onerror = loadYouTube;
    return () => {
      audio.pause();
      youtube?.destroy();
    };
  });

  function loadYouTube() {
    if (useYouTube) return;
    useYouTube = true;
    window.onYouTubeIframeAPIReady = () => {
      const player = new window.YT.Player(holder, {
        width: '100%',
        height: '100%',
        videoId: SONG.youtubeId,
        playerVars: { start: SONG.start, playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            youtube = player;
            if (playing) player.playVideo();
          },
          onStateChange: ({ data }) => data === window.YT.PlayerState.ENDED && replay()
        }
      });
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.append(script);
  }

  // Wait at the starting second, so the tap plays it with no delay.
  function rewind() {
    if (useYouTube) youtube?.seekTo(SONG.start, true);
    else audio.currentTime = SONG.start;
  }

  function resume() {
    if (useYouTube) youtube?.playVideo();
    else audio.play().catch(() => {});
  }

  function replay() {
    rewind();
    resume();
  }

  export function start() {
    if (playing) return;
    playing = true;
    resume();
  }

  export function stop() {
    if (!playing) return;
    playing = false;
    rewind();
    if (useYouTube) youtube?.pauseVideo();
    else audio.pause();
  }

  $effect(() => {
    visible = useYouTube && playing;
  });
  $effect(() => {
    audio.muted = muted;
    if (youtube) muted ? youtube.mute() : youtube.unMute();
  });
</script>

<div class={['frame', { visible }]}>
  <div class="video"><div bind:this={holder}></div></div>
</div>

<style>
  .frame {
    position: fixed;
    z-index: 4;
    bottom: 10px;
    left: 10px;
    padding: 9px;
    visibility: hidden;
    border-radius: 24px;
    background:
      repeating-linear-gradient(90deg, #ff8fb080 0 9px, #0000 9px 18px),
      repeating-linear-gradient(#ff8fb080 0 9px, #0000 9px 18px),
      #fff;
  }
  .visible { visibility: visible; animation: pop 0.6s 0.8s var(--bounce) backwards; }
  .video { width: 200px; height: 200px; overflow: hidden; border-radius: 16px; background: #000; }
  .video :global(iframe) { display: block; width: 100%; height: 100%; border: 0; }
  @media (min-width: 900px) { .video { width: 356px; } }
</style>
