<script lang="ts">
	import type { VisualEffect } from '$lib/data/tracks';
	import { onMount } from 'svelte';

	interface Props {
		activeEffect: VisualEffect;
		playing?: boolean;
		trackTitle?: string;
		trackArtist?: string;
		accentColors?: string[];
	}

	let { activeEffect, playing = false, trackTitle = '', trackArtist = '', accentColors = ['#ff3366', '#e040fb', '#b388ff'] }: Props = $props();

	// ── DEBUG ──
	onMount(() => {
		console.log('🎬 VisualEffects MOUNTED');
	});

	$effect(() => {
		console.log('🎨 VisualEffects props:', {
			activeEffect,
			playing,
			trackTitle,
			trackArtist,
			accentColors
		});
	});

	// Animate SVG turbulence seed for real warping
	let turbSeed = $state(0);
	let turbFreq = $state(0.012);
	let frameId: number;

	onMount(() => {
		let t = 0;
		function tick() {
			t += 0.02;
			turbSeed = Math.floor(t * 3) % 100;
			turbFreq = 0.008 + Math.sin(t * 0.5) * 0.006;
			frameId = requestAnimationFrame(tick);
		}
		frameId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frameId);
	});

	// Random glitch slice positions — regenerated periodically
	let glitchSlices = $state(generateSlices());

	function generateSlices() {
		const count = 4 + Math.floor(Math.random() * 6);
		return Array.from({ length: count }, () => ({
			top: Math.random() * 100,
			height: 0.5 + Math.random() * 3,
			shift: (Math.random() - 0.5) * 30,
			delay: Math.random() * 2
		}));
	}

	onMount(() => {
		const id = setInterval(() => { glitchSlices = generateSlices(); }, 2500);
		return () => clearInterval(id);
	});

	// Rotating lyrics angle
	let lyricAngle = $state(0);
	onMount(() => {
		let lt = 0;
		let lyricFrameId: number;
		function lyricTick() {
			lt += 0.008;
			lyricAngle = lt;
			lyricFrameId = requestAnimationFrame(lyricTick);
		}
		lyricFrameId = requestAnimationFrame(lyricTick);
		return () => cancelAnimationFrame(lyricFrameId);
	});
</script>

<!-- ═══ SVG FILTERS (hidden, referenced by CSS) ═══ -->
<svg class="sr-only" aria-hidden="true">
	<defs>
		<!-- Warp displacement filter -->
		<filter id="fx-warp" x="-10%" y="-10%" width="120%" height="120%">
			<feTurbulence
				type="fractalNoise"
				baseFrequency={turbFreq}
				numOctaves="3"
				seed={turbSeed}
				result="noise"
			/>
			<feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" />
		</filter>

		<!-- Heavy warp for primary -->
		<filter id="fx-warp-heavy" x="-15%" y="-15%" width="130%" height="130%">
			<feTurbulence
				type="fractalNoise"
				baseFrequency={turbFreq * 1.5}
				numOctaves="4"
				seed={turbSeed + 50}
				result="noise"
			/>
			<feDisplacementMap in="SourceGraphic" in2="noise" scale="35" xChannelSelector="R" yChannelSelector="B" />
		</filter>

		<!-- Noise cloud color filter -->
		<filter id="fx-noise-cloud">
			<feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="5" seed={turbSeed * 2} result="turb" />
			<feColorMatrix type="matrix" in="turb"
				values="0 0 0 0 1   0 0 0 0 0.2   0 0 0 0 0.4   0 0 0 0.15 0"
				result="colored" />
			<feComposite in="colored" in2="SourceGraphic" operator="over" />
		</filter>
	</defs>
</svg>

