<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Icon from '#lib/Icon.svelte';
	import { reveal } from '#lib/reveal';
	import { STYLES, STYLE_ORDER, type StyleKey } from '#lib/data';
	import { track } from '#lib/analytics';
	import { getLastLead } from '#lib/storage';

	let lastLead = $state<{ gaya: string; when: string } | null>(null);
	let heroCta: HTMLElement;
	let showSticky = $state(false);

	/* Demo kuis yang berjalan sendiri di kartu hero. */
	const DEMO: {
		n: number;
		question: string;
		options: string[];
		pick: number;
		style: StyleKey;
	}[] = [
		{
			n: 3,
			question: 'Saat menghafal, kamu biasanya…',
			options: [
				'Membaca ulang catatan dan memberi warna',
				'Mengucapkan dengan suara keras',
				'Berjalan mondar-mandir sambil menghafal'
			],
			pick: 0,
			style: 'visual'
		},
		{
			n: 5,
			question: 'Kalau tersesat di tempat baru, kamu…',
			options: [
				'Membuka peta dan melihat rutenya',
				'Bertanya arah ke orang sekitar',
				'Berjalan mencoba-coba sampai ketemu'
			],
			pick: 1,
			style: 'auditori'
		},
		{
			n: 7,
			question: 'Ujian besok, strategimu?',
			options: [
				'Membuat rangkuman visual atau mind map',
				'Berdiskusi atau menjelaskan ke teman',
				'Mengerjakan banyak latihan soal'
			],
			pick: 2,
			style: 'kinestetik'
		}
	];

	const TALLY = [
		{ visual: 4, auditori: 2, kinestetik: 3 },
		{ visual: 4, auditori: 4, kinestetik: 3 },
		{ visual: 4, auditori: 4, kinestetik: 5 }
	];

	let demoIndex = $state(0);
	let demoPicked = $state(false);
	const demo = $derived(DEMO[demoIndex]);
	const demoTally = $derived(TALLY[demoIndex]);
	const demoStyle = $derived(STYLES[demo.style]);

	const problems = [
		{
			icon: 'list' as const,
			title: 'Satu cara untuk semua pelajaran',
			text: 'Semua orang disuruh belajar dengan cara yang sama, padahal cara menyerap informasi tiap orang berbeda.'
		},
		{
			icon: 'clock' as const,
			title: 'Waktu belajar terasa lebih lama',
			text: 'Belajar dengan cara yang tidak cocok membuatmu membaca ulang berkali-kali tanpa benar-benar paham.'
		},
		{
			icon: 'chart' as const,
			title: 'Hasil tidak maksimal',
			text: 'Sudah berusaha keras, tetapi nilai dan pemahaman tidak naik. Bukan karena kamu kurang pintar.'
		}
	];

	const steps = [
		{
			number: '01',
			title: 'Jawab 8 pertanyaan',
			text: 'Pilih jawaban yang paling mendekati kebiasaan belajarmu. Tidak ada jawaban benar atau salah.'
		},
		{
			number: '02',
			title: 'Isi nama & email',
			text: 'Cukup dua kolom. Tanpa akun, tanpa kata sandi, tanpa biaya.'
		},
		{
			number: '03',
			title: 'Lihat hasil & tips',
			text: 'Gaya dominanmu, rincian skor, dan tips yang bisa langsung kamu coba hari ini.'
		}
	];

	function startQuiz() {
		track('ViewContent', {
			content_name: 'Kuis Gaya Belajar',
			content_category: 'kuis',
			content_type: 'product'
		});
		goto('/kuis');
	}

	onMount(() => {
		const lead = getLastLead();
		if (lead) {
			const days = Math.floor((Date.now() - new Date(lead.created_at).getTime()) / 86_400_000);
			lastLead = {
				gaya: lead.gaya_dominan,
				when: days <= 0 ? 'hari ini' : days === 1 ? 'kemarin' : `${days} hari lalu`
			};
		}

		const timers: ReturnType<typeof setTimeout>[] = [];
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (reduceMotion) {
			demoPicked = true;
		} else {
			const cycle = () => {
				demoPicked = false;
				timers.push(setTimeout(() => (demoPicked = true), 1150));
				timers.push(
					setTimeout(() => {
						demoIndex = (demoIndex + 1) % DEMO.length;
						cycle();
					}, 3900)
				);
			};
			cycle();
		}

		let observer: IntersectionObserver | undefined;
		if (!heroCta || typeof IntersectionObserver === 'undefined') {
			showSticky = true;
		} else {
			observer = new IntersectionObserver(
				([entry]) => {
					showSticky = !entry.isIntersecting;
				},
				{ threshold: 0.4 }
			);
			observer.observe(heroCta);
		}

		return () => {
			observer?.disconnect();
			timers.forEach(clearTimeout);
		};
	});
</script>

<svelte:head>
	<title>BelajarPas — Kenali Gaya Belajarmu dalam 2 Menit</title>
	<meta
		name="description"
		content="Kuis gaya belajar gratis untuk siswa SMA dan mahasiswa. 8 pertanyaan, hasil visual, auditori, atau kinestetik, plus tips belajar yang cocok."
	/>
</svelte:head>

