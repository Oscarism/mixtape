<script lang="ts">
	import { T, useTask } from '@threlte/core';
	import { useGltf } from '@threlte/extras';
	import {
		MeshStandardMaterial,
		MeshPhysicalMaterial,
		Color,
		TextureLoader,
		SRGBColorSpace,
		Vector3,
		Box3,
		PerspectiveCamera
	} from 'three';
	import type { Mesh, Group, Texture } from 'three';
	import type { VisualEffect } from '$lib/data/tracks';

	interface Props {
		shellColor?: string;
		labelColor?: string;
		playing?: boolean;
		isTransitioning?: boolean;
		trackTitle?: string;
		trackArtist?: string;
		mouseX?: number;
		mouseY?: number;
		visualFx?: VisualEffect;
	}

	let {
		shellColor = '#1a1a2e',
		labelColor = '#e94560',
		playing = false,
		isTransitioning = false,
		trackTitle = '',
		trackArtist = '',
		mouseX = 0,
		mouseY = 0,
		visualFx = 'vhs-glitch' as VisualEffect
	}: Props = $props();

	const gltf = useGltf('/assets/cassette.glb');

	// Animation state
	let leftReelRotation = $state(0);
	let rightReelRotation = $state(0);
	let floatOffset = $state(0);
	let flipRotation = $state(0);
	let flipAnimating = $state(false);
	let leftReelSpeed = $state(2);
	let rightReelSpeed = $state(1.2);
	let playTime = $state(0);
	let labelTexture = $state<Texture | null>(null);
	let modelScale = $state(1);
	let modelOffset = $state(new Vector3(0, 0, 0));
	let emissivePulse = $state(0);

	// Smoothed hover tilt
	let smoothMouseX = $state(0);
	let smoothMouseY = $state(0);

	// Load static label image once
	const loader = new TextureLoader();
	loader.load('/assets/label.png', (tex) => {
		tex.colorSpace = SRGBColorSpace;
		tex.needsUpdate = true;
		labelTexture = tex;
	});

	// Trigger flip animation on transition
	$effect(() => {
		if (isTransitioning) {
			flipAnimating = true;
			playTime = 0;
			leftReelSpeed = 2;
			rightReelSpeed = 1.2;
		}
	});

	// Main animation loop
	useTask((delta) => {
		// Gentle float
		floatOffset = Math.sin(Date.now() * 0.001) * 0.06;

		// Smooth mouse follow (lerp)
		smoothMouseX += (mouseX - smoothMouseX) * Math.min(delta * 5, 1);
		smoothMouseY += (mouseY - smoothMouseY) * Math.min(delta * 5, 1);

		// Emissive pulse for effects
		emissivePulse = (Math.sin(Date.now() * 0.003) + 1) * 0.5; // 0..1

		// Flip animation during transition
		if (flipAnimating) {
			flipRotation += delta * 6;
			if (flipRotation >= Math.PI * 2) {
				flipRotation = 0;
				flipAnimating = false;
			}
		}

		// Reel rotation when playing
		if (playing && !flipAnimating) {
			playTime += delta;
			const progress = Math.min(playTime / 180, 1);
			leftReelSpeed = 2.5 - progress * 1.2;
			rightReelSpeed = 1.2 + progress * 1.2;
			leftReelRotation += delta * leftReelSpeed;
			rightReelRotation += delta * rightReelSpeed;
		}
	});

	// Compute & log model on first load
	$effect(() => {
		const model = $gltf;
		if (!model) return;

		const scene = model.scene;

		// Log mesh names once for debugging
		console.log('=== GLB Model Structure ===');
		scene.traverse((child) => {
			const mesh = child as Mesh;
			console.log(`  ${child.type}: "${child.name}"`);
			if (mesh.isMesh) {
				const matName = Array.isArray(mesh.material)
					? mesh.material.map((m) => m.name || m.type).join(', ')
					: (mesh.material as MeshStandardMaterial).name || (mesh.material as MeshStandardMaterial).type;
				console.log(`    → material: ${matName}`);
			}
		});

		// Compute bounding box and auto-scale
		const box = new Box3().setFromObject(scene);
		const size = box.getSize(new Vector3());
		const center = box.getCenter(new Vector3());
		console.log(`  Size: ${size.x.toFixed(2)} x ${size.y.toFixed(2)} x ${size.z.toFixed(2)}`);

		const maxDim = Math.max(size.x, size.y, size.z);
		if (maxDim > 0) {
			modelScale = 3 / maxDim;
		}
		modelOffset = center.multiplyScalar(-1);
	});

	// Get emissive color based on effect type — Valentine's pinks/reds
	function getEmissiveForEffect(fx: VisualEffect, accent: string, pulse: number): Color {
		const intensity = playing ? pulse * 0.5 : pulse * 0.12;
		switch (fx) {
			case 'vhs-glitch':
				// Hot pink / magenta alternating
				return new Color(pulse > 0.5 ? '#ff3366' : '#e040fb').multiplyScalar(intensity);
			case 'chromatic':
				// Rose / violet
				return new Color('#ff4081').lerp(new Color('#b388ff'), pulse).multiplyScalar(intensity);
			case 'crt-scanlines':
				// Warm coral glow
				return new Color('#ff6b6b').multiplyScalar(intensity * 0.8);
			case 'noise-grain':
				// Soft pink
				return new Color('#f48fb1').multiplyScalar(intensity * 0.7);
			default:
				return new Color(accent).multiplyScalar(intensity);
		}
	}

	// Apply materials — semi-transparent shell + per-track effects
	$effect(() => {
		const model = $gltf;
		if (!model) return;

		const emissiveColor = getEmissiveForEffect(visualFx, shellColor, emissivePulse);

		model.scene.traverse((child) => {
			const mesh = child as Mesh;
			if (!mesh.isMesh) return;

			const name = mesh.name.toLowerCase();

			if (name.includes('reel') || name.includes('spool') || name.includes('hub') || name.includes('wheel') || name.includes('spindle')) {
				// Reels: metallic chrome with emissive edge glow
				const mat = new MeshPhysicalMaterial({
					color: new Color('#888888'),
					metalness: 0.9,
					roughness: 0.15,
					emissive: emissiveColor,
					emissiveIntensity: 1.0,
					clearcoat: 0.5,
					clearcoatRoughness: 0.1
				});
				mesh.material = mat;
			} else if (name.includes('label') || name.includes('sticker') || name.includes('decal') || name.includes('front')) {
				// Label: texture with subtle emission when playing
				if (labelTexture) {
					mesh.material = new MeshStandardMaterial({
						map: labelTexture,
						transparent: true,
						alphaTest: 0.1,
						roughness: 0.5,
						metalness: 0.0,
						emissive: playing ? emissiveColor : new Color('#000000'),
						emissiveIntensity: 0.5
					});
				}
			} else if (name.includes('window') || name.includes('glass') || name.includes('transparent') || name.includes('clear')) {
				// Window: very transparent
				mesh.material = new MeshPhysicalMaterial({
					color: new Color('#ffffff'),
					transparent: true,
					opacity: 0.15,
					roughness: 0.05,
					metalness: 0.0,
					transmission: 0.9,
					thickness: 0.5,
					clearcoat: 1.0
				});
			} else {
				// Shell: solid opaque with per-track emissive glow
				mesh.material = new MeshStandardMaterial({
					color: new Color(shellColor),
					roughness: 0.35,
					metalness: 0.1,
					emissive: emissiveColor,
					emissiveIntensity: 1.0
				});
			}
		});
	});

	// Find and animate reel meshes
	function animateReels(scene: Group, lRot: number, rRot: number) {
		let foundLeft = false;
		let foundRight = false;

		scene.traverse((child) => {
			const mesh = child as Mesh;
			if (!mesh.isMesh) return;
			const name = child.name.toLowerCase();

			if (name.includes('reel') || name.includes('spool') || name.includes('hub') || name.includes('wheel') || name.includes('spindle')) {
				if (
					!foundLeft &&
					(name.includes('left') ||
						name.includes('l_') ||
						name.includes('_l') ||
						child.position.x < 0)
				) {
					mesh.rotation.z = lRot;
					foundLeft = true;
				} else if (!foundRight) {
					mesh.rotation.z = rRot;
					foundRight = true;
				}
			}
		});
	}

	// Apply reel rotation reactively
	$effect(() => {
		const model = $gltf;
		if (model) {
			animateReels(model.scene, leftReelRotation, rightReelRotation);
		}
	});

	// Camera setup callback
	function setupCamera(cam: PerspectiveCamera) {
		cam.lookAt(0, 0, 0);
	}
