export type BackgroundMode = 'video-blur';

export type VisualEffect = 'vhs-glitch' | 'chromatic' | 'crt-scanlines' | 'noise-grain' | 'pixel-drift' | 'heat-wave' | 'prism-split' | 'love-pulse';

const effects: VisualEffect[] = ['vhs-glitch', 'chromatic', 'crt-scanlines', 'noise-grain', 'pixel-drift', 'heat-wave', 'prism-split', 'love-pulse'];

// Valentine's / romantic color palettes — pinks, reds, warm tones
const palettes = [
	{ shell: '#2d0a1e', label: '#ff3366', accents: ['#ff3366', '#ff6b9d', '#c2185b'] as [string, string, string] },
	{ shell: '#1e0a2d', label: '#e040fb', accents: ['#e040fb', '#ce93d8', '#7b1fa2'] as [string, string, string] },
	{ shell: '#2d0e0e', label: '#ff5252', accents: ['#ff5252', '#ff8a80', '#b71c1c'] as [string, string, string] },
	{ shell: '#2d1424', label: '#f48fb1', accents: ['#f48fb1', '#f06292', '#ad1457'] as [string, string, string] },
	{ shell: '#1a0a2e', label: '#b388ff', accents: ['#b388ff', '#7c4dff', '#651fff'] as [string, string, string] },
	{ shell: '#2e1a1a', label: '#ef9a9a', accents: ['#ef9a9a', '#e57373', '#c62828'] as [string, string, string] },
	{ shell: '#1e0020', label: '#ea80fc', accents: ['#ea80fc', '#d500f9', '#aa00ff'] as [string, string, string] },
	{ shell: '#2d1626', label: '#ff4081', accents: ['#ff4081', '#ff80ab', '#f50057'] as [string, string, string] },
];

export interface VibeConfig {
	shellColor: string;
	labelColor: string;
	bgMode: BackgroundMode;
	bgSource: string | null;
	accentColors: [string, string] | [string, string, string];
	effect: VisualEffect;
}

export interface Track {
	youtubeId: string;
	title: string;
	artist: string;
	vibe: VibeConfig;
}

function t(youtubeId: string, title: string, artist: string, i: number): Track {
	const p = palettes[i % palettes.length];
	return {
		youtubeId, title, artist,
		vibe: {
			shellColor: p.shell, labelColor: p.label,
			bgMode: 'video-blur', bgSource: null,
			accentColors: p.accents,
			effect: effects[i % effects.length]
		}
	};
}