<!-- ═══ MAIN FX CONTAINER ═══ -->
<div class="fx-layer" class:playing>

	<!-- ── 1. WARP FIELD — real SVG displacement warping ── -->
	<div class="fx-warp" class:primary={activeEffect === 'heat-wave'}>
		<div class="warp-surface"></div>
		<div class="warp-surface delayed"></div>
	</div>

	<!-- ── 2. NOISE CLOUDS — billowing colored smoke ── -->
	<div class="fx-noise-clouds" class:primary={activeEffect === 'noise-grain'}>
		<div class="cloud-layer c1"></div>
		<div class="cloud-layer c2"></div>
		<div class="cloud-layer c3"></div>
	</div>

	<!-- ── 3. DITHER MATRIX — pixelated ordered dithering ── -->
	<div class="fx-dither-grid" class:primary={activeEffect === 'pixel-drift'}>
		<div class="dither-surface"></div>
		<div class="dither-halftone"></div>
	</div>

	<!-- ── 4. 3D ROTATING LYRICS ── -->
	{#if trackTitle}
		<div class="fx-3d-lyrics" class:primary={activeEffect === 'love-pulse'}>
			<div class="lyrics-scene">
				<div class="lyrics-ring" style="transform: rotateY({lyricAngle * 40}deg) rotateX({Math.sin(lyricAngle * 0.7) * 15}deg)">
					{#each Array(8) as _, i}
						<span
							class="lyric-text"
							style="
								transform: rotateY({i * 45}deg) translateZ(clamp(180px, 25vw, 350px));
								color: {accentColors[i % accentColors.length]};
								opacity: {0.3 + Math.abs(Math.sin(lyricAngle + i * 0.8)) * 0.7};
							"
						>
							{i % 2 === 0 ? trackTitle : trackArtist}
						</span>
					{/each}
				</div>
				<!-- Counter-rotating inner ring -->
				<div class="lyrics-ring inner" style="transform: rotateY({-lyricAngle * 25}deg) rotateX({Math.cos(lyricAngle * 0.5) * 10}deg)">
					{#each Array(6) as _, i}
						<span
							class="lyric-text small"
							style="
								transform: rotateY({i * 60}deg) translateZ(clamp(120px, 16vw, 220px));
								color: {accentColors[(i + 1) % accentColors.length]};
							"
						>
							{trackArtist}
						</span>
					{/each}
				</div>
			</div>
		</div>
	{/if}

	<!-- ── 5. GLITCH SLICER — horizontal cut displacement ── -->
	<div class="fx-glitch-slicer" class:primary={activeEffect === 'vhs-glitch'}>
		{#each glitchSlices as slice}
			<div
				class="glitch-slice"
				style="
					top: {slice.top}%;
					height: {slice.height}%;
					transform: translateX({slice.shift}px);
					animation-delay: {slice.delay}s;
				"
			></div>
		{/each}
		<div class="glitch-block-burst"></div>
	</div>

	<!-- ── 6. PLASMA BLOBS — morphing colored orbs ── -->
	<div class="fx-plasma" class:primary={activeEffect === 'chromatic'}>
		<div class="plasma-blob b1" style="background: {accentColors[0]}"></div>
		<div class="plasma-blob b2" style="background: {accentColors[1]}"></div>
		<div class="plasma-blob b3" style="background: {accentColors[2] || accentColors[0]}"></div>
		<div class="plasma-blob b4"></div>
		<div class="plasma-blob b5"></div>
	</div>

	<!-- ── 7. DATAMOSH — compression artifact simulation ── -->
	<div class="fx-datamosh" class:primary={activeEffect === 'prism-split'}>
		<div class="mosh-band m1"></div>
		<div class="mosh-band m2"></div>
		<div class="mosh-band m3"></div>
		<div class="mosh-band m4"></div>
		<div class="mosh-band m5"></div>
		<div class="mosh-smear"></div>
		<div class="mosh-block-corrupt"></div>
	</div>

	<!-- ── 8. HOLOGRAPHIC FOIL — shifting rainbow iridescence ── -->
	<div class="fx-holographic" class:primary={activeEffect === 'crt-scanlines'}>
		<div class="holo-surface"></div>
		<div class="holo-scanlines"></div>
		<div class="holo-flicker"></div>
	</div>

	<!-- ── 9. VHS + CRT (originals) ── -->
	<div class="fx-vhs" class:primary={activeEffect === 'vhs-glitch'}>
		<div class="vhs-lines"></div>
		<div class="vhs-jitter"></div>
		<div class="vhs-rgb-split"></div>
	</div>

	<div class="fx-crt" class:primary={activeEffect === 'crt-scanlines'}>
		<div class="crt-scanlines"></div>
		<div class="crt-flicker"></div>
	</div>

	<!-- ── 10. ELECTRIC GRID — retro neon wireframe ── -->
	<div class="fx-electric-grid" class:primary={activeEffect === 'pixel-drift'}>
		<div class="grid-lines"></div>
		<div class="grid-pulse"></div>
		<div class="grid-flare"></div>
	</div>

	<!-- ── 11. SCAN DISTORT — independent horizontal shifts ── -->
	<div class="fx-scan-distort" class:primary={activeEffect === 'heat-wave'}>
		<div class="scan-band s1"></div>
		<div class="scan-band s2"></div>
		<div class="scan-band s3"></div>
		<div class="scan-band s4"></div>
		<div class="scan-band s5"></div>
		<div class="scan-band s6"></div>
	</div>

	<!-- ── 12. FILM GRAIN (enhanced) ── -->
	<div class="fx-noise" class:primary={activeEffect === 'noise-grain'}></div>

	<!-- ── 13. LOVE PULSE (enhanced heartbeat) ── -->
	<div class="fx-love-pulse" class:primary={activeEffect === 'love-pulse'}>
		<div class="love-ring r1"></div>
		<div class="love-ring r2"></div>
		<div class="love-ring r3"></div>
		<div class="love-glow"></div>
		<div class="love-particles"></div>
	</div>

	<!-- ── 14. CHROMATIC ABERRATION ── -->
	<div class="fx-chromatic" class:primary={activeEffect === 'chromatic'}></div>

	<!-- ── 15. PIXEL RAIN — falling digital columns ── -->
	<div class="fx-pixel-rain" class:primary={activeEffect === 'pixel-drift'}>
		<div class="rain-col c1"></div>
		<div class="rain-col c2"></div>
		<div class="rain-col c3"></div>
		<div class="rain-col c4"></div>
		<div class="rain-col c5"></div>
		<div class="rain-col c6"></div>
		<div class="rain-col c7"></div>
		<div class="rain-col c8"></div>
	</div>

	<!-- ── ALWAYS ON: Valentine ambient ── -->
	<div class="fx-valentine"></div>
</div>

<style>
	.sr-only {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
	}

	.fx-layer {
		position: absolute;
		inset: 0;
		z-index: 10; /* DEBUG: cranked z-index */
		pointer-events: none;
		opacity: 1; /* DEBUG: always full opacity */
		transition: opacity 0.6s ease;
		/* DEBUG: red outline to confirm it's rendering */
		outline: 3px solid rgba(255, 0, 0, 0.5);
	}
	.fx-layer.playing { opacity: 1; }

	/* ══════════════════════════════════════════════════
	   1. WARP FIELD — SVG displacement warping
	   ══════════════════════════════════════════════════ */
	.fx-warp {
		position: absolute;
		inset: 0;
		opacity: 0.8; /* DEBUG: cranked */
		transition: opacity 0.5s;
	}
	.fx-warp.primary { opacity: 1; }

	.warp-surface {
		position: absolute;
		inset: -20px;
		background: linear-gradient(
			45deg,
			rgba(255, 51, 102, 0.08) 0%,
			rgba(224, 64, 251, 0.06) 30%,
			rgba(179, 136, 255, 0.08) 60%,
			rgba(255, 51, 102, 0.06) 100%
		);
		filter: url(#fx-warp);
		animation: warpDrift 6s ease-in-out infinite;
		mix-blend-mode: screen;
	}
	.warp-surface.delayed {
		filter: url(#fx-warp-heavy);
		opacity: 0.5;
		animation-delay: -3s;
		animation-duration: 8s;
		background: linear-gradient(135deg, rgba(255, 80, 120, 0.06) 0%, transparent 50%, rgba(224, 64, 251, 0.06) 100%);
	}

	@keyframes warpDrift {
		0%, 100% { transform: scale(1) rotate(0deg); }
		33% { transform: scale(1.02) rotate(0.5deg); }
		66% { transform: scale(0.98) rotate(-0.3deg); }
	}

	/* ══════════════════════════════════════════════════
	   2. NOISE CLOUDS — billowing colored smoke
	   ══════════════════════════════════════════════════ */
	.fx-noise-clouds {
		position: absolute;
		inset: 0;
		opacity: 0.8; /* DEBUG: cranked */
		transition: opacity 0.5s;
		mix-blend-mode: screen;
	}
	.fx-noise-clouds.primary { opacity: 1; }

	.cloud-layer {
		position: absolute;
		inset: -50%;
		width: 200%;
		height: 200%;
		border-radius: 40%;
		filter: blur(60px);
		mix-blend-mode: screen;
	}
	.cloud-layer.c1 {
		background: radial-gradient(ellipse at 30% 40%, rgba(255, 51, 102, 0.2) 0%, transparent 60%);
		animation: cloudFloat1 12s ease-in-out infinite;
	}
	.cloud-layer.c2 {
		background: radial-gradient(ellipse at 70% 60%, rgba(224, 64, 251, 0.15) 0%, transparent 55%);
		animation: cloudFloat2 15s ease-in-out infinite;
	}
	.cloud-layer.c3 {
		background: radial-gradient(ellipse at 50% 30%, rgba(179, 136, 255, 0.12) 0%, transparent 50%);
		animation: cloudFloat3 10s ease-in-out infinite;
	}

	@keyframes cloudFloat1 {
		0%, 100% { transform: translate(0, 0) scale(1); }
		25% { transform: translate(10%, -5%) scale(1.1); }
		50% { transform: translate(-5%, 8%) scale(0.95); }
		75% { transform: translate(8%, 3%) scale(1.05); }
	}
	@keyframes cloudFloat2 {
		0%, 100% { transform: translate(0, 0) rotate(0deg); }
		33% { transform: translate(-8%, 6%) rotate(5deg); }
		66% { transform: translate(6%, -4%) rotate(-3deg); }
	}
	@keyframes cloudFloat3 {
		0%, 100% { transform: translate(0, 0) scale(1); }
		50% { transform: translate(12%, -10%) scale(1.15); }
	}

	/* ══════════════════════════════════════════════════
	   3. DITHER MATRIX
	   ══════════════════════════════════════════════════ */
	.fx-dither-grid { /* DEBUG */
		position: absolute;
		inset: 0;
		opacity: 0.7;
		transition: opacity 0.5s;
	}
	.fx-dither-grid.primary { opacity: 1; }

	.dither-surface {
		position: absolute;
		inset: 0;
		background-image: radial-gradient(circle at 1px 1px, rgba(255, 51, 102, 0.3) 1px, transparent 1px);
		background-size: 4px 4px;
		animation: ditherShift 0.2s steps(4) infinite;
		mix-blend-mode: screen;
	}
	.dither-halftone {
		position: absolute;
		inset: 0;
		background-image: radial-gradient(circle at 50% 50%, rgba(224, 64, 251, 0.15) 30%, transparent 31%);
		background-size: 6px 6px;
		animation: halftoneScale 4s ease-in-out infinite;
		mix-blend-mode: screen;
	}

	@keyframes ditherShift {
		0% { background-position: 0 0; }
		25% { background-position: 2px 0; }
		50% { background-position: 2px 2px; }
		75% { background-position: 0 2px; }
		100% { background-position: 0 0; }
	}
	@keyframes halftoneScale {
		0%, 100% { background-size: 6px 6px; opacity: 0.6; }
		50% { background-size: 8px 8px; opacity: 1; }
	}

	/* ══════════════════════════════════════════════════
	   4. 3D ROTATING LYRICS
	   ══════════════════════════════════════════════════ */
	.fx-3d-lyrics {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0.9;
		transition: opacity 0.5s;
		overflow: hidden;
	}
	.fx-3d-lyrics.primary { opacity: 1; }

	.lyrics-scene {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		perspective: 800px;
		perspective-origin: 50% 50%;
	}
	.lyrics-ring {
		position: absolute;
		transform-style: preserve-3d;
		will-change: transform;
	}
	.lyric-text {
		position: absolute;
		font-family: 'Space Mono', monospace;
		font-size: clamp(0.9rem, 2vw, 1.5rem);
		font-weight: 700;
		white-space: nowrap;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		text-shadow: 0 0 20px currentColor, 0 0 40px currentColor;
		backface-visibility: hidden;
		mix-blend-mode: screen;
	}
	.lyric-text.small {
		font-size: clamp(0.6rem, 1.2vw, 0.9rem);
		font-weight: 400;
		letter-spacing: 0.2em;
		opacity: 0.5;
	}

	/* ══════════════════════════════════════════════════
	   5. GLITCH SLICER
	   ══════════════════════════════════════════════════ */
	.fx-glitch-slicer {
		position: absolute;
		inset: 0;
		opacity: 0.8;
		transition: opacity 0.5s;
	}
	.fx-glitch-slicer.primary { opacity: 1; }

	.glitch-slice {
		position: absolute;
		left: 0;
		width: 100%;
		background: linear-gradient(90deg, rgba(255, 51, 102, 0.1), rgba(224, 64, 251, 0.08) 30%, transparent 50%, rgba(179, 136, 255, 0.06) 70%, rgba(255, 51, 102, 0.1));
		animation: sliceGlitch 3s steps(1) infinite;
		mix-blend-mode: screen;
	}
	.glitch-block-burst {
		position: absolute;
		inset: 0;
		animation: blockBurst 4s steps(1) infinite;
	}

	@keyframes sliceGlitch {
		0%, 40%, 44%, 60%, 100% { transform: translateX(0); opacity: 0; }
		41% { transform: translateX(15px); opacity: 1; }
		42% { transform: translateX(-10px); opacity: 0.8; }
		43% { transform: translateX(15px); opacity: 0.5; }
		61% { transform: translateX(7px); opacity: 0.6; }
		62% { transform: translateX(0); opacity: 0; }
	}
	@keyframes blockBurst {
		0%, 100% { box-shadow: none; }
		15% { box-shadow: inset 20vw 0 0 rgba(255, 51, 102, 0.05), inset -30vw 10vh 0 rgba(224, 64, 251, 0.04); }
		15.5% { box-shadow: none; }
		45% { box-shadow: inset -15vw 30vh 0 rgba(179, 136, 255, 0.06), inset 25vw -20vh 0 rgba(255, 80, 120, 0.04); }
		46% { box-shadow: none; }
		72% { box-shadow: inset 10vw -15vh 0 rgba(255, 51, 102, 0.05); }
		72.5% { box-shadow: none; }
	}

	/* ══════════════════════════════════════════════════
	   6. PLASMA BLOBS
	   ══════════════════════════════════════════════════ */
	.fx-plasma {
		position: absolute;
		inset: 0;
		opacity: 0.8;
		transition: opacity 0.5s;
		overflow: hidden;
	}
	.fx-plasma.primary { opacity: 1; }

	.plasma-blob {
		position: absolute;
		border-radius: 50%;
		filter: blur(80px);
		mix-blend-mode: screen;
		opacity: 0.5;
	}
	.plasma-blob.b1 { width: 40vw; height: 40vw; top: -10%; left: -10%; animation: plasmaMove1 8s ease-in-out infinite; }
	.plasma-blob.b2 { width: 35vw; height: 35vw; bottom: -10%; right: -10%; animation: plasmaMove2 10s ease-in-out infinite; }
	.plasma-blob.b3 { width: 30vw; height: 30vw; top: 40%; left: 50%; animation: plasmaMove3 12s ease-in-out infinite; }
	.plasma-blob.b4 { width: 25vw; height: 25vw; top: 10%; right: 20%; background: rgba(255, 100, 150, 0.3); animation: plasmaMove1 14s ease-in-out infinite reverse; }
	.plasma-blob.b5 { width: 20vw; height: 20vw; bottom: 20%; left: 30%; background: rgba(200, 100, 255, 0.25); animation: plasmaMove2 9s ease-in-out infinite reverse; }

	@keyframes plasmaMove1 {
		0%, 100% { transform: translate(0, 0) scale(1); }
		25% { transform: translate(15vw, 10vh) scale(1.3); }
		50% { transform: translate(5vw, 25vh) scale(0.8); }
		75% { transform: translate(-10vw, 5vh) scale(1.1); }
	}
	@keyframes plasmaMove2 {
		0%, 100% { transform: translate(0, 0) scale(1); }
		33% { transform: translate(-20vw, -15vh) scale(1.2); }
		66% { transform: translate(10vw, -8vh) scale(0.9); }
	}
	@keyframes plasmaMove3 {
		0%, 100% { transform: translate(-50%, -50%) scale(1); }
		50% { transform: translate(-30%, -70%) scale(1.4); }
	}

	/* ══════════════════════════════════════════════════
	   7. DATAMOSH — compression artifacts
	   ══════════════════════════════════════════════════ */
	.fx-datamosh {
		position: absolute;
		inset: 0;
		opacity: 0.8;
		transition: opacity 0.5s;
		overflow: hidden;
	}
	.fx-datamosh.primary { opacity: 1; }

	.mosh-band {
		position: absolute;
		left: 0;
		width: 100%;
		mix-blend-mode: screen;
		animation: moshStretch 5s steps(1) infinite;
	}
	.mosh-band.m1 { top: 10%; height: 3%; background: linear-gradient(90deg, rgba(255, 51, 102, 0.3), rgba(255, 51, 102, 0.05) 40%, rgba(224, 64, 251, 0.2)); }
	.mosh-band.m2 { top: 30%; height: 5%; background: linear-gradient(90deg, rgba(224, 64, 251, 0.2), transparent 60%, rgba(255, 80, 120, 0.15)); animation-delay: -1.2s; }
	.mosh-band.m3 { top: 55%; height: 2%; background: linear-gradient(90deg, rgba(179, 136, 255, 0.25), rgba(255, 51, 102, 0.1) 80%); animation-delay: -2.5s; }
	.mosh-band.m4 { top: 72%; height: 4%; background: linear-gradient(90deg, rgba(255, 51, 102, 0.15), transparent 50%, rgba(224, 64, 251, 0.2)); animation-delay: -3.8s; }
	.mosh-band.m5 { top: 88%; height: 3%; background: linear-gradient(90deg, rgba(244, 143, 177, 0.2), transparent 70%); animation-delay: -0.7s; }

	.mosh-smear {
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg,
			transparent 0%, transparent 20%,
			rgba(255, 51, 102, 0.03) 20.5%, rgba(255, 51, 102, 0.03) 22%, transparent 22.5%,
			transparent 50%,
			rgba(224, 64, 251, 0.025) 50.5%, rgba(224, 64, 251, 0.025) 53%, transparent 53.5%,
			transparent 100%
		);
		animation: smearShift 3s steps(1) infinite;
	}
	.mosh-block-corrupt {
		position: absolute;
		inset: 0;
		animation: moshCorrupt 6s steps(1) infinite;
	}

	@keyframes moshStretch {
		0%, 100% { transform: scaleX(1) translateX(0); opacity: 0; }
		10% { opacity: 0; }
		11% { transform: scaleX(3) translateX(10%); opacity: 1; }
		14% { transform: scaleX(5) translateX(-5%); opacity: 0.7; }
		17% { transform: scaleX(1) translateX(0); opacity: 0; }
		50% { opacity: 0; }
		51% { transform: scaleX(2) translateX(-15%); opacity: 0.8; }
		54% { transform: scaleX(4) translateX(8%); opacity: 0.5; }
		56% { transform: scaleX(1) translateX(0); opacity: 0; }
	}
	@keyframes smearShift {
		0%, 100% { transform: translateY(0); }
		20% { transform: translateY(5px); }
		40% { transform: translateY(-3px); }
		60% { transform: translateY(8px); }
		80% { transform: translateY(-5px); }
	}
	@keyframes moshCorrupt {
		0%, 100% { clip-path: inset(0 0 100% 0); }
		8% { clip-path: inset(30% 0 40% 0); }
		8.5% { clip-path: inset(0 0 100% 0); }
		35% { clip-path: inset(60% 0 10% 0); }
		36% { clip-path: inset(0 0 100% 0); }
		62% { clip-path: inset(15% 0 70% 0); }
		63% { clip-path: inset(0 0 100% 0); }
	}

	/* ══════════════════════════════════════════════════
	   8. HOLOGRAPHIC FOIL
	   ══════════════════════════════════════════════════ */
	.fx-holographic {
		position: absolute;
		inset: 0;
		opacity: 0.8;
		transition: opacity 0.5s;
	}
	.fx-holographic.primary { opacity: 1; }

	.holo-surface {
		position: absolute;
		inset: 0;
		background: linear-gradient(135deg,
			rgba(255, 51, 102, 0.15) 0%, rgba(255, 165, 0, 0.1) 15%, rgba(255, 255, 100, 0.08) 25%,
			rgba(100, 255, 150, 0.08) 35%, rgba(100, 200, 255, 0.1) 50%, rgba(150, 100, 255, 0.12) 65%,
			rgba(224, 64, 251, 0.15) 80%, rgba(255, 51, 102, 0.12) 100%
		);
		background-size: 300% 300%;
		animation: holoShift 4s linear infinite;
		mix-blend-mode: screen;
	}
	.holo-scanlines {
		position: absolute;
		inset: 0;
		background: repeating-linear-gradient(to bottom, transparent 0px, transparent 1px, rgba(255, 255, 255, 0.02) 1px, rgba(255, 255, 255, 0.02) 2px);
	}
	.holo-flicker {
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.03) 50%, transparent 100%);
		animation: holoFlicker 2s ease-in-out infinite;
	}

	@keyframes holoShift {
		0% { background-position: 0% 0%; }
		100% { background-position: 300% 300%; }
	}
	@keyframes holoFlicker {
		0%, 100% { transform: translateX(-100%); }
		50% { transform: translateX(100%); }
	}

	/* ══════════════════════════════════════════════════
	   9. VHS
	   ══════════════════════════════════════════════════ */
	.fx-vhs {
		position: absolute;
		inset: 0;
		opacity: 0.8;
		transition: opacity 0.5s;
	}
	.fx-vhs.primary { opacity: 1; }

	.vhs-lines {
		position: absolute;
		inset: 0;
		background: repeating-linear-gradient(to bottom, transparent 0px, transparent 2px, rgba(255, 255, 255, 0.03) 2px, rgba(255, 255, 255, 0.03) 4px);
		animation: vhsScroll 0.3s linear infinite;
	}
	.vhs-jitter { position: absolute; inset: 0; animation: vhsJitter 2.5s steps(1) infinite; }
	.vhs-rgb-split {
		position: absolute;
		inset: 0;
		box-shadow: inset 3px 0 2px rgba(255, 51, 102, 0.2), inset -3px 0 2px rgba(224, 64, 251, 0.2);
		animation: rgbSplit 3s steps(1) infinite;
		mix-blend-mode: screen;
	}

	@keyframes vhsScroll { from { background-position: 0 0; } to { background-position: 0 4px; } }
	@keyframes vhsJitter {
		0%, 100% { transform: translateX(0); }
		8% { transform: translateX(-2px) skewX(-0.5deg); }
		16% { transform: translateX(3px); }
		24% { transform: translateX(0); }
		65% { transform: translateX(1px) skewX(0.3deg); }
		73% { transform: translateX(-3px); }
	}
	@keyframes rgbSplit {
		0%, 100% { box-shadow: inset 3px 0 2px rgba(255, 51, 102, 0.2), inset -3px 0 2px rgba(224, 64, 251, 0.2); }
		12% { box-shadow: inset 8px 0 4px rgba(255, 51, 102, 0.4), inset -8px 0 4px rgba(224, 64, 251, 0.4); }
		24% { box-shadow: inset 1px 0 1px rgba(255, 51, 102, 0.08), inset -1px 0 1px rgba(224, 64, 251, 0.08); }
	}

	/* ══════════════════════════════════════════════════
	   CRT
	   ══════════════════════════════════════════════════ */
	.fx-crt {
		position: absolute;
		inset: 0;
		opacity: 0.8;
		transition: opacity 0.5s;
	}
	.fx-crt.primary { opacity: 1; }

	.crt-scanlines {
		position: absolute;
		inset: 0;
		background: repeating-linear-gradient(to bottom, transparent 0px, transparent 1px, rgba(0, 0, 0, 0.2) 1px, rgba(0, 0, 0, 0.2) 3px);
	}
	.crt-flicker { position: absolute; inset: 0; animation: crtFlicker 0.08s steps(2) infinite; background: rgba(255, 100, 150, 0.015); }
	@keyframes crtFlicker { 0% { opacity: 1; } 50% { opacity: 0.96; } }

	/* ══════════════════════════════════════════════════
	   10. ELECTRIC GRID — retro neon wireframe
	   ══════════════════════════════════════════════════ */
	.fx-electric-grid {
		position: absolute;
		inset: 0;
		opacity: 0.7;
		transition: opacity 0.5s;
	}
	.fx-electric-grid.primary { opacity: 1; }

	.grid-lines {
		position: absolute;
		inset: 0;
		background-image:
			linear-gradient(0deg, rgba(255, 51, 102, 0.1) 1px, transparent 1px),
			linear-gradient(90deg, rgba(224, 64, 251, 0.08) 1px, transparent 1px);
		background-size: 60px 60px;
		animation: gridScroll 8s linear infinite;
		transform: perspective(500px) rotateX(35deg);
		transform-origin: center bottom;
	}
	.grid-pulse {
		position: absolute;
		inset: 0;
		background-image:
			linear-gradient(0deg, rgba(255, 51, 102, 0.15) 1px, transparent 1px),
			linear-gradient(90deg, rgba(224, 64, 251, 0.12) 1px, transparent 1px);
		background-size: 60px 60px;
		animation: gridScroll 8s linear infinite, gridPulseAnim 3s ease-in-out infinite;
		transform: perspective(500px) rotateX(35deg);
		transform-origin: center bottom;
		filter: blur(2px);
	}
	.grid-flare {
		position: absolute;
		bottom: 0; left: 0; right: 0; height: 40%;
		background: linear-gradient(to top, rgba(255, 51, 102, 0.08), transparent);
		animation: gridPulseAnim 3s ease-in-out infinite;
		transform: perspective(500px) rotateX(35deg);
		transform-origin: center bottom;
	}

	@keyframes gridScroll { from { background-position: 0 0; } to { background-position: 0 60px; } }
	@keyframes gridPulseAnim { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }

	/* ══════════════════════════════════════════════════
	   11. SCAN DISTORT
	   ══════════════════════════════════════════════════ */
	.fx-scan-distort {
		position: absolute;
		inset: 0;
		opacity: 0.7;
		transition: opacity 0.5s;
	}
	.fx-scan-distort.primary { opacity: 1; }

	.scan-band {
		position: absolute;
		left: 0; width: 100%;
		background: rgba(255, 51, 102, 0.06);
		mix-blend-mode: screen;
	}
	.scan-band.s1 { top: 5%; height: 8%; animation: scanShift 4s steps(1) infinite; }
	.scan-band.s2 { top: 20%; height: 5%; animation: scanShift 4s steps(1) infinite -0.8s; background: rgba(224, 64, 251, 0.05); }
	.scan-band.s3 { top: 38%; height: 10%; animation: scanShift 4s steps(1) infinite -1.6s; }
	.scan-band.s4 { top: 55%; height: 4%; animation: scanShift 4s steps(1) infinite -2.4s; background: rgba(179, 136, 255, 0.05); }
	.scan-band.s5 { top: 70%; height: 7%; animation: scanShift 4s steps(1) infinite -3.2s; }
	.scan-band.s6 { top: 85%; height: 6%; animation: scanShift 4s steps(1) infinite -0.4s; background: rgba(244, 143, 177, 0.04); }

	@keyframes scanShift {
		0%, 30%, 35%, 65%, 70%, 100% { transform: translateX(0); opacity: 0.3; }
		31% { transform: translateX(8px) skewX(-1deg); opacity: 1; }
		32% { transform: translateX(-5px) skewX(0.5deg); opacity: 0.7; }
		34% { transform: translateX(0); opacity: 0.3; }
		66% { transform: translateX(-10px) skewX(1deg); opacity: 0.8; }
		67% { transform: translateX(6px); opacity: 1; }
		69% { transform: translateX(0); opacity: 0.3; }
	}

	/* ══════════════════════════════════════════════════
	   12. FILM NOISE (enhanced)
	   ══════════════════════════════════════════════════ */
	.fx-noise {
		position: absolute;
		inset: 0;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.25'/%3E%3C/svg%3E");
		background-size: 256px 256px;
		animation: noiseShift 0.12s steps(6) infinite;
		opacity: 0.8;
		transition: opacity 0.5s;
		mix-blend-mode: overlay;
	}
	.fx-noise.primary { opacity: 1; }

	@keyframes noiseShift {
		0% { background-position: 0 0; }
		16% { background-position: 128px 64px; }
		33% { background-position: 64px 192px; }
		50% { background-position: 192px 32px; }
		66% { background-position: 32px 128px; }
		83% { background-position: 160px 96px; }
		100% { background-position: 0 0; }
	}

	/* ══════════════════════════════════════════════════
	   13. LOVE PULSE (heartbeat)
	   ══════════════════════════════════════════════════ */
	.fx-love-pulse {
		position: absolute;
		inset: 0;
		opacity: 0.8;
		transition: opacity 0.5s;
		overflow: hidden;
	}
	.fx-love-pulse.primary { opacity: 1; }

	.love-ring {
		position: absolute;
		top: 50%; left: 50%;
		transform: translate(-50%, -50%);
		border-radius: 50%;
		border: 2px solid rgba(255, 51, 102, 0.3);
		mix-blend-mode: screen;
	}
	.love-ring.r1 { width: 100px; height: 100px; animation: loveBeat 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
	.love-ring.r2 { width: 100px; height: 100px; border-color: rgba(224, 64, 251, 0.25); animation: loveBeat 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite 0.15s; }
	.love-ring.r3 { width: 100px; height: 100px; border-color: rgba(244, 143, 177, 0.2); animation: loveBeat 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite 0.3s; }

	.love-glow {
		position: absolute;
		top: 50%; left: 50%;
		transform: translate(-50%, -50%);
		width: 200px; height: 200px;
		border-radius: 50%;
		background: radial-gradient(circle, rgba(255, 51, 102, 0.2) 0%, rgba(255, 51, 102, 0.08) 40%, transparent 70%);
		animation: loveGlow 1.8s ease-in-out infinite;
		mix-blend-mode: screen;
	}
	.love-particles {
		position: absolute;
		inset: 0;
		background-image:
			radial-gradient(1px 1px at 20% 30%, rgba(255, 51, 102, 0.5), transparent),
			radial-gradient(1.5px 1.5px at 80% 20%, rgba(224, 64, 251, 0.4), transparent),
			radial-gradient(1px 1px at 40% 70%, rgba(244, 143, 177, 0.45), transparent),
			radial-gradient(2px 2px at 65% 85%, rgba(255, 80, 120, 0.4), transparent),
			radial-gradient(1px 1px at 90% 60%, rgba(179, 136, 255, 0.35), transparent),
			radial-gradient(1.5px 1.5px at 10% 80%, rgba(255, 51, 102, 0.4), transparent);
		animation: particleFloat 6s ease-in-out infinite;
	}

	@keyframes loveBeat {
		0% { transform: translate(-50%, -50%) scale(1); opacity: 0.8; }
		15% { transform: translate(-50%, -50%) scale(2.5); opacity: 0.5; }
		25% { transform: translate(-50%, -50%) scale(2.2); opacity: 0.4; }
		35% { transform: translate(-50%, -50%) scale(4); opacity: 0.15; }
		60%, 100% { transform: translate(-50%, -50%) scale(6); opacity: 0; }
	}
	@keyframes loveGlow {
		0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; }
		15% { transform: translate(-50%, -50%) scale(1.4); opacity: 1; }
		35% { transform: translate(-50%, -50%) scale(1.5); opacity: 0.9; }
		60% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
	}
	@keyframes particleFloat {
		0%, 100% { transform: translateY(0); opacity: 0.6; }
		25% { transform: translateY(-10px); opacity: 1; }
		50% { transform: translateY(5px); opacity: 0.3; }
		75% { transform: translateY(-5px); opacity: 0.8; }
	}

	/* ══════════════════════════════════════════════════
	   14. CHROMATIC ABERRATION
	   ══════════════════════════════════════════════════ */
	.fx-chromatic {
		position: absolute;
		inset: 0;
		opacity: 0.8;
		transition: opacity 0.5s;
		animation: chromaticPulse 5s ease-in-out infinite;
		mix-blend-mode: screen;
	}
	.fx-chromatic.primary { opacity: 1; }

	@keyframes chromaticPulse {
		0%, 100% { box-shadow: inset 6px 0 25px rgba(255, 51, 102, 0.3), inset -6px 0 25px rgba(224, 64, 251, 0.3); }
		25% { box-shadow: inset 12px 3px 40px rgba(255, 64, 129, 0.45), inset -12px -3px 40px rgba(179, 136, 255, 0.45); }
		50% { box-shadow: inset 4px -2px 18px rgba(244, 143, 177, 0.2), inset -4px 2px 18px rgba(234, 128, 252, 0.2); }
		75% { box-shadow: inset 14px 0 35px rgba(245, 0, 87, 0.4), inset -14px 0 35px rgba(213, 0, 249, 0.4); }
	}

	/* ══════════════════════════════════════════════════
	   15. PIXEL RAIN — falling digital columns
	   ══════════════════════════════════════════════════ */
	.fx-pixel-rain {
		position: absolute;
		inset: 0;
		opacity: 0.7;
		transition: opacity 0.5s;
		overflow: hidden;
	}
	.fx-pixel-rain.primary { opacity: 1; }

	.rain-col {
		position: absolute;
		top: -100%;
		width: 2px;
		height: 30%;
		mix-blend-mode: screen;
	}
	.rain-col.c1 { left: 8%; background: linear-gradient(to bottom, transparent, rgba(255, 51, 102, 0.4), transparent); animation: rainFall 3s linear infinite; }
	.rain-col.c2 { left: 20%; background: linear-gradient(to bottom, transparent, rgba(224, 64, 251, 0.35), transparent); animation: rainFall 2.5s linear infinite -0.4s; height: 25%; }
	.rain-col.c3 { left: 35%; background: linear-gradient(to bottom, transparent, rgba(179, 136, 255, 0.3), transparent); animation: rainFall 3.5s linear infinite -1.2s; height: 35%; }
	.rain-col.c4 { left: 48%; background: linear-gradient(to bottom, transparent, rgba(255, 80, 120, 0.35), transparent); animation: rainFall 2.8s linear infinite -0.8s; }
	.rain-col.c5 { left: 62%; background: linear-gradient(to bottom, transparent, rgba(244, 143, 177, 0.3), transparent); animation: rainFall 3.2s linear infinite -1.8s; height: 20%; }
	.rain-col.c6 { left: 75%; background: linear-gradient(to bottom, transparent, rgba(255, 51, 102, 0.35), transparent); animation: rainFall 2.6s linear infinite -2.2s; height: 28%; }
	.rain-col.c7 { left: 85%; background: linear-gradient(to bottom, transparent, rgba(224, 64, 251, 0.3), transparent); animation: rainFall 3.8s linear infinite -0.6s; height: 32%; }
	.rain-col.c8 { left: 93%; background: linear-gradient(to bottom, transparent, rgba(179, 136, 255, 0.35), transparent); animation: rainFall 2.9s linear infinite -1.5s; }

	@keyframes rainFall {
		0% { transform: translateY(0); }
		100% { transform: translateY(calc(100vh + 100%)); }
	}

	/* ══════════════════════════════════════════════════
	   VALENTINE AMBIENT (always on)
	   ══════════════════════════════════════════════════ */
	.fx-valentine {
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at 50% 40%, rgba(255, 51, 102, 0.12) 0%, rgba(224, 64, 251, 0.06) 40%, transparent 70%);
		animation: valentinePulse 4s ease-in-out infinite;
		mix-blend-mode: screen;
	}
	@keyframes valentinePulse {
		0%, 100% { opacity: 0.6; transform: scale(1); }
		50% { opacity: 1; transform: scale(1.05); }
	}
</style>