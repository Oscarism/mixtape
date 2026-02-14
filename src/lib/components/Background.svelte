<script lang="ts">
	import type { VibeConfig } from '$lib/data/tracks';

	interface Props {
		vibe: VibeConfig;
		playing?: boolean;
	}

	let { vibe, playing = false }: Props = $props();

	let prevGradient = $state('');
	let currentGradient = $state('');
	let isCrossfading = $state(false);

	function buildGradient(v: VibeConfig): string {
		const colors = v.accentColors;
		if (colors.length === 3) {
			return `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]}, ${colors[0]})`;
		}
		return `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[0]})`;
	}

	// Crossfade on vibe change
	$effect(() => {
		const newGradient = buildGradient(vibe);
		if (currentGradient && currentGradient !== newGradient) {
			prevGradient = currentGradient;
			currentGradient = newGradient;
			isCrossfading = true;
			setTimeout(() => {
				isCrossfading = false;
				prevGradient = '';
			}, 1100);
		} else {
			currentGradient = newGradient;
		}
	});
</script>

<div class="background-layer" class:paused-dim={!playing} class:playing-bright={playing}>
	{#if vibe.bgMode === 'gradient-visualizer'}
		<!-- Previous gradient (fading out) -->
		{#if isCrossfading && prevGradient}
			<div
				class="bg-gradient gradient-bg"
				style="background: {prevGradient}; opacity: 0; transition: opacity 1s ease-in-out;"
			></div>
		{/if}
		<!-- Current gradient -->
		<div
			class="bg-gradient gradient-bg"
			style="background: {currentGradient}; opacity: 1; transition: opacity 1s ease-in-out;"
		></div>
	{:else if vibe.bgMode === 'image' || vibe.bgMode === 'gif'}
		{#if vibe.bgSource}
			<img class="bg-surface" src={vibe.bgSource} alt="Background" />
		{:else}
			<div class="bg-gradient gradient-bg" style="background: {currentGradient};"></div>
		{/if}
	{:else if vibe.bgMode === 'video-blur'}
		<!-- Video blur is handled by the YouTubePlayer component -->
		<!-- Fallback gradient when no video is available -->
		<div class="bg-gradient gradient-bg" style="background: {currentGradient}; opacity: 0.5;"></div>
	{/if}

	<div class="bg-dim-overlay"></div>
</div>