</script>

<!-- Camera: elevated to look DOWN at the tape label clearly -->
<T.PerspectiveCamera
	makeDefault
	position={[0, 5, 4]}
	fov={35}
	oncreate={(ref) => { setupCamera(ref); }}
/>

<!-- Lighting -->
<T.AmbientLight intensity={0.9} />
<T.DirectionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
<T.DirectionalLight position={[-3, 6, -2]} intensity={0.5} color="#88aaff" />
<T.PointLight position={[0, 4, 3]} intensity={0.8} color="#ffffff" />
<!-- Rim light from below to show off semi-transparency -->
<T.PointLight position={[0, -3, 2]} intensity={0.4} color="#4488ff" />

<!-- Model -->
{#if $gltf}
	<T.Group
		position.x={modelOffset.x * modelScale}
		position.y={modelOffset.y * modelScale + floatOffset}
		position.z={modelOffset.z * modelScale}
		rotation.y={flipRotation + smoothMouseX * 0.2}
		rotation.x={smoothMouseY * 0.1}
		scale={modelScale}
	>
		<T is={$gltf.scene} />
	</T.Group>
{:else}
	<!-- Loading placeholder -->
	<T.Mesh position={[0, 0, 0]}>
		<T.BoxGeometry args={[2, 0.3, 1.2]} />
		<T.MeshStandardMaterial color="#333" transparent opacity={0.5} />
	</T.Mesh>
{/if}
