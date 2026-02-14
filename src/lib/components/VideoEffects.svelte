<script lang="ts">
    import { Canvas } from '@threlte/core';
    import { T } from '@threlte/core';
    import { EffectComposer } from 'threlte-postprocessing';
    import {
        BloomEffect,
        ChromaticAberrationEffect,
        NoiseEffect,
        ScanlineEffect,
        VignetteEffect,
        HueSaturationEffect,
        SepiaEffect,
        BrightnessContrastEffect
    } from 'threlte-postprocessing/effects';
    import type { VisualEffect } from '$lib/data/tracks';

    interface Props {
        visualFx?: VisualEffect;
        playing?: boolean;
        accentColors?: string[];
    }

    let {
        visualFx = 'vhs-glitch' as VisualEffect,
        playing = false,
        accentColors = ['#ff3366', '#e040fb', '#b388ff']
    }: Props = $props();

    // ── BLOOM ──
    let bloomIntensity = $derived(
        !playing ? 0.2 :
        visualFx === 'love-pulse' ? 2.0 :
        visualFx === 'chromatic' ? 1.5 :
        visualFx === 'prism-split' ? 1.8 :
        visualFx === 'heat-wave' ? 1.0 :
        0.6
    );
    let bloomThreshold = $derived(
        visualFx === 'love-pulse' ? 0.15 :
        visualFx === 'chromatic' ? 0.25 :
        0.4
    );

    // ── CHROMATIC ABERRATION ──
    let chromaOffset = $derived(
        !playing ? 0.0005 :
        visualFx === 'chromatic' ? 0.01 :
        visualFx === 'vhs-glitch' ? 0.007 :
        visualFx === 'prism-split' ? 0.008 :
        visualFx === 'heat-wave' ? 0.004 :
        0.002
    );

    // ── NOISE / GRAIN ──
    let noiseAmount = $derived(
        !playing ? 0.02 :
        visualFx === 'noise-grain' ? 0.12 :
        visualFx === 'vhs-glitch' ? 0.08 :
        0.03
    );

    // ── SCANLINES ──
    let scanDensity = $derived(
        !playing ? 0.2 :
        visualFx === 'crt-scanlines' ? 2.5 :
        visualFx === 'vhs-glitch' ? 1.5 :
        0.4
    );

    // ── HUE / SATURATION ──
    let hue = $derived(
        !playing ? 0 :
        visualFx === 'love-pulse' ? 0.15 :
        visualFx === 'prism-split' ? 0.35 :
        visualFx === 'heat-wave' ? 0.1 :
        0
    );
    let saturation = $derived(
        !playing ? 0 :
        visualFx === 'love-pulse' ? 0.35 :
        visualFx === 'chromatic' ? 0.25 :
        visualFx === 'prism-split' ? 0.2 :
        0.08
    );

    // ── SEPIA ──
    let showSepia = $derived(playing && visualFx === 'noise-grain');

    // ── BRIGHTNESS/CONTRAST ──
    let brightness = $derived(
        !playing ? -0.03 :
        visualFx === 'love-pulse' ? 0.06 :
        visualFx === 'chromatic' ? 0.04 :
        0
    );
    let contrast = $derived(
        !playing ? 0 :
        visualFx === 'vhs-glitch' ? 0.12 :
        visualFx === 'crt-scanlines' ? 0.1 :
        visualFx === 'chromatic' ? 0.08 :
        0.04
    );

    // ── VIGNETTE ──
    let vignetteOffset = $derived(playing ? 0.3 : 0.5);
    let vignetteDarkness = $derived(
        !playing ? 0.8 :
        visualFx === 'vhs-glitch' ? 0.7 :
        visualFx === 'crt-scanlines' ? 0.75 :
        visualFx === 'love-pulse' ? 0.45 :
        0.6
    );

    // Animated pulse for the scene content
    let pulse = $state(0);
    let t = 0;

    // We need some visible geometry in the scene for post-processing to work on.
    // Render transparent colored planes that the effects process.
    import { onMount, onDestroy } from 'svelte';
    let frameId: number;

    onMount(() => {
        function tick() {
            t += 0.01;
            pulse = (Math.sin(t * 2) + 1) * 0.5;
            frameId = requestAnimationFrame(tick);
        }
        frameId = requestAnimationFrame(tick);
    });

    onDestroy(() => {
        if (frameId) cancelAnimationFrame(frameId);
    });
</script>

<div class="video-effects-layer">
    <Canvas>
        <!-- Transparent camera looking at origin -->
        <T.PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />

        <!-- Subtle colored planes that the post-processing effects will enhance -->
        <!-- These create the colored light/glow that bloom/chromatic/etc process -->
        <T.Mesh position={[0, 0, -2]}>
            <T.PlaneGeometry args={[12, 8]} />
            <T.MeshBasicMaterial
                color={accentColors[0] || '#ff3366'}
                transparent
                opacity={playing ? 0.04 + pulse * 0.03 : 0.01}
            />
        </T.Mesh>

        <T.Mesh position={[-2, 1, -3]} rotation.z={0.3}>
            <T.PlaneGeometry args={[6, 6]} />
            <T.MeshBasicMaterial
                color={accentColors[1] || '#e040fb'}
                transparent
                opacity={playing ? 0.03 + pulse * 0.02 : 0.005}
            />
        </T.Mesh>

        <T.Mesh position={[2, -1, -3]} rotation.z={-0.2}>
            <T.PlaneGeometry args={[5, 5]} />
            <T.MeshBasicMaterial
                color={accentColors[2] || accentColors[0] || '#b388ff'}
                transparent
                opacity={playing ? 0.025 + pulse * 0.015 : 0.005}
            />
        </T.Mesh>

        <!-- Post-processing pipeline -->
        <EffectComposer>
            <!-- Bloom — glow on colored planes -->
            <BloomEffect
                intensity={bloomIntensity}
                luminanceThreshold={bloomThreshold}
                luminanceSmoothing={0.05}
                mipmapBlur={true}
                height={480}
            />

            <!-- Chromatic Aberration — RGB split -->
            <ChromaticAberrationEffect
                offset={[chromaOffset, chromaOffset]}
                radialModulation={true}
                modulationOffset={0.2}
            />

            <!-- Noise / Film Grain 
            <NoiseEffect opacity={noiseAmount} />
-->
            <!-- Scanlines -->
            <ScanlineEffect density={scanDensity} />

            <!-- Hue / Saturation shift 
            {#if hue !== 0 || saturation !== 0}
                <HueSaturationEffect {hue} {saturation} />
            {/if}
-->
            <!-- Sepia — warm vintage tone -->
            {#if showSepia}
                <SepiaEffect intensity={0.25} />
            {/if}

            <!-- Brightness / Contrast -->
            <BrightnessContrastEffect {brightness} {contrast} />

            <!-- Vignette — edge darkening -->
            <VignetteEffect
                offset={vignetteOffset}
                darkness={vignetteDarkness}
            />
        </EffectComposer>
    </Canvas>
</div>

<style>
    .video-effects-layer {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
    }

    .video-effects-layer :global(canvas) {
        background: transparent !important;
    }
</style>
