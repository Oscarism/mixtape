import { tracks } from '$lib/data/tracks';

function shuffleArray<T>(arr: T[]): T[] {
	const shuffled = [...arr];
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	return shuffled;
}

class PlayerStore {
	playing = $state(false);
	isTransitioning = $state(false);
	shuffled = $state(true);

	// Shuffled order of track indices
	playOrder = $state<number[]>(shuffleArray([...Array(tracks.length).keys()]));
	positionInOrder = $state(0);

	get currentTrackIndex() {
		return this.playOrder[this.positionInOrder];
	}

	get currentTrack() {
		return tracks[this.currentTrackIndex];
	}

	get trackCount() {
		return tracks.length;
	}

	get displayPosition() {
		return this.positionInOrder + 1;
	}

	play() {
		this.playing = true;
	}

	pause() {
		this.playing = false;
	}

	togglePlay() {
		this.playing = !this.playing;
	}

	toggleShuffle() {
		this.shuffled = !this.shuffled;
		if (this.shuffled) {
			// Re-shuffle but keep current track at position 0
			const current = this.currentTrackIndex;
			const others = [...Array(tracks.length).keys()].filter((i) => i !== current);
			this.playOrder = [current, ...shuffleArray(others)];
			this.positionInOrder = 0;
		} else {
			// Restore sequential order, jump to current track's real index
			const current = this.currentTrackIndex;
			this.playOrder = [...Array(tracks.length).keys()];
			this.positionInOrder = current;
		}
	}

	reshuffle() {
		const current = this.currentTrackIndex;
		const others = [...Array(tracks.length).keys()].filter((i) => i !== current);
		this.playOrder = [current, ...shuffleArray(others)];
		this.positionInOrder = 0;
	}

	async nextTrack() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.playing = false;

		await new Promise((r) => setTimeout(r, 100));

		this.positionInOrder = (this.positionInOrder + 1) % tracks.length;

		setTimeout(() => {
			this.isTransitioning = false;
			this.playing = true;
		}, 1200);
	}

	async prevTrack() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.playing = false;

		await new Promise((r) => setTimeout(r, 100));

		this.positionInOrder = (this.positionInOrder - 1 + tracks.length) % tracks.length;

		setTimeout(() => {
			this.isTransitioning = false;
			this.playing = true;
		}, 1200);
	}
}

export const playerStore = new PlayerStore();