<div class="page">
	<!-- ============ NAV ============ -->
	<header class="nav" aria-label="Navigasi utama">
		<a class="brand" href="/" aria-label="BelajarPas, ke halaman utama">
			<span class="brand-mark" aria-hidden="true">
				<span></span>
			</span>
			<span class="brand-name">BelajarPas</span>
		</a>
		<nav class="nav-links">
			<a href="#masalah">Masalah</a>
			<a href="#cara-kerja">Cara kerja</a>
			<a href="#gaya">Gaya belajar</a>
			<a href="/riwayat">Riwayat</a>
		</nav>
		<a class="nav-riwayat" href="/riwayat">Riwayat</a>
		<button class="nav-cta" onclick={startQuiz}>
			Mulai kuis
			<span class="nav-dot"><Icon name="arrow-right" size={16} /></span>
		</button>
	</header>

	<main>
		<!-- ============ HERO ============ -->
		<section class="hero">
			<div class="glow glow-a" aria-hidden="true"></div>
			<div class="glow glow-b" aria-hidden="true"></div>
			<div class="wrap hero-grid">
				<div class="hero-copy">
					<p class="eyebrow on-dark">Tes gaya belajar · gratis</p>
					<h1>
						Kenali <em>gaya belajarmu</em> dalam 2 menit.
					</h1>
					<p class="hero-sub">
						Jawab 8 pertanyaan singkat, isi nama dan email, lalu lihat apakah kamu tipe
						<strong>visual</strong>, <strong>auditori</strong>, atau <strong>kinestetik</strong> — lengkap
						dengan tips belajar yang cocok untukmu.
					</p>

					<div class="hero-actions">
						<button class="btn btn--lime" onclick={startQuiz} bind:this={heroCta}>
							Mulai kuis gratis
							<span class="dot"><Icon name="arrow-right" size={18} /></span>
						</button>
						<a class="text-link" href="#gaya">
							Lihat 3 gaya belajar
							<Icon name="arrow-up-right" size={16} />
						</a>
					</div>

					<ul class="hero-meta">
						<li><Icon name="list" size={18} /> 8 pertanyaan</li>
						<li><Icon name="clock" size={18} /> ± 2 menit</li>
						<li><Icon name="lock" size={18} /> Tanpa akun</li>
					</ul>
				</div>

				<div class="hero-visual" aria-hidden="true">
					<div class="orbit"></div>
					<div class="spark spark-a"></div>
					<div class="spark spark-b"></div>
					<div class="spark spark-c"></div>

					<div class="mock-shell">
						<div class="mock">
							<div class="mock-top">
								<span class="mock-label">Soal {demo.n} dari 8</span>
								<span class="mock-tag">
									<span class="live-dot"></span> Kuis
								</span>
							</div>
							<div class="mock-bars">
								{#each Array(8) as _, i}
									<span class:f={i < demo.n - 1} class:active={i === demo.n - 1}></span>
								{/each}
							</div>

							{#key demoIndex}
								<div class="mock-body">
									<p class="mock-q">{demo.question}</p>
									<div class="mock-options">
										{#each demo.options as option, i}
											<div class="mopt" class:picked={demoPicked && i === demo.pick}>
												<span class="mletter">
													{#if demoPicked && i === demo.pick}
														<Icon name="check" size={13} stroke={2} />
													{:else}
														{String.fromCharCode(65 + i)}
													{/if}
												</span>
												<span>{option}</span>
											</div>
										{/each}
									</div>
								</div>
							{/key}
						</div>
					</div>

					<div class="float-score">
						<div class="fs-head"><span>Skor sementara</span><strong>{demo.n}/8</strong></div>
						{#each STYLE_ORDER as key}
							<div class="fs-row">
								<span class="fs-name">{STYLES[key].name}</span>
								<span class="fs-track">
									<span
										style={`width:${(demoTally[key] / 8) * 100}%; background:${STYLES[key].color}`}
									></span>
								</span>
								<span class="fs-num">{demoTally[key]}</span>
							</div>
						{/each}
					</div>

					<div class="float-chip">
						<span class="fc-icon" style={`background:${demoStyle.color}`}>
							<Icon name={demoStyle.icon} size={16} />
						</span>
						<span>Gaya dominan<strong>{demoStyle.name}</strong></span>
					</div>
				</div>
			</div>
		</section>

		<!-- ============ MASALAH ============ -->
		<section class="section" id="masalah">
			<div class="wrap split">
				<div class="split-head" use:reveal>
					<p class="eyebrow">Masalahnya</p>
					<h2>Belajar dengan satu cara untuk semua mata pelajaran itu melelahkan.</h2>
					<p class="lead">
						Setiap orang menyerap informasi dengan cara berbeda. Ketika cara belajarmu tidak cocok,
						waktu habis dan hasilnya tetap datar.
					</p>
				</div>

				<ul class="problem-list">
					{#each problems as problem, i}
						<li class="problem" use:reveal={{ delay: i * 90 }}>
							<span class="problem-icon"><Icon name={problem.icon} size={20} /></span>
							<div>
								<h3>{problem.title}</h3>
								<p>{problem.text}</p>
							</div>
						</li>
					{/each}
				</ul>
			</div>
		</section>

		<!-- ============ MANFAAT (BENTO) ============ -->
		<section class="section section--tint">
			<div class="wrap">
				<div class="section-head" use:reveal>
					<div>
						<p class="eyebrow">Yang kamu dapat</p>
						<h2>Bukan tebak-tebakan. Ini cara belajar yang bisa kamu pakai.</h2>
					</div>
					<p class="section-note">
						Semua gratis dan selesai dalam satu kali duduk. Tanpa akun, tanpa aplikasi tambahan.
					</p>
				</div>

				<div class="bento">
					<article class="bento-card bento-card--lg" use:reveal>
						<div class="bento-top">
							<span class="bento-icon"><Icon name="bulb" size={22} /></span>
							<span class="bento-tag">Paling penting</span>
						</div>
						<h3>Tahu gaya belajarmu dengan cepat</h3>
						<p>
							Delapan pertanyaan singkat memetakan kebiasaanmu, lalu skor tiga gaya ditampilkan
							dengan jelas. Kalau skormu seri, kami tampilkan gaya kombinasi.
						</p>
						<div class="mini-bars" aria-hidden="true">
							<div class="mini-bar">
								<span class="mb-name">Visual</span>
								<span class="mb-track"><span style="width:88%; background: var(--violet)"></span></span>
								<span class="mb-val">7</span>
							</div>
							<div class="mini-bar">
								<span class="mb-name">Auditori</span>
								<span class="mb-track"><span style="width:50%; background: var(--coral)"></span></span>
								<span class="mb-val">4</span>
							</div>
							<div class="mini-bar">
								<span class="mb-name">Kinestetik</span>
								<span class="mb-track"><span style="width:63%; background: var(--forest)"></span></span>
								<span class="mb-val">5</span>
							</div>
						</div>
					</article>

					<article class="bento-card" use:reveal={{ delay: 90 }}>
						<span class="bento-icon"><Icon name="list" size={22} /></span>
						<h3>5 tips yang konkret</h3>
						<p>Bukan saran umum. Langkah kecil yang bisa langsung dicoba di kelas atau di rumah.</p>
					</article>

					<article class="bento-card" use:reveal={{ delay: 150 }}>
						<span class="bento-icon"><Icon name="shield" size={22} /></span>
						<h3>Tanpa membuat akun</h3>
						<p>Cukup nama dan email. Tidak ada kata sandi yang harus kamu ingat.</p>
					</article>

					<article class="bento-card bento-card--wide" use:reveal={{ delay: 210 }}>
						<div>
							<span class="bento-icon"><Icon name="smartphone" size={22} /></span>
							<h3>Nyaman di mana saja</h3>
							<p>BelajarPas di mana aja, kapan aja enak & nyaman untuk digunakan.</p>
						</div>
						<div class="phone-figure" aria-hidden="true">
							<div class="phone-bar"><span></span><span></span><span></span><span></span></div>
							<div class="phone-line w1"></div>
							<div class="phone-line w2"></div>
							<div class="phone-opt"><span></span></div>
							<div class="phone-opt"><span></span></div>
						</div>
					</article>
				</div>
			</div>
		</section>

		<!-- ============ CARA KERJA ============ -->
		<section class="how" id="cara-kerja">
			<div class="glow glow-c" aria-hidden="true"></div>
			<div class="wrap">
				<div class="section-head section-head--dark" use:reveal>
					<div>
						<p class="eyebrow on-dark">Cara kerja</p>
						<h2>Tiga langkah. Selesai sebelum kopimu dingin.</h2>
					</div>
				</div>

				<ol class="steps">
					{#each steps as step, i}
						<li class="step" use:reveal={{ delay: i * 120 }}>
							<span class="step-num">{step.number}</span>
							<h3>{step.title}</h3>
							<p>{step.text}</p>
						</li>
					{/each}
				</ol>

				<div class="how-cta" use:reveal>
					<p>Sudah siap tahu caramu belajar paling efektif?</p>
					<button class="btn btn--lime" onclick={startQuiz}>
						Mulai kuis gratis
						<span class="dot"><Icon name="arrow-right" size={18} /></span>
					</button>
				</div>
			</div>
		</section>

		<!-- ============ TIGA GAYA ============ -->
		<section class="section" id="gaya">
			<div class="wrap">
				<div class="section-head" use:reveal>
					<div>
						<p class="eyebrow">Tiga gaya belajar</p>
						<h2>Kamu paling nyaman yang mana?</h2>
					</div>
					<p class="section-note">
						Kebanyakan orang punya satu gaya dominan. Sisa skornya tetap dihitung, jadi hasilmu tidak
						hitam-putih.
					</p>
				</div>

				<div class="styles">
					{#each STYLE_ORDER as key, i}
						{@const style = STYLES[key]}
						<article
							class="style-card"
							style={`--accent:${style.color}; --tint:${style.tint}`}
							use:reveal={{ delay: i * 100 }}
						>
							<div class="style-icon"><Icon name={style.icon} size={26} /></div>
							<h3>{style.name}</h3>
							<p class="style-tagline">{style.tagline}</p>
							<p class="style-desc">{style.short}</p>
							<ul class="chips">
								{#each style.examples as example}
									<li>{example}</li>
								{/each}
							</ul>
						</article>
					{/each}
				</div>
			</div>
		</section>

		<!-- ============ CTA PENUTUP ============ -->
		<section class="section">
			<div class="wrap">
				<div class="final" use:reveal>
					<div class="final-copy">
						<p class="eyebrow">Gratis · tanpa akun</p>
						<h2>Belajar lebih pas, mulai malam ini.</h2>
						<p>
							Dua menit sekarang bisa menghemat berjam-jam belajar dengan cara yang tidak cocok
							untukmu.
						</p>
						{#if lastLead}
							<p class="last-result">
								Hasil terakhirmu: <strong>{lastLead.gaya}</strong> ({lastLead.when}).
								<a class="last-link" href="/riwayat">
									Lihat riwayat
									<Icon name="arrow-right" size={14} />
								</a>
							</p>
						{/if}
					</div>
					<div class="final-action">
						<button class="btn" onclick={startQuiz}>
							Mulai kuis gratis
							<span class="dot"><Icon name="arrow-right" size={18} /></span>
						</button>
						<p class="final-note"><Icon name="lock" size={14} /> Hasilmu disimpan di perangkat ini.</p>
					</div>
				</div>
			</div>
		</section>
	</main>

	<!-- ============ FOOTER ============ -->
	<footer class="footer">
		<div class="wrap footer-inner">
			<div class="footer-brand">
				<span class="brand-mark" aria-hidden="true"><span></span></span>
				<div>
					<p class="footer-name">BelajarPas</p>
					<p class="footer-tag">Kuis gaya belajar untuk siswa & mahasiswa.</p>
				</div>
			</div>
			<nav class="footer-links" aria-label="Tautan lain">
				<a href="/kuis">Mulai kuis</a>
				<a href="/riwayat">Riwayat hasil</a>
			</nav>
			<p class="footer-note">Dibuat untuk membantu cara belajarmu menjadi lebih baik.</p>
		</div>
	</footer>

	<!-- ============ STICKY CTA (MOBILE) ============ -->
	{#if showSticky}
		<div class="sticky-cta">
			<div class="sticky-inner">
				<span class="sticky-text">8 pertanyaan · ± 2 menit</span>
				<button class="btn btn--lime btn--sm" onclick={startQuiz}>
					Mulai kuis
					<span class="dot"><Icon name="arrow-right" size={16} /></span>
				</button>
			</div>
		</div>
	{/if}
</div>

<style>
	.page {
		position: relative;
		overflow: clip;
	}

	/* Jangan biarkan judul seksi tertutup navigasi tetap. */
	#masalah,
	#cara-kerja,
	#gaya {
		scroll-margin-top: 104px;
	}

	/* ---------- Nav ---------- */
	.nav {
		position: fixed;
		top: 18px;
		left: 50%;
		transform: translateX(-50%);
		z-index: 40;
		display: flex;
		align-items: center;
		gap: 1.4rem;
		width: min(1180px, calc(100% - 2.6rem));
		padding: 0.45rem 0.45rem 0.45rem 1rem;
		border-radius: 999px;
		background: rgba(255, 253, 247, 0.72);
		border: 1px solid rgba(20, 17, 16, 0.08);
		backdrop-filter: blur(18px) saturate(1.4);
		-webkit-backdrop-filter: blur(18px) saturate(1.4);
		box-shadow: 0 20px 40px -32px rgba(20, 17, 16, 0.65);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		margin-right: auto;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.brand-mark {
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border-radius: 10px;
		background: var(--ink);
	}

	.brand-mark span {
		width: 9px;
		height: 9px;
		border-radius: 999px;
		background: var(--lime);
		box-shadow: 0 0 0 3px rgba(216, 245, 107, 0.22);
	}

	.brand-name {
		font-family: var(--font-display);
		font-size: 1.12rem;
		font-weight: 600;
	}

	.nav-links {
		display: flex;
		gap: 1.4rem;
		font-size: 0.86rem;
		font-weight: 500;
		color: var(--ink-soft);
	}

	.nav-links a {
		transition: color 0.3s var(--ease);
	}

	.nav-links a:hover {
		color: var(--ink);
	}

	.nav-riwayat {
		display: none;
		padding: 0.42rem 0.75rem;
		border-radius: 999px;
		border: 1px solid var(--line);
		background: rgba(255, 253, 247, 0.7);
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--ink-soft);
	}

	.nav-cta {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.35rem 0.4rem 0.35rem 0.95rem;
		border-radius: 999px;
		background: var(--ink);
		color: var(--paper-2);
		font-size: 0.85rem;
		font-weight: 600;
		transition:
			transform 0.5s var(--ease),
			background 0.4s var(--ease);
	}

	.nav-dot {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 999px;
		background: rgba(255, 253, 247, 0.16);
		transition: transform 0.5s var(--ease);
	}

	.nav-cta:hover {
		transform: translateY(-1px);
		background: #241f1c;
	}

	.nav-cta:hover .nav-dot {
		transform: translateX(2px);
	}

	/* ---------- Hero ---------- */
	.hero {
		position: relative;
		background: var(--ink);
		color: var(--paper-2);
		padding: clamp(7.5rem, 13vw, 10.5rem) 0 clamp(4rem, 7vw, 6.5rem);
		border-bottom-left-radius: 40px;
		border-bottom-right-radius: 40px;
		isolation: isolate;
		overflow: hidden;
	}

	.glow {
		position: absolute;
		border-radius: 50%;
		filter: blur(90px);
		pointer-events: none;
		z-index: -1;
	}

	.glow-a {
		width: 560px;
		height: 560px;
		top: -220px;
		left: -120px;
		background: rgba(216, 245, 107, 0.2);
	}

	.glow-b {
		width: 520px;
		height: 520px;
		right: -160px;
		bottom: -260px;
		background: rgba(76, 73, 232, 0.32);
	}

	.hero-grid {
		display: grid;
		grid-template-columns: 1.04fr 0.96fr;
		gap: clamp(2rem, 5vw, 4.5rem);
		align-items: center;
	}

	.hero h1 {
		margin-top: 1.4rem;
		font-size: clamp(2.6rem, 5.6vw, 4.5rem);
		font-weight: 500;
		letter-spacing: -0.035em;
		line-height: 0.98;
	}

	.hero h1 em {
		font-style: italic;
		color: var(--lime);
	}

	.hero-sub {
		margin-top: 1.5rem;
		max-width: 34rem;
		font-size: clamp(0.98rem, 1.15vw, 1.06rem);
		line-height: 1.7;
		color: rgba(255, 253, 247, 0.74);
	}

	.hero-sub strong {
		color: var(--paper-2);
		font-weight: 600;
	}

	.hero-actions {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 1.2rem 1.6rem;
		margin-top: 2rem;
	}

	.text-link {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.92rem;
		font-weight: 500;
		color: rgba(255, 253, 247, 0.8);
		border-bottom: 1px solid rgba(255, 253, 247, 0.24);
		padding-bottom: 2px;
		transition:
			color 0.3s var(--ease),
			border-color 0.3s var(--ease);
	}

	.text-link:hover {
		color: var(--paper-2);
		border-color: var(--lime);
	}

	.hero-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.4rem;
		margin: 2.4rem 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.82rem;
		color: rgba(255, 253, 247, 0.6);
	}

	.hero-meta li {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	/* Hero mock card */
	.hero-visual {
		position: relative;
		padding: 0 0.5rem;
	}

	.orbit {
		position: absolute;
		top: -8%;
		left: 0;
		width: 100%;
		aspect-ratio: 1;
		border-radius: 50%;
		border: 1px dashed rgba(255, 253, 247, 0.16);
		animation: spin 60s linear infinite;
		z-index: 0;
		pointer-events: none;
		will-change: transform;
	}

	.spark {
		position: absolute;
		width: 7px;
		height: 7px;
		border-radius: 999px;
		background: var(--lime);
		opacity: 0.75;
		z-index: 0;
		box-shadow: 0 0 12px rgba(216, 245, 107, 0.8);
		pointer-events: none;
	}

	.spark-a {
		top: 8%;
		left: -3%;
		animation: drift 9s ease-in-out infinite;
	}

	.spark-b {
		bottom: 22%;
		right: -4%;
		width: 5px;
		height: 5px;
		background: #8f8cff;
		box-shadow: 0 0 12px rgba(143, 140, 255, 0.9);
		animation: drift 11s ease-in-out infinite reverse;
	}

	.spark-c {
		top: 46%;
		right: -6%;
		width: 4px;
		height: 4px;
		background: #ffb59c;
		box-shadow: 0 0 10px rgba(255, 181, 156, 0.9);
		animation: drift 13s ease-in-out infinite 1s;
	}

	.mock-shell {
		position: relative;
		z-index: 1;
		padding: 8px;
		border-radius: 34px;
		background: rgba(255, 253, 247, 0.08);
		border: 1px solid rgba(255, 253, 247, 0.16);
		transform: rotate(-2.4deg);
		transition:
			border-color 0.5s var(--ease),
			box-shadow 0.5s var(--ease);
	}

	/* Jangan ubah posisi saat hover: kursor di tepi kartu bisa membuat hover
	   hidup-mati berulang dan kartu tampak bergetar. */
	.mock-shell:hover {
		border-color: rgba(255, 253, 247, 0.38);
		box-shadow: 0 24px 50px -34px rgba(0, 0, 0, 0.55);
	}

	.mock {
		padding: clamp(1.25rem, 2.4vw, 1.75rem);
		border-radius: 27px;
		background: var(--paper-2);
		color: var(--ink);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
		animation: mock-float 8s ease-in-out infinite;
		will-change: transform;
	}

	.mock-body {
		min-height: 214px;
		animation: q-swap 0.6s var(--ease) both;
	}

	@keyframes mock-float {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-6px);
		}
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes drift {
		0%,
		100% {
			transform: translate(0, 0);
			opacity: 0.45;
		}
		50% {
			transform: translate(-6px, -14px);
			opacity: 0.95;
		}
	}

	@keyframes q-swap {
		from {
			opacity: 0;
			transform: translateY(12px);
			filter: blur(4px);
		}
		to {
			opacity: 1;
			transform: none;
			filter: blur(0);
		}
	}

	@keyframes pick-pop {
		0% {
			transform: scale(0.985);
		}
		55% {
			transform: scale(1.015);
		}
		100% {
			transform: none;
		}
	}

	@keyframes letter-pop {
		from {
			transform: scale(0.4);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	.mock-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.mock-label {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	.mock-tag {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.22rem 0.6rem;
		border-radius: 999px;
		background: var(--ink);
		color: var(--paper-2);
		font-size: 0.64rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.live-dot {
		width: 5px;
		height: 5px;
		border-radius: 999px;
		background: var(--lime);
		animation: pulse-dot 1.6s ease-in-out infinite;
	}

	@keyframes pulse-dot {
		0%,
		100% {
			opacity: 1;
			box-shadow: 0 0 0 0 rgba(216, 245, 107, 0.6);
		}
		50% {
			opacity: 0.5;
			box-shadow: 0 0 0 4px rgba(216, 245, 107, 0);
		}
	}

	.mock-bars {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		gap: 4px;
		margin-top: 0.9rem;
	}

	.mock-bars span {
		height: 4px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.1);
	}

	.mock-bars .f {
		background: var(--ink);
	}

	.mock-bars .active {
		background: var(--lime);
		box-shadow: 0 0 0 1px rgba(20, 17, 16, 0.18) inset;
		animation: bar-pulse 2s ease-in-out infinite;
	}

	@keyframes bar-pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.55;
		}
	}

	.mock-q {
		margin-top: 1.1rem;
		font-family: var(--font-display);
		font-size: clamp(1.15rem, 1.9vw, 1.4rem);
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}

	.mock-options {
		display: grid;
		gap: 0.5rem;
		margin-top: 1.1rem;
	}

	.mopt {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding: 0.7rem 0.8rem;
		border-radius: 15px;
		border: 1px solid var(--line);
		background: #fff;
		font-size: 0.8rem;
		line-height: 1.35;
		color: var(--ink-soft);
	}

	.mopt.picked {
		border-color: var(--ink);
		background: #fbf9f2;
		color: var(--ink);
		box-shadow: 0 8px 20px -16px rgba(20, 17, 16, 0.6);
		animation: pick-pop 0.45s var(--ease) both;
	}

	.mopt.picked .mletter {
		animation: letter-pop 0.4s var(--ease) both;
	}

	.mletter {
		display: grid;
		place-items: center;
		flex: none;
		width: 24px;
		height: 24px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.06);
		font-size: 0.68rem;
		font-weight: 700;
	}

	.picked .mletter {
		background: var(--lime);
	}

	.float-chip {
		position: absolute;
		right: -6px;
		bottom: -26px;
		pointer-events: none;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.55rem 0.9rem 0.55rem 0.6rem;
		border-radius: 999px;
		background: var(--paper-2);
		color: var(--ink);
		font-size: 0.72rem;
		line-height: 1.15;
		box-shadow: 0 20px 40px -22px rgba(0, 0, 0, 0.7);
		z-index: 2;
		animation: chip-float 6.5s ease-in-out infinite;
	}

	@keyframes chip-float {
		0%,
		100% {
			transform: rotate(2deg) translateY(0);
		}
		50% {
			transform: rotate(0.5deg) translateY(-7px);
		}
	}

	.float-score {
		position: absolute;
		left: -20px;
		top: calc(100% - 16px);
		z-index: 2;
		pointer-events: none;
		width: 212px;
		padding: 0.7rem 0.8rem 0.75rem;
		border-radius: 20px;
		background: rgba(255, 253, 247, 0.97);
		border: 1px solid rgba(255, 253, 247, 0.7);
		color: var(--ink);
		box-shadow: 0 26px 50px -28px rgba(0, 0, 0, 0.8);
		display: grid;
		gap: 0.38rem;
		animation: score-float 8.5s ease-in-out infinite 0.4s;
	}

	@keyframes score-float {
		0%,
		100% {
			transform: rotate(-2deg) translateY(0);
		}
		50% {
			transform: rotate(-1deg) translateY(6px);
		}
	}

	.fs-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.15rem;
		font-size: 0.56rem;
		font-weight: 600;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	.fs-head strong {
		font-family: var(--font-display);
		font-size: 0.86rem;
		letter-spacing: -0.01em;
		text-transform: none;
		color: var(--ink);
	}

	.fs-row {
		display: grid;
		grid-template-columns: 3.4rem 1fr 0.8rem;
		align-items: center;
		gap: 0.45rem;
		font-size: 0.64rem;
	}

	.fs-name {
		color: var(--ink-soft);
	}

	.fs-track {
		height: 5px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.08);
		overflow: hidden;
	}

	.fs-track span {
		display: block;
		height: 100%;
		border-radius: 999px;
		transition: width 0.9s var(--ease);
	}

	.fs-num {
		font-weight: 700;
		text-align: right;
	}

	.float-chip span:last-child {
		display: grid;
	}

	.float-chip strong {
		font-family: var(--font-display);
		font-size: 0.95rem;
		font-weight: 600;
	}

	.fc-icon {
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border-radius: 999px;
		background: var(--violet);
		color: #fff;
		transition: background 0.6s var(--ease);
	}

	/* ---------- Sections ---------- */
	.section {
		padding-block: clamp(4.5rem, 9vw, 8rem);
	}

	.section--tint {
		background: rgba(255, 253, 247, 0.55);
		border-block: 1px solid rgba(20, 17, 16, 0.07);
	}

	.split {
		display: grid;
		grid-template-columns: 1.02fr 0.98fr;
		gap: clamp(2.2rem, 6vw, 5.5rem);
		align-items: start;
	}

	.split-head h2 {
		margin-top: 1.3rem;
		font-size: clamp(2rem, 3.6vw, 3rem);
		font-weight: 500;
	}

	.lead {
		margin-top: 1.3rem;
		max-width: 30rem;
		font-size: 1rem;
		line-height: 1.7;
		color: var(--ink-soft);
	}

	.problem-list {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.problem {
		display: flex;
		gap: 1rem;
		padding: 1.15rem 1.25rem;
		border-radius: 22px;
		background: var(--paper-2);
		border: 1px solid var(--line);
		box-shadow: 0 28px 60px -56px rgba(20, 17, 16, 0.8);
		transition:
			transform 0.6s var(--ease),
			border-color 0.6s var(--ease);
	}

	.problem:hover {
		transform: translateY(-3px);
		border-color: var(--line-strong);
	}

	.problem-icon {
		display: grid;
		place-items: center;
		flex: none;
		width: 42px;
		height: 42px;
		border-radius: 14px;
		background: var(--paper);
		border: 1px solid var(--line);
		color: var(--ink);
	}

	.problem h3 {
		font-family: var(--font-sans);
		font-size: 0.95rem;
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	.problem p {
		margin-top: 0.3rem;
		font-size: 0.86rem;
		line-height: 1.6;
		color: var(--ink-soft);
	}

	.section-head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 2rem;
		margin-bottom: clamp(2rem, 4vw, 3.4rem);
	}

	.section-head h2 {
		margin-top: 1.2rem;
		max-width: 26ch;
		font-size: clamp(1.9rem, 3.4vw, 2.9rem);
		font-weight: 500;
	}

	.section-note {
		max-width: 24rem;
		font-size: 0.88rem;
		line-height: 1.65;
		color: var(--ink-soft);
		border-left: 1px solid var(--line-strong);
		padding-left: 1rem;
	}

	/* ---------- Bento ---------- */
	.bento {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.9rem;
	}

	.bento-card {
		position: relative;
		padding: 1.5rem;
		border-radius: 26px;
		background: var(--paper-2);
		border: 1px solid var(--line);
		box-shadow: 0 40px 80px -70px rgba(20, 17, 16, 0.9);
		transition:
			transform 0.6s var(--ease),
			box-shadow 0.6s var(--ease);
	}

	.bento-card:hover {
		transform: translateY(-3px);
	}

	.bento-card--lg {
		grid-column: span 2;
		grid-row: span 2;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}

	.bento-card--wide {
		grid-column: span 3;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
	}

	.bento-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.bento-icon {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 15px;
		background: var(--paper);
		border: 1px solid var(--line);
		color: var(--ink);
		margin-bottom: 0.9rem;
	}

	.bento-card--lg .bento-icon {
		margin-bottom: 0;
	}

	.bento-tag {
		padding: 0.25rem 0.65rem;
		border-radius: 999px;
		border: 1px solid var(--line-strong);
		font-size: 0.62rem;
		font-weight: 600;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.bento-card h3 {
		font-family: var(--font-display);
		font-size: clamp(1.2rem, 1.7vw, 1.5rem);
		font-weight: 600;
		line-height: 1.12;
	}

	.bento-card p {
		margin-top: 0.55rem;
		font-size: 0.87rem;
		line-height: 1.62;
		color: var(--ink-soft);
		max-width: 34rem;
	}

	.mini-bars {
		display: grid;
		gap: 0.6rem;
		margin-top: auto;
		padding-top: 1.5rem;
	}

	.mini-bar {
		display: grid;
		grid-template-columns: 5.2rem 1fr 1.6rem;
		align-items: center;
		gap: 0.7rem;
		font-size: 0.75rem;
		color: var(--ink-soft);
	}

	.mb-track {
		height: 7px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.08);
		overflow: hidden;
	}

	.mb-track span {
		display: block;
		height: 100%;
		border-radius: 999px;
	}

	.mb-val {
		font-weight: 700;
		color: var(--ink);
		text-align: right;
	}

	.phone-figure {
		flex: none;
		width: 150px;
		padding: 0.85rem;
		border-radius: 20px;
		background: var(--paper);
		border: 1px solid var(--line);
		display: grid;
		gap: 0.4rem;
	}

	.phone-bar {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 3px;
		margin-bottom: 0.3rem;
	}

	.phone-bar span {
		height: 3px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.14);
	}

	.phone-bar span:first-child {
		background: var(--ink);
	}

	.phone-line {
		height: 5px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.14);
	}

	.phone-line.w1 {
		width: 86%;
	}

	.phone-line.w2 {
		width: 56%;
	}

	.phone-opt {
		padding: 0.4rem;
		border-radius: 8px;
		background: #fff;
		border: 1px solid var(--line);
	}

	.phone-opt span {
		display: block;
		width: 70%;
		height: 4px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.16);
	}

	/* ---------- Cara kerja ---------- */
	.how {
		position: relative;
		background: var(--ink);
		color: var(--paper-2);
		padding-block: clamp(4.5rem, 9vw, 8rem);
		border-radius: 40px;
		margin-inline: 0;
		overflow: hidden;
		isolation: isolate;
	}

	.glow-c {
		width: 620px;
		height: 620px;
		right: -180px;
		top: -240px;
		background: rgba(216, 245, 107, 0.14);
	}

	.section-head--dark {
		margin-bottom: clamp(2rem, 4vw, 3.4rem);
	}

	.section-head--dark h2 {
		max-width: 30ch;
	}

	.steps {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid rgba(255, 253, 247, 0.16);
	}

	.step {
		position: relative;
		padding: 1.6rem 1.6rem 0 0;
		border-right: 1px solid rgba(255, 253, 247, 0.14);
	}

	.step:last-child {
		border-right: 0;
	}

	.step-num {
		display: block;
		font-family: var(--font-display);
		font-size: 0.8rem;
		letter-spacing: 0.16em;
		color: var(--lime);
	}

	.step h3 {
		margin-top: 0.9rem;
		font-size: clamp(1.25rem, 1.8vw, 1.6rem);
		font-weight: 500;
	}

	.step p {
		margin-top: 0.6rem;
		max-width: 22rem;
		font-size: 0.87rem;
		line-height: 1.65;
		color: rgba(255, 253, 247, 0.62);
	}

	.how-cta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		flex-wrap: wrap;
		margin-top: clamp(2rem, 4vw, 3.2rem);
		padding-top: 1.8rem;
		border-top: 1px solid rgba(255, 253, 247, 0.16);
	}

	.how-cta p {
		font-family: var(--font-display);
		font-size: clamp(1.15rem, 1.8vw, 1.45rem);
		color: rgba(255, 253, 247, 0.9);
	}

	/* ---------- Gaya cards ---------- */
	.styles {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.9rem;
	}

	.style-card {
		position: relative;
		padding: 1.6rem;
		border-radius: 26px;
		background: var(--paper-2);
		border: 1px solid var(--line);
		overflow: hidden;
		transition:
			transform 0.6s var(--ease),
			box-shadow 0.6s var(--ease);
	}

	.style-card::before {
		content: '';
		position: absolute;
		inset: 0 0 auto 0;
		height: 3px;
		background: var(--accent);
	}

	.style-card::after {
		content: '';
		position: absolute;
		width: 170px;
		height: 170px;
		right: -70px;
		top: -70px;
		border-radius: 50%;
		background: var(--tint);
		opacity: 0.7;
		z-index: 0;
	}

	.style-card:hover {
		transform: translateY(-3px);
		box-shadow: 0 36px 70px -60px rgba(20, 17, 16, 0.85);
	}

	.style-card > * {
		position: relative;
		z-index: 1;
	}

	.style-icon {
		display: grid;
		place-items: center;
		width: 50px;
		height: 50px;
		border-radius: 17px;
		background: var(--tint);
		color: var(--accent);
		margin-bottom: 1.1rem;
	}

	.style-card h3 {
		font-size: 1.65rem;
		font-weight: 600;
	}

	.style-tagline {
		margin-top: 0.4rem;
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--accent);
	}

	.style-desc {
		margin-top: 0.5rem;
		font-size: 0.88rem;
		line-height: 1.6;
		color: var(--ink-soft);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 1.1rem 0 0;
		padding: 0;
		list-style: none;
	}

	.chips li {
		padding: 0.28rem 0.65rem;
		border-radius: 999px;
		border: 1px solid var(--line-strong);
		font-size: 0.72rem;
		color: var(--ink-soft);
		background: rgba(255, 253, 247, 0.7);
	}

	/* ---------- Final CTA ---------- */
	.final {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 2.5rem;
		flex-wrap: wrap;
		padding: clamp(2rem, 5vw, 3.5rem);
		border-radius: 34px;
		background: var(--lime);
		border: 1px solid rgba(20, 17, 16, 0.12);
		color: var(--ink);
		box-shadow: 0 50px 100px -70px rgba(20, 17, 16, 0.9);
	}

	.final .eyebrow {
		border-color: rgba(20, 17, 16, 0.24);
		background: rgba(255, 253, 247, 0.35);
		color: rgba(20, 17, 16, 0.72);
	}

	.final h2 {
		margin-top: 1rem;
		max-width: 18ch;
		font-size: clamp(1.9rem, 3.6vw, 3rem);
		font-weight: 500;
	}

	.final-copy > p:not(.eyebrow, .last-result) {
		margin-top: 0.9rem;
		max-width: 32rem;
		font-size: 0.92rem;
		line-height: 1.6;
		color: rgba(20, 17, 16, 0.72);
	}

	.last-result {
		margin-top: 1rem;
		font-size: 0.85rem;
		color: rgba(20, 17, 16, 0.7);
	}

	.last-link {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		margin-left: 0.35rem;
		font-weight: 700;
		color: var(--ink);
		border-bottom: 1px solid rgba(20, 17, 16, 0.4);
	}

	.last-link:hover {
		border-color: var(--ink);
	}

	.final-action {
		display: grid;
		gap: 0.7rem;
		justify-items: start;
	}

	.final-note {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.75rem;
		color: rgba(20, 17, 16, 0.62);
	}

	/* ---------- Footer ---------- */
	.footer {
		padding: 2.4rem 0 3rem;
		border-top: 1px solid var(--line);
	}

	.footer-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		flex-wrap: wrap;
	}

	.footer-brand {
		display: flex;
		align-items: center;
		gap: 0.8rem;
	}

	.footer-name {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.05rem;
	}

	.footer-tag {
		font-size: 0.78rem;
		color: var(--ink-soft);
	}

	.footer-links {
		display: flex;
		gap: 1.1rem;
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--ink-soft);
	}

	.footer-links a {
		border-bottom: 1px solid transparent;
		transition:
			color 0.3s var(--ease),
			border-color 0.3s var(--ease);
	}

	.footer-links a:hover {
		color: var(--ink);
		border-color: var(--ink);
	}

	.footer-note {
		font-size: 0.75rem;
		color: var(--ink-faint);
	}

	/* ---------- Sticky CTA ---------- */
	.sticky-cta {
		display: none;
	}

	.btn--sm {
		min-height: 46px;
		padding: 0.35rem 0.4rem 0.35rem 1.1rem;
		font-size: 0.88rem;
	}

	.btn--sm .dot {
		width: 32px;
		height: 32px;
	}

	/* ---------- Responsive ---------- */
	@media (max-width: 1024px) {
		.hero-grid {
			grid-template-columns: 1fr;
			gap: 3.5rem;
		}

		.hero-copy {
			max-width: 40rem;
		}

		.hero-visual {
			max-width: 30rem;
			padding: 0;
		}

		.float-score {
			display: none;
		}

		.bento {
			grid-template-columns: repeat(2, 1fr);
		}

		.bento-card--lg {
			grid-column: span 2;
			grid-row: auto;
		}

		.bento-card--wide {
			grid-column: span 2;
		}

		.styles {
			grid-template-columns: 1fr;
		}

		.styles .style-card {
			display: grid;
			grid-template-columns: auto 1fr;
			column-gap: 1.1rem;
		}

		.styles .style-icon {
			grid-row: span 4;
			margin-bottom: 0;
		}

		.styles .chips {
			grid-column: 2;
		}
	}

	@media (max-width: 860px) {
		.nav-links {
			display: none;
		}

		.nav-riwayat {
			display: inline-flex;
		}

		.split {
			grid-template-columns: 1fr;
		}

		.section-head {
			flex-direction: column;
			align-items: flex-start;
			gap: 1rem;
		}

		.section-head h2 {
			max-width: 22ch;
		}

		.section-note {
			max-width: 34rem;
			border-left: 0;
			border-top: 1px solid var(--line);
			padding-left: 0;
			padding-top: 0.8rem;
		}

		.steps {
			grid-template-columns: 1fr;
		}

		.step {
			padding: 1.4rem 0;
			border-right: 0;
			border-bottom: 1px solid rgba(255, 253, 247, 0.14);
		}

		.step:last-child {
			border-bottom: 0;
			padding-bottom: 0;
		}

		.step p {
			max-width: 32rem;
		}

		.final {
			align-items: flex-start;
			flex-direction: column;
		}
	}

	@media (max-width: 640px) {
		.nav {
			top: 12px;
			width: calc(100% - 1.5rem);
			gap: 0.5rem;
			padding: 0.4rem 0.4rem 0.4rem 0.85rem;
		}

		.nav-riwayat {
			display: inline-flex;
			align-items: center;
			font-size: 0.76rem;
			padding: 0.58rem 0.7rem;
		}

		.brand-name {
			font-size: 1.02rem;
		}

		.nav-cta {
			font-size: 0.8rem;
			padding-left: 0.8rem;
		}

		.hero {
			border-bottom-left-radius: 28px;
			border-bottom-right-radius: 28px;
			padding-top: 7rem;
		}

		.hero h1 {
			font-size: clamp(2.35rem, 11vw, 3rem);
		}

		.hero-actions {
			align-items: stretch;
			flex-direction: column;
			gap: 1rem;
		}

		.hero-actions .btn {
			width: 100%;
		}

		.hero-meta {
			margin-top: 1.8rem;
			gap: 0.5rem 1rem;
		}

		.float-chip {
			right: 4px;
			bottom: -20px;
			padding: 0.45rem 0.8rem 0.45rem 0.5rem;
		}

		.orbit {
			display: none;
		}

		.mock-body {
			min-height: 0;
		}

		.mock-q {
			font-size: 1.1rem;
		}

		.mopt {
			font-size: 0.76rem;
		}

		.bento {
			grid-template-columns: 1fr;
		}

		.bento-card--lg,
		.bento-card--wide {
			grid-column: span 1;
		}

		.bento-card--wide {
			flex-direction: column;
			align-items: flex-start;
		}

		.phone-figure {
			width: 100%;
		}

		.styles .style-card {
			display: block;
		}

		.styles .style-icon {
			margin-bottom: 1rem;
		}

		.how {
			border-radius: 28px;
		}

		.sticky-cta {
			display: block;
			position: fixed;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 45;
			padding: 0.6rem 0.75rem calc(0.6rem + env(safe-area-inset-bottom));
			background: rgba(255, 253, 247, 0.82);
			border-top: 1px solid var(--line);
			backdrop-filter: blur(16px);
			-webkit-backdrop-filter: blur(16px);
			animation: sticky-in 0.6s var(--ease) both;
		}

		.sticky-inner {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 0.8rem;
		}

		.sticky-text {
			font-size: 0.76rem;
			color: var(--ink-soft);
			line-height: 1.3;
		}

		.footer {
			padding-bottom: 6.5rem;
		}
	}

	@keyframes sticky-in {
		from {
			opacity: 0;
			transform: translateY(100%);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
