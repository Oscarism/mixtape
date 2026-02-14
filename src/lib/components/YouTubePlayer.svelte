<script lang="ts">
    import { playerStore } from '$lib/stores/playerStore.svelte';
    import { browser } from '$app/environment';
    import { onMount, onDestroy } from 'svelte';

    let player: YT.Player | undefined;
    let playerReady = $state(false);
    let containerEl: HTMLDivElement | undefined;

    // Slow drift values driven by rAF
    let driftX = $state(0);
    let driftY = $state(0);
    let driftScale = $state(1);
    let driftHue = $state(0);
    let frameId: number;

    onMount(() => {
        if (!browser) return;

        console.log('🎥 YouTubePlayer MOUNTED');

        // Animate drift
        let t = 0;
        function tick() {
            t += 0.006;
            driftX = Math.sin(t * 0.7) * 3 + Math.sin(t * 1.3) * 1.5;
            driftY = Math.cos(t * 0.5) * 2 + Math.sin(t * 0.9) * 1;
            driftScale = 1.05 + Math.sin(t * 0.4) * 0.03 + Math.sin(t * 1.1) * 0.015;
            driftHue = Math.sin(t * 0.3) * 15;
            frameId = requestAnimationFrame(tick);
        }
        frameId = requestAnimationFrame(tick);

        // Load YouTube IFrame API
        if (typeof window.YT === 'undefined' || typeof window.YT.Player === 'undefined') {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            document.head.appendChild(tag);
            (window as any).onYouTubeIframeAPIReady = () => {
                initPlayer();
            };
        } else {
            initPlayer();
        }
    });

    onDestroy(() => {
        if (frameId) cancelAnimationFrame(frameId);
        if (player) player.destroy();
    });

    function initPlayer() {
        const track = playerStore.currentTrack;
        if (!track) return;

        player = new YT.Player('yt-player', {
            width: '100%',
            height: '100%',
            videoId: track.youtubeId,
            playerVars: {
                autoplay: 0,
                controls: 0,
                disablekb: 1,
                fs: 0,
                iv_load_policy: 3,
                modestbranding: 1,
                rel: 0,
                showinfo: 0,
                playsinline: 1
            },
            events: {
                onReady: () => {
                    playerReady = true;
                },
                onStateChange: (event) => {
                    if (event.data === YT.PlayerState.ENDED) {
                        playerStore.nextTrack();
                    }
                }
            }
        });
    }

    // React to play/pause changes
    $effect(() => {
        if (!playerReady || !player) return;
        if (playerStore.playing) {
            player.playVideo();
        } else {
            player.pauseVideo();
        }
    });

    // React to track changes
    let lastTrackIndex = -1;
    $effect(() => {
        const idx = playerStore.currentTrackIndex;
        const track = playerStore.currentTrack;
        if (!playerReady || !player || !track) return;
        if (idx === lastTrackIndex) return;
        lastTrackIndex = idx;
        player.loadVideoById(track.youtubeId);
        if (!playerStore.playing) {
            setTimeout(() => {
                if (player && !playerStore.playing) {
                    player.pauseVideo();
                }
            }, 500);
        }
    });

    let isVideoBlur = $derived(playerStore.currentTrack?.vibe.bgMode === 'video-blur');
    let isActive = $derived(isVideoBlur && playerStore.playing);

    $effect(() => {
        console.log('🎥 YouTubePlayer state:', { isVideoBlur, isActive, playing: playerStore.playing, bgMode: playerStore.currentTrack?.vibe.bgMode });
    });
</script>