let i = 0;
export const tracks: Track[] = [
	// Original tracks
	t('6okxuiiHx2w', "Baby I'm Yours (feat. Irfane)", 'Breakbot', i++),
	t('jhQ4WVJwz7w', 'Tú', 'maye', i++),
	t('dKJfJMMsqX4', 'Face to Face', 'Daft Punk', i++),
	t('QHVp9xiUr9U', 'Cariño', 'The Marías', i++),
	t('YzKM5g_FwYU', "I Don't Know You", 'The Marías', i++),
	t('MkloKqdbJWo', 'La Mujer Que Bota Fuego', 'Manuel Medrano', i++),
	t('mT7_qIFBa3Y', 'Bailar Contigo', 'Monsieur Periné', i++),
	t('JvoWPjF_C5g', 'Amor, Amor de Mis Amores', 'Natalia y Ximena', i++),
	t('Grq_h8S_UlE', 'Azul', 'Zoé', i++),
	t('SXcFYnHSG08', 'Locos', 'León Larregui', i++),
	t('Mcj75l2gJcY', 'Brillas', 'León Larregui', i++),
	t('PaoCQHwTPg4', 'Fuentes De Ortiz', 'Ed Maverick', i++),
	t('sDMxQF18yvA', 'Chachachá', 'Jósean Log', i++),
	t('zLX_GcXt2pI', 'Bajo El Agua', 'Manuel Medrano', i++),
	t('K3m0ciJFVBQ', 'Si Pudiera', 'Manuel Medrano', i++),
	t('KbtTp762h6o', 'Quisiera Saber', 'Los Daniels', i++),
	t('4kSuJwYoxkw', 'Quiero Ver', 'Café Tacvba', i++),
	t('xdfik2FRhck', 'Compartir', 'Carla Morrison', i++),
	t('_ruEj-XK1lA', 'Disfruto', 'Carla Morrison', i++),
	t('7h2ryr_uUEs', 'Labios Rotos', 'Zoé', i++),
	t('KNuLjO1nVik', 'My Mind', 'Korja', i++),
	t('4hdKXr8wGrk', 'Crystal Dolphin', 'engelwood', i++),
	t('QNYT9wVwQ8A', 'Stay With Me', 'Miki Matsubara', i++),
	t('T_lC2O1oIew', 'Plastic Love', 'Mariya Takeuchi', i++),
	t('zWjXipKSjdg', 'Nada Valgo Sin Tu Amor', 'Juanes', i++),
	t('lo-P-3m0-cU', 'Feels Right (ft. Duñe)', 'Darius', i++),
	t('r0bS-YnLf4s', 'Crave You', 'Flight Facilities', i++),
	t('IdTtE559yzg', 'Falling In Love', 'Surface', i++),
	t('zSOUNeiTkiE', 'I Just Gotta Have You', 'Kashif', i++),
	t('1NPYZs4t4qw', "There's Talk", 'The Gene Dunlap Band', i++),
	t('p985VoXNuqM', 'Class Style', 'Linda Lewis', i++),
	t('Og8vqfq4SFY', 'Love Lights', 'Conway & Temple', i++),
	t('ShiKVmNnp9w', 'Fantasy', 'Breakbot', i++),
	t('n_eB8oPIaIE', 'Be Mine Tonight', 'Breakbot', i++),
	t('NmirI1q7iqs', 'Mystery', 'Breakbot', i++),

	// New batch
	t('T1s0FoIe-2Y', 'Young Girl', 'Midnight Generation', i++),
	t('tR2RyXSQhnA', 'Together', 'Disclosure', i++),
	t('8x-M7AkTvrQ', 'You & Me', 'Disclosure', i++),
	t('BS46C2z5lVE', 'My Love', 'Route 94', i++),
	t('8B93tgRxMuE', 'Ready For Your Love', 'Gorgon City', i++),
	t('W_vM8ePGuRM', 'You & Me (Flume Remix)', 'Disclosure', i++),
	t('b_KfnGBtVeA', 'Magnets', 'Disclosure', i++),
	t('MLtQVV6NhBE', 'Moog For Love', 'Disclosure', i++),
	t('2OooRsERqyY', 'Be Your Girl (Kaytranada Remix)', 'Kaytranada', i++),
	t('5H4ekRWiW6U', 'Toi Et Moi', 'Paradis', i++),
	t('hh1WeQxfCX0', 'Can I Call You Tonight?', 'Dayglow', i++),
	t('IqYgNiZdfh4', 'Money', 'The Drums', i++),
	t('sFrNsSnk8GM', 'The Look', 'Metronomy', i++),
	t('9PnOG67flRA', 'The Bay', 'Metronomy', i++),
	t('KVYup3Qwh8Q', 'Come A Little Closer', 'Cage The Elephant', i++),
	t('GuPGZZgNFsU', 'Polish Girl', 'Neon Indian', i++),
	t('ub36ffWAqgQ', 'If I Ever Feel Better', 'Phoenix', i++),
	t('ma9I9VBKPiw', 'Fluorescent Adolescent', 'Arctic Monkeys', i++),
	t('LIQz6zZi7R0', 'Cornerstone', 'Arctic Monkeys', i++),
	t('a5uQMwRMHcs', 'Instant Crush', 'Daft Punk', i++),
	t('H5v3kku4y6Q', 'As It Was', 'Harry Styles', i++),
	t('LMrRNEEVyFM', 'Fuma', 'Technicolor Fabrics ft. Siddhartha', i++),
	t('bn_p95HbHoQ', 'Telepatía', 'Kali Uchis', i++),
	t('-pDGNa02Xuw', 'Dangerous (Oliver Remix)', 'Big Data', i++),
	t('DkeiKbqa02g', 'One Kiss', 'Calvin Harris & Dua Lipa', i++),
	t('mMfxI3r_LyA', 'Lady', 'Modjo', i++),
	t('RnGCoQe-hzU', 'Holding On', 'Julio Bashmore', i++),
	t('G-1HNnxb0WE', 'Garden', 'Totally Enormous Extinct Dinosaurs', i++),
	t('2wttcQKlI9I', 'Your Love', 'Totally Enormous Extinct Dinosaurs', i++),
	t('N-1wkmJ4oRk', 'Globos', 'Technicolor Fabrics', i++),
	t('1T_vUlvCglA', 'La Magia', 'Little Jesus', i++),
	t('edFzkdKwatM', 'Químicos', 'Little Jesus', i++),
	t('ftz8LAl1Jvo', 'Tiernos', 'Technicolor Fabrics', i++),
	t('VWqWUctfHa4', 'Te Miro Para Ver Si Me Ves Mirarte', 'Surfistas Del Sistema', i++),
	t('P1-891_aOKY', 'Como Tú', 'León Larregui', i++),
	t('pj2ntDiXJCk', 'Eres para Mí', 'Julieta Venegas', i++),
	t('bUJLdaxJlD8', 'Devuélveme a Mi Chica', 'Hombres G', i++),
	t('98Akpf1ph2o', 'Eres', 'Café Tacvba', i++),
	t('M0YKOq_lWSQ', 'Acurrucar', 'Ed Maverick', i++),
	t('D0f0awOuz1k', 'Si No Vas a Ser Tú', 'Young Tender', i++),
	t('CS4PncBFt6o', 'Love', 'La Garfield', i++),
	t('LCcM_DtDH4I', 'Amiga', 'Comisario Pantera', i++),
	t('H08YWE4CIFQ', 'Overdose', 'natori', i++),
];
