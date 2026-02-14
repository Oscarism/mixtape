<script lang="ts">
    import { Canvas } from '@threlte/core';
    import CassetteModel from './CassetteModel.svelte';
    import type { VisualEffect } from '$lib/data/tracks';

    interface Props {
        shellColor?: string;
        labelColor?: string;
        playing?: boolean;
        isTransitioning?: boolean;
        trackTitle?: string;
        trackArtist?: string;
        visualFx?: VisualEffect;
    }

    let {
        shellColor = '#1a1a2e',
        labelColor = '#e94560',
        playing = false,
        isTransitioning = false,
        trackTitle = '',
        trackArtist = '',
        visualFx = 'vhs-glitch' as VisualEffect
    }: Props = $props();

    let mouseX = $state(0);
    let mouseY = $state(0);

    function handleMouseMove(e: MouseEvent) {
        const target = e.currentTarget as HTMLElement;
        const rect = target.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    }

    function handleMouseLeave() {
        mouseX = 0;
        mouseY = 0;
    }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
    class="scene-wrapper"
    onmousemove={handleMouseMove}
    onmouseleave={handleMouseLeave}
>
    <Canvas>
        <CassetteModel
            {shellColor}
            {labelColor}
            {playing}
            {isTransitioning}
            {trackTitle}
            {trackArtist}
            {mouseX}
            {mouseY}
            {visualFx}
        />
    </Canvas>
</div>

<style>
    .scene-wrapper {
        width: 100%;
        height: 100%;
    }
</style>