<script lang="ts">
	import { playerStore } from '$lib/stores/playerStore.svelte';
	import CassetteScene from '$lib/components/CassetteScene.svelte';
	import YouTubePlayer from '$lib/components/YouTubePlayer.svelte';
	import Background from '$lib/components/Background.svelte';
	import VideoEffects from '$lib/components/VideoEffects.svelte';
	import TransportControls from '$lib/components/TransportControls.svelte';
	import TrackInfo from '$lib/components/TrackInfo.svelte';
</script>

<div class="app-container">
	<!-- Background layer -->
	<Background vibe={playerStore.currentTrack.vibe} playing={playerStore.playing} />

	<!-- YouTube hidden player (also supplies video-blur bg when active) -->
	<YouTubePlayer />

	<!-- Threlte post-processing effects on video layer (below cassette) -->
	<VideoEffects
		visualFx={playerStore.currentTrack.vibe.effect}
		playing={playerStore.playing}
		accentColors={playerStore.currentTrack.vibe.accentColors}
	/>

	<!-- Vignette overlay -->
	<div class="vignette"></div>

	<!-- 3D Cassette -->
	<div class="scene-container">
		<CassetteScene
			shellColor={playerStore.currentTrack.vibe.shellColor}
			labelColor={playerStore.currentTrack.vibe.labelColor}
			playing={playerStore.playing}
			isTransitioning={playerStore.isTransitioning}
			trackTitle={playerStore.currentTrack.title}
			trackArtist={playerStore.currentTrack.artist}
			visualFx={playerStore.currentTrack.vibe.effect}
		/>
	</div>

	<!-- Track info -->
	<TrackInfo />

	<!-- Transport controls -->
	<TransportControls />
</div>