<div class="yt-perspective-wrapper" class:active={isActive}>
    <!-- Mirrored/reflected clone for depth -->
    <div
        class="yt-reflection"
        class:active={isActive}
        style="
            transform:
                perspective(1200px)
                rotateX({2 + driftY * 0.5}deg)
                rotateY({driftX * 0.3}deg)
                scale({driftScale * 0.95})
                translateY(8%)
                scaleY(-0.4);
            filter: blur({isActive ? 12 : 30}px) brightness(0.3) saturate(0.6)
                hue-rotate({driftHue * 0.5}deg);
        "
    >
        <div class="yt-reflection-inner"></div>
    </div>

    <!-- Main video container with 3D drift -->
    <div
        class="youtube-container"
        class:video-blur-active={isActive}
        bind:this={containerEl}
        style="
            transform:
                perspective(1200px)
                rotateX({driftY}deg)
                rotateY({driftX}deg)
                scale({driftScale});
            filter: blur({isActive ? 2 : 0}px) brightness({isActive ? 0.55 : 1}) saturate({isActive ? 1.2 : 1})
                hue-rotate({driftHue}deg);
        "
    >
        <div id="yt-player"></div>

        <!-- Edge glow overlays on the video -->
        <div class="yt-edge-glow top" class:active={isActive}></div>
        <div class="yt-edge-glow bottom" class:active={isActive}></div>
        <div class="yt-edge-glow left" class:active={isActive}></div>
        <div class="yt-edge-glow right" class:active={isActive}></div>

        <!-- Scanline overlay on the video itself -->
        <div class="yt-video-scanlines" class:active={isActive}></div>

        <!-- Chromatic fringe on video edges -->
        <div class="yt-chroma-fringe" class:active={isActive}></div>
    </div>

    <!-- Ambient light bleed behind -->
    <div
        class="yt-ambient-bleed"
        class:active={isActive}
        style="
            transform: scale({driftScale * 1.3})
                rotate({driftX * 0.5}deg);
            filter: hue-rotate({driftHue}deg);
        "
    ></div>
</div>

