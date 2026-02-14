<script lang="ts">
	import { playerStore } from '$lib/stores/playerStore.svelte';
</script>

<div class="track-info">
	<div class="title">{playerStore.currentTrack.title}</div>
	<div class="artist">{playerStore.currentTrack.artist}</div>
	<div class="counter">
		{playerStore.displayPosition} / {playerStore.trackCount}
	</div>
</div>
