<script lang="ts">
	import { playerStore } from '$lib/stores/playerStore.svelte';
</script>

<div class="transport">
	<!-- Shuffle -->
	<button
		class="transport-btn shuffle"
		class:active={playerStore.shuffled}
		onclick={() => playerStore.toggleShuffle()}
		aria-label="Toggle shuffle"
	>
		<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
			<path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
		</svg>
	</button>

	<!-- Previous -->
	<button
		class="transport-btn secondary"
		onclick={() => playerStore.prevTrack()}
		aria-label="Previous track"
		disabled={playerStore.isTransitioning}
	>
		<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
			<path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
		</svg>
	</button>

	<!-- Play / Pause -->
	<button
		class="transport-btn primary"
		onclick={() => playerStore.togglePlay()}
		aria-label={playerStore.playing ? 'Pause' : 'Play'}
		disabled={playerStore.isTransitioning}
	>
		{#if playerStore.playing}
			<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
				<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
			</svg>
		{:else}
			<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
				<path d="M8 5v14l11-7z" />
			</svg>
		{/if}
	</button>

	<!-- Next -->
	<button
		class="transport-btn secondary"
		onclick={() => playerStore.nextTrack()}
		aria-label="Next track"
		disabled={playerStore.isTransitioning}
	>
		<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
			<path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
		</svg>
	</button>
</div>

<style>
	.shuffle {
		opacity: 0.4;
		transition: opacity 0.3s ease, color 0.3s ease;
	}
	.shuffle.active {
		opacity: 1;
		color: #38bdf8;
	}
	.shuffle svg {
		fill: currentColor;
	}
</style>