<style>
    .yt-perspective-wrapper {
        position: absolute;
        inset: 0;
        z-index: -1;
        opacity: 0;
        transition: opacity 1s ease;
        overflow: hidden;
    }
    .yt-perspective-wrapper.active {
        z-index: 0;
        opacity: 1;
    }

    /* ── Main video container ── */
    .youtube-container {
        position: absolute;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        overflow: hidden;
        will-change: transform, filter;
        transition: filter 1.5s ease;
        transform-style: preserve-3d;
    }

    .youtube-container.video-blur-active :global(iframe) {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        min-width: 177.78vh;
        min-height: 56.25vw;
        width: 100vw;
        height: 100vh;
    }

    /* ── Edge glow — colored light leaking off video edges ── */
    .yt-edge-glow {
        position: absolute;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.8s ease;
        mix-blend-mode: screen;
    }
    .yt-edge-glow.active { opacity: 1; }

    .yt-edge-glow.top {
        top: 0; left: 0; right: 0; height: 15%;
        background: linear-gradient(to bottom,
            rgba(255, 51, 102, 0.12),
            rgba(224, 64, 251, 0.06),
            transparent
        );
        animation: edgePulse 4s ease-in-out infinite;
    }
    .yt-edge-glow.bottom {
        bottom: 0; left: 0; right: 0; height: 20%;
        background: linear-gradient(to top,
            rgba(224, 64, 251, 0.15),
            rgba(179, 136, 255, 0.06),
            transparent
        );
        animation: edgePulse 4s ease-in-out infinite 1s;
    }
    .yt-edge-glow.left {
        top: 0; bottom: 0; left: 0; width: 12%;
        background: linear-gradient(to right,
            rgba(255, 51, 102, 0.1),
            transparent
        );
        animation: edgePulse 5s ease-in-out infinite 0.5s;
    }
    .yt-edge-glow.right {
        top: 0; bottom: 0; right: 0; width: 12%;
        background: linear-gradient(to left,
            rgba(224, 64, 251, 0.1),
            transparent
        );
        animation: edgePulse 5s ease-in-out infinite 1.5s;
    }

    @keyframes edgePulse {
        0%, 100% { opacity: 0.4; }
        50% { opacity: 1; }
    }

    /* ── Scanlines directly on video ── */
    .yt-video-scanlines {
        position: absolute;
        inset: 0;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.8s ease;
        background: repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 2px,
            rgba(0, 0, 0, 0.08) 2px,
            rgba(0, 0, 0, 0.08) 4px
        );
        z-index: 1;
    }
    .yt-video-scanlines.active { opacity: 1; }

    /* ── Chromatic fringe on video edges ── */
    .yt-chroma-fringe {
        position: absolute;
        inset: 0;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.8s ease;
        z-index: 1;
        box-shadow:
            inset 4px 0 15px rgba(255, 51, 102, 0.15),
            inset -4px 0 15px rgba(100, 180, 255, 0.15),
            inset 0 4px 15px rgba(255, 200, 100, 0.08),
            inset 0 -4px 15px rgba(224, 64, 251, 0.12);
        animation: chromaFringeShift 6s ease-in-out infinite;
        mix-blend-mode: screen;
    }
    .yt-chroma-fringe.active { opacity: 1; }

    @keyframes chromaFringeShift {
        0%, 100% {
            box-shadow:
                inset 4px 0 15px rgba(255, 51, 102, 0.15),
                inset -4px 0 15px rgba(100, 180, 255, 0.15),
                inset 0 4px 15px rgba(255, 200, 100, 0.08),
                inset 0 -4px 15px rgba(224, 64, 251, 0.12);
        }
        33% {
            box-shadow:
                inset 8px 0 25px rgba(255, 80, 120, 0.25),
                inset -8px 0 25px rgba(80, 150, 255, 0.2),
                inset 0 6px 20px rgba(255, 220, 100, 0.12),
                inset 0 -6px 20px rgba(200, 80, 255, 0.18);
        }
        66% {
            box-shadow:
                inset 2px 0 8px rgba(255, 51, 102, 0.08),
                inset -2px 0 8px rgba(100, 180, 255, 0.08),
                inset 0 2px 8px rgba(255, 200, 100, 0.04),
                inset 0 -2px 8px rgba(224, 64, 251, 0.06);
        }
    }

    /* ── Reflection (flipped, blurred clone illusion) ── */
    .yt-reflection {
        position: absolute;
        bottom: -5%;
        left: 0;
        right: 0;
        height: 40%;
        pointer-events: none;
        opacity: 0;
        transition: opacity 1.5s ease;
        will-change: transform, filter;
        overflow: hidden;
        mask-image: linear-gradient(to bottom, rgba(0,0,0,0.3), transparent 80%);
        -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,0.3), transparent 80%);
    }
    .yt-reflection.active { opacity: 1; }

    .yt-reflection-inner {
        position: absolute;
        inset: 0;
        background: linear-gradient(
            135deg,
            rgba(255, 51, 102, 0.06),
            rgba(224, 64, 251, 0.04),
            rgba(179, 136, 255, 0.05)
        );
        animation: reflectionShimmer 8s ease-in-out infinite;
    }

    @keyframes reflectionShimmer {
        0%, 100% { opacity: 0.4; }
        50% { opacity: 0.7; }
    }

    /* ── Ambient light bleed — big soft glow behind video ── */
    .yt-ambient-bleed {
        position: absolute;
        inset: -15%;
        pointer-events: none;
        opacity: 0;
        transition: opacity 2s ease;
        will-change: transform, filter;
        border-radius: 50%;
        background: radial-gradient(
            ellipse at 50% 45%,
            rgba(255, 51, 102, 0.08) 0%,
            rgba(224, 64, 251, 0.06) 25%,
            rgba(179, 136, 255, 0.04) 45%,
            transparent 65%
        );
        z-index: -1;
        animation: ambientBreath 6s ease-in-out infinite;
    }
    .yt-ambient-bleed.active { opacity: 1; }

    @keyframes ambientBreath {
        0%, 100% { transform: scale(1); opacity: 0.5; }
        50% { transform: scale(1.1); opacity: 1; }
    }
</style>