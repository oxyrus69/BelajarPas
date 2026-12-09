<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Icon from '#lib/Icon.svelte';
	import { QUESTIONS, STYLES, STYLE_ORDER, type StyleKey } from '#lib/data';
	import { calculateResult, type QuizResult } from '#lib/scoring';
	import { saveLead, isValidEmail } from '#lib/storage';
	import { getAttribution, track, trackViewContent } from '#lib/analytics';

	type Step = 'quiz' | 'form' | 'result';

	let step = $state<Step>('quiz');
	let index = $state(0);
	let answers = $state<(StyleKey | null)[]>(Array(QUESTIONS.length).fill(null));
	let orders = $state<number[][]>([]);
	let selectedIndex = $state<number | null>(null);
	let locked = $state(false);

	let nama = $state('');
	let email = $state('');
	let errors = $state<{ nama?: string; email?: string }>({});
	let result = $state<QuizResult | null>(null);
	let participant = $state('');
	let copied = $state(false);
	let headingEl = $state<HTMLElement>();

	const question = $derived(QUESTIONS[index]);
	const order = $derived(orders[index] ?? [0, 1, 2]);
	const answered = $derived(answers.filter((answer) => answer !== null).length);
	const progress = $derived(step === 'quiz' ? answered / QUESTIONS.length : 1);

	onMount(() => {
		orders = QUESTIONS.map(() => shuffle());
		trackViewContent({
			content_name: 'Kuis Gaya Belajar',
			content_category: 'kuis',
			content_type: 'product'
		});
	});

	function shuffle(): number[] {
		const list = [0, 1, 2];
		for (let i = list.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[list[i], list[j]] = [list[j], list[i]];
		}
		return list;
	}

	function focusHeading() {
		requestAnimationFrame(() => headingEl?.focus({ preventScroll: true }));
	}

	function pick(optionPosition: number, style: StyleKey) {
		if (locked) return;
		locked = true;
		selectedIndex = optionPosition;
		answers[index] = style;

		setTimeout(() => {
			if (index < QUESTIONS.length - 1) {
				index += 1;
				selectedIndex = null;
				locked = false;
				focusHeading();
			} else {
				step = 'form';
				selectedIndex = null;
				locked = false;
				focusHeading();
			}
		}, 260);
	}

	function back() {
		if (step === 'form') {
			step = 'quiz';
			index = QUESTIONS.length - 1;
			locked = false;
			selectedIndex = null;
			focusHeading();
			return;
		}
		if (step === 'result') {
			step = 'form';
			return;
		}
		if (index === 0) {
			goto('/');
			return;
		}
		index -= 1;
		selectedIndex = null;
		locked = false;
		focusHeading();
	}

	function validate() {
		const next: { nama?: string; email?: string } = {};
		if (nama.trim().length < 2) next.nama = 'Tulis namamu dulu ya.';
		if (!isValidEmail(email)) next.email = 'Format email belum benar. Contoh: nama@email.com';
		errors = next;
		return Object.keys(next).length === 0;
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!validate()) return;

		const finalAnswers = answers.filter((answer): answer is StyleKey => answer !== null);
		const computed = calculateResult(finalAnswers);
		result = computed;
		participant = nama.trim();

		const scores = Object.fromEntries(computed.scores.map((item) => [item.key, item.score])) as Record<
			StyleKey,
			number
		>;

		saveLead({
			nama: participant,
			email: email.trim(),
			gaya_dominan: computed.label,
			skor_visual: scores.visual,
			skor_auditori: scores.auditori,
			skor_kinestetik: scores.kinestetik,
			utm: getAttribution()
		});

		const attribution = getAttribution();
		track('Lead', {
			...attribution,
			content_name: 'Kuis Gaya Belajar',
			content_category: 'kuis',
			gaya_belajar: computed.label
		});

		step = 'result';
		window.scrollTo({ top: 0, behavior: 'smooth' });
		requestAnimationFrame(() => headingEl?.focus({ preventScroll: true }));

		track('CompleteRegistration', { content_name: 'Kuis Gaya Belajar' });
		track(
			'QuizResult',
			{
				gaya_belajar: computed.label,
				skor_visual: scores.visual,
				skor_auditori: scores.auditori,
				skor_kinestetik: scores.kinestetik
			},
			true
		);
	}

	function restart() {
		step = 'quiz';
		index = 0;
		answers = Array(QUESTIONS.length).fill(null);
		orders = QUESTIONS.map(() => shuffle());
		selectedIndex = null;
		locked = false;
		result = null;
		participant = '';
		copied = false;
		window.scrollTo({ top: 0, behavior: 'smooth' });
		requestAnimationFrame(() => headingEl?.focus({ preventScroll: true }));
	}

	async function share() {
		if (!result) return;
		const text = `Gaya belajarku ${result.label}. Coba tes gaya belajar gratis di BelajarPas:`;
		const url = window.location.origin;
		if (navigator.share) {
			try {
				await navigator.share({ title: 'Hasil kuis BelajarPas', text, url });
				return;
			} catch {
				/* pengguna membatalkan bagikan */
			}
		}
		try {
			await navigator.clipboard.writeText(`${text} ${url}`);
			copied = true;
			setTimeout(() => (copied = false), 2400);
		} catch {
			copied = false;
		}
	}

	function clearError(field: 'nama' | 'email') {
		if (errors[field]) errors = { ...errors, [field]: undefined };
	}

	const accent = $derived(
		result && result.dominant.length > 1
			? `linear-gradient(135deg, ${STYLES[result.dominant[0]].color}, ${STYLES[result.dominant[1]].color})`
			: result
				? STYLES[result.dominant[0]].color
				: 'var(--ink)'
	);
</script>

<svelte:head>
	<title>{step === 'result' ? 'Hasil Kuis Gaya Belajar — BelajarPas' : 'Kuis Gaya Belajar — BelajarPas'}</title>
	<meta name="description" content="Jawab 8 pertanyaan singkat dan temukan gaya belajarmu: visual, auditori, atau kinestetik." />
</svelte:head>

<div class="quiz-page" style={`--accent:${accent}`}>
	<header class="topbar">
		<div class="wrap topbar-inner">
			<button class="icon-btn" onclick={back} aria-label="Kembali">
				<Icon name="arrow-left" size={20} />
			</button>

			<div class="topbar-status" aria-live="polite">
				{#if step === 'quiz'}
					<span class="status-strong">Soal {index + 1}</span>
					<span class="status-muted">dari {QUESTIONS.length}</span>
				{:else if step === 'form'}
					<span class="status-strong">Satu langkah lagi</span>
				{:else}
					<span class="status-strong">Hasilmu</span>
				{/if}
			</div>

			<a class="brand" href="/" aria-label="BelajarPas, ke halaman utama">
				<span class="brand-mark" aria-hidden="true"><span></span></span>
				<span class="brand-name">BelajarPas</span>
			</a>
		</div>
	</header>

	<div class="progress-wrap">
		<div class="wrap">
			<div
				class="progress"
				role="progressbar"
				aria-valuemin="0"
				aria-valuemax={QUESTIONS.length}
				aria-valuenow={step === 'quiz' ? answered : QUESTIONS.length}
				aria-label="Progres kuis"
			>
				{#each QUESTIONS as _, i}
					<span class="seg" class:filled={step === 'quiz' ? i < answered : true} class:current={step === 'quiz' && i === index}></span>
				{/each}
			</div>
		</div>
	</div>

	<main class="wrap main">
		{#if step === 'quiz'}
			{#key index}
				<section class="card enter" aria-labelledby="q-heading">
					<p class="q-kicker">Pertanyaan {index + 1} <span>/ {QUESTIONS.length}</span></p>
					<h1 id="q-heading" bind:this={headingEl} tabindex="-1" class="q-title">{question.prompt}</h1>

					<div class="options">
						{#each order as optionIndex, position}
							{@const option = question.options[optionIndex]}
							<button
								type="button"
								class="option"
								class:selected={selectedIndex === position}
								aria-pressed={selectedIndex === position}
								onclick={() => pick(position, option.style)}
							>
								<span class="letter">{String.fromCharCode(65 + position)}</span>
								<span class="option-text">{option.text}</span>
								<span class="tick" aria-hidden="true"><Icon name="check" size={18} stroke={2} /></span>
							</button>
						{/each}
					</div>

					<p class="hint">
						<Icon name="spark" size={16} />
						Pilih yang paling mendekati kebiasaanmu. Tidak ada jawaban salah.
					</p>

					{#if index > 0}
						<button type="button" class="text-back" onclick={back}>
							<Icon name="arrow-left" size={16} />
							Soal sebelumnya
						</button>
					{/if}
				</section>
			{/key}
		{:else if step === 'form'}
			<section class="card enter form-card">
				<p class="q-kicker">Hampir selesai</p>
				<h1 class="q-title">Tinggal isi nama dan email.</h1>
				<p class="form-sub">
					Supaya hasilmu bisa disimpan dan kamu buka lagi nanti. Tanpa akun, tanpa kata sandi.
				</p>

				<form onsubmit={submit} novalidate>
					<div class="field">
						<label for="nama">Nama panggilan</label>
						<input
							id="nama"
							name="nama"
							type="text"
							autocomplete="name"
							placeholder="Contoh: Rara"
							bind:value={nama}
							oninput={() => clearError('nama')}
							aria-invalid={errors.nama ? 'true' : undefined}
							aria-describedby={errors.nama ? 'nama-error' : undefined}
							maxlength="60"
						/>
						{#if errors.nama}
							<p class="field-error" id="nama-error">{errors.nama}</p>
						{/if}
					</div>

					<div class="field">
						<label for="email">Email</label>
						<input
							id="email"
							name="email"
							type="email"
							autocomplete="email"
							inputmode="email"
							placeholder="nama@email.com"
							bind:value={email}
							oninput={() => clearError('email')}
							aria-invalid={errors.email ? 'true' : undefined}
							aria-describedby={errors.email ? 'email-error' : undefined}
							maxlength="120"
						/>
						{#if errors.email}
							<p class="field-error" id="email-error">{errors.email}</p>
						{/if}
					</div>

					<button type="submit" class="btn btn--lime submit">
						Lihat hasilku
						<span class="dot"><Icon name="arrow-right" size={18} /></span>
					</button>

					<p class="privacy">
						<Icon name="lock" size={14} />
						Data disimpan di browser perangkat ini. Tidak dikirim ke server.
					</p>
				</form>
			</section>
		{:else if result}
			<section class="result enter">
				<div class="result-hero">
					<p class="eyebrow on-accent">Hasilmu</p>
					<div class="result-icon">
						<Icon name={STYLES[result.dominant[0]].icon} size={30} />
					</div>
					<h1 bind:this={headingEl} tabindex="-1">{result.label}</h1>
					<p class="result-greet">Hore, {participant}! Ini gaya belajarmu.</p>
					<p class="result-desc">{result.explanation}</p>
					{#if result.mixed}
						<p class="mixed-note">
							Ketiga skormu sama, jadi kamu cenderung campuran. Coba tips dari ketiga gaya, lalu
							pakai yang paling enak buatmu.
						</p>
					{:else if result.dominant.length > 1}
						<p class="mixed-note">
							Skormu seri antara {result.dominant.map((key) => STYLES[key].name).join(' dan ')}, jadi
							kamu tipe kombinasi. Pakai tips dari keduanya.
						</p>
					{:else}
						<p class="mixed-note">{STYLES[result.dominant[0]].tagline}</p>
					{/if}
				</div>

				<div class="panel scores-panel">
					<div class="panel-head">
						<h2>Rincian skormu</h2>
						<span class="panel-note">Total {QUESTIONS.length} poin</span>
					</div>

					<div class="score-list">
						{#each result.scores as score}
							<div class="score-row">
								<div class="score-top">
									<span class="score-name">{score.name}</span>
									<span class="score-value">{score.score} <span>poin</span></span>
								</div>
								<div class="score-track">
									<span
										class="score-fill"
										style={`width:${(score.score / QUESTIONS.length) * 100}%; background:${score.color}`}
									></span>
								</div>
							</div>
						{/each}
					</div>
				</div>

				<div class="panel tips-panel">
					<div class="panel-head">
						<h2>5 tips buat kamu</h2>
						<span class="panel-note">Coba satu dulu, jangan semuanya</span>
					</div>

					<ol class="tips">
						{#each result.tips as tip, i}
							<li>
								<span class="tip-num">{String(i + 1).padStart(2, '0')}</span>
								<span>{tip}</span>
							</li>
						{/each}
					</ol>
				</div>

				<div class="actions">
					<button class="btn" onclick={restart}>
						Ulangi kuis
						<span class="dot"><Icon name="restart" size={18} /></span>
					</button>
					<button class="btn btn--ghost" onclick={share}>
						{copied ? 'Tautan tersalin' : 'Bagikan hasil'}
						<span class="dot">
							<Icon name={copied ? 'check' : 'share'} size={18} />
						</span>
					</button>
				</div>

				<p class="result-link">
					<a href="/riwayat">
						Lihat semua riwayat hasil
						<Icon name="arrow-right" size={14} />
					</a>
				</p>

				<p class="result-foot">
					<Icon name="shield" size={15} />
					Nama dan emailmu hanya tersimpan di perangkat ini, tidak ditampilkan ke publik.
				</p>
			</section>
		{/if}
	</main>

	<footer class="quiz-foot">
		<p>Kuis gratis dari BelajarPas · untuk siswa & mahasiswa</p>
	</footer>
</div>

<style>
	.quiz-page {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		background:
			radial-gradient(120% 60% at 50% -10%, rgba(216, 245, 107, 0.22), transparent 60%),
			var(--paper);
	}

	/* ---------- Top bar ---------- */
	.topbar {
		padding-top: clamp(0.9rem, 2vw, 1.4rem);
	}

	.topbar-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.icon-btn {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 999px;
		background: rgba(255, 253, 247, 0.8);
		border: 1px solid var(--line);
		transition:
			transform 0.45s var(--ease),
			background 0.3s var(--ease);
	}

	.icon-btn:hover {
		transform: translateX(-2px);
		background: var(--paper-2);
	}

	.topbar-status {
		display: inline-flex;
		align-items: baseline;
		gap: 0.4rem;
		padding: 0.4rem 0.9rem;
		border-radius: 999px;
		background: rgba(255, 253, 247, 0.72);
		border: 1px solid var(--line);
		font-size: 0.82rem;
	}

	.status-strong {
		font-weight: 700;
	}

	.status-muted {
		color: var(--ink-soft);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 700;
	}

	.brand-mark {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 9px;
		background: var(--ink);
	}

	.brand-mark span {
		width: 8px;
		height: 8px;
		border-radius: 999px;
		background: var(--lime);
	}

	.brand-name {
		font-family: var(--font-display);
		font-size: 1rem;
		font-weight: 600;
	}

	/* ---------- Progress ---------- */
	.progress-wrap {
		margin-top: 1rem;
	}

	.progress {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		gap: 4px;
	}

	.seg {
		height: 5px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.1);
		transition: background 0.5s var(--ease);
	}

	.seg.filled {
		background: var(--ink);
	}

	.seg.current {
		background: var(--ink-soft);
	}

	/* ---------- Card ---------- */
	.main {
		flex: 1;
		display: flex;
		align-items: flex-start;
		justify-content: center;
		padding-block: clamp(1.6rem, 4vw, 3.2rem) 2.5rem;
	}

	.card {
		width: min(680px, 100%);
		margin-block: auto;
		padding: clamp(1.4rem, 4vw, 2.6rem);
		border-radius: 30px;
		background: var(--paper-2);
		border: 1px solid var(--line);
		box-shadow:
			0 1px 0 rgba(255, 255, 255, 0.9) inset,
			0 50px 90px -70px rgba(20, 17, 16, 0.9);
	}

	.q-kicker {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	.q-kicker span {
		color: var(--ink-faint);
	}

	.q-title {
		margin-top: 0.8rem;
		font-size: clamp(1.55rem, 4vw, 2.15rem);
		font-weight: 600;
		line-height: 1.14;
		letter-spacing: -0.025em;
		outline: none;
	}

	.q-title:focus-visible {
		outline: none;
	}

	.options {
		display: grid;
		gap: 0.6rem;
		margin-top: 1.6rem;
	}

	.option {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		width: 100%;
		min-height: 60px;
		padding: 0.75rem 1rem 0.75rem 0.8rem;
		text-align: left;
		border-radius: 18px;
		border: 1px solid var(--line-strong);
		background: #fff;
		font-size: 0.95rem;
		line-height: 1.4;
		transition:
			transform 0.45s var(--ease),
			border-color 0.35s var(--ease),
			background 0.35s var(--ease),
			box-shadow 0.35s var(--ease);
	}

	.option:hover {
		transform: translateY(-2px);
		border-color: var(--ink);
		box-shadow: 0 16px 30px -26px rgba(20, 17, 16, 0.8);
	}

	.option:active {
		transform: scale(0.995);
	}

	.letter {
		display: grid;
		place-items: center;
		flex: none;
		width: 36px;
		height: 36px;
		border-radius: 999px;
		background: var(--paper);
		border: 1px solid var(--line);
		font-size: 0.78rem;
		font-weight: 700;
		transition:
			background 0.35s var(--ease),
			color 0.35s var(--ease);
	}

	.option-text {
		flex: 1;
	}

	.tick {
		display: grid;
		place-items: center;
		flex: none;
		width: 24px;
		height: 24px;
		border-radius: 999px;
		color: var(--ink);
		opacity: 0;
		transform: scale(0.6);
		transition:
			opacity 0.3s var(--ease),
			transform 0.4s var(--ease);
	}

	.option.selected {
		border-color: var(--ink);
		background: var(--ink);
		color: var(--paper-2);
	}

	.option.selected .letter {
		background: var(--lime);
		color: var(--ink);
		border-color: transparent;
	}

	.option.selected .tick {
		opacity: 1;
		transform: scale(1);
		color: var(--lime);
	}

	.hint {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		margin-top: 1.3rem;
		font-size: 0.78rem;
		line-height: 1.5;
		color: var(--ink-soft);
	}

	.hint :global(svg) {
		flex: none;
		margin-top: 2px;
	}

	.text-back {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: 1.3rem;
		padding: 0.4rem 0;
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--ink-soft);
		border-bottom: 1px solid transparent;
		transition:
			color 0.3s var(--ease),
			border-color 0.3s var(--ease);
	}

	.text-back:hover {
		color: var(--ink);
		border-color: var(--ink);
	}

	/* ---------- Form ---------- */
	.form-sub {
		margin-top: 0.8rem;
		font-size: 0.9rem;
		line-height: 1.6;
		color: var(--ink-soft);
		max-width: 34rem;
	}

	.field {
		margin-top: 1.25rem;
	}

	.field label {
		display: block;
		margin-bottom: 0.4rem;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--ink-soft);
	}

	.field input {
		width: 100%;
		min-height: 56px;
		padding: 0.9rem 1rem;
		border-radius: 16px;
		border: 1px solid var(--line-strong);
		background: #fff;
		font-size: 1rem;
		transition:
			border-color 0.3s var(--ease),
			box-shadow 0.3s var(--ease);
	}

	.field input::placeholder {
		color: rgba(20, 17, 16, 0.32);
	}

	.field input:focus {
		outline: none;
		border-color: var(--ink);
		box-shadow: 0 0 0 4px rgba(216, 245, 107, 0.5);
	}

	.field input[aria-invalid='true'] {
		border-color: var(--coral);
		box-shadow: 0 0 0 4px rgba(228, 87, 46, 0.12);
	}

	.field-error {
		margin-top: 0.4rem;
		font-size: 0.78rem;
		color: var(--coral);
	}

	.submit {
		width: 100%;
		margin-top: 1.4rem;
	}

	.privacy {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: 0.9rem;
		font-size: 0.75rem;
		line-height: 1.5;
		color: var(--ink-faint);
	}

	/* ---------- Result ---------- */
	.result {
		width: min(760px, 100%);
		margin-block: auto;
		display: grid;
		gap: 0.9rem;
	}

	.result-link {
		text-align: center;
		font-size: 0.82rem;
		font-weight: 600;
	}

	.result-link a {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		color: var(--ink-soft);
		border-bottom: 1px solid var(--line-strong);
		padding-bottom: 2px;
		transition:
			color 0.3s var(--ease),
			border-color 0.3s var(--ease);
	}

	.result-link a:hover {
		color: var(--ink);
		border-color: var(--ink);
	}

	.result-hero {
		position: relative;
		padding: clamp(1.8rem, 5vw, 3rem);
		border-radius: 30px;
		background:
			radial-gradient(130% 100% at 0% 0%, rgba(255, 255, 255, 0.28), transparent 60%),
			var(--accent);
		color: #fffdf7;
		border: 1px solid rgba(255, 255, 255, 0.18);
		box-shadow: 0 50px 100px -70px rgba(20, 17, 16, 0.9);
		overflow: hidden;
	}

	.result-hero h1 {
		margin-top: 0.7rem;
		font-size: clamp(2.6rem, 8vw, 4.2rem);
		font-weight: 500;
		letter-spacing: -0.04em;
		line-height: 0.98;
		outline: none;
	}

	.result-hero h1:focus-visible {
		outline: none;
	}

	.on-accent {
		border-color: rgba(255, 253, 247, 0.34);
		background: rgba(255, 253, 247, 0.14);
		color: rgba(255, 253, 247, 0.9);
	}

	.on-accent::before {
		background: #fffdf7;
	}

	.result-icon {
		display: grid;
		place-items: center;
		width: 64px;
		height: 64px;
		margin-top: 1.4rem;
		border-radius: 20px;
		background: rgba(255, 253, 247, 0.16);
		border: 1px solid rgba(255, 253, 247, 0.24);
	}

	.result-greet {
		margin-top: 1.2rem;
		font-size: 0.86rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		color: rgba(255, 253, 247, 0.82);
	}

	.result-desc {
		margin-top: 0.5rem;
		max-width: 38rem;
		font-size: clamp(1rem, 1.6vw, 1.12rem);
		line-height: 1.62;
		color: rgba(255, 253, 247, 0.94);
	}

	.mixed-note {
		margin-top: 1.1rem;
		padding: 0.75rem 0.9rem;
		border-radius: 14px;
		background: rgba(20, 17, 16, 0.16);
		border: 1px solid rgba(255, 253, 247, 0.2);
		font-size: 0.82rem;
		line-height: 1.55;
		color: rgba(255, 253, 247, 0.9);
		max-width: 38rem;
	}

	.panel {
		padding: clamp(1.35rem, 3.6vw, 2rem);
		border-radius: 26px;
		background: var(--paper-2);
		border: 1px solid var(--line);
	}

	.panel-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.panel h2 {
		font-size: clamp(1.25rem, 2.4vw, 1.55rem);
		font-weight: 600;
	}

	.panel-note {
		font-size: 0.72rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	.score-list {
		display: grid;
		gap: 1rem;
		margin-top: 1.4rem;
	}

	.score-top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.4rem;
	}

	.score-name {
		font-size: 0.88rem;
		font-weight: 600;
	}

	.score-value {
		font-family: var(--font-display);
		font-size: 1.05rem;
		font-weight: 600;
	}

	.score-value span {
		font-family: var(--font-sans);
		font-size: 0.7rem;
		font-weight: 500;
		color: var(--ink-faint);
	}

	.score-track {
		height: 9px;
		border-radius: 999px;
		background: rgba(20, 17, 16, 0.08);
		overflow: hidden;
	}

	.score-fill {
		display: block;
		height: 100%;
		border-radius: 999px;
		animation: grow 0.9s var(--ease) both;
		transform-origin: left;
	}

	.tips {
		display: grid;
		gap: 0.1rem;
		margin: 1.2rem 0 0;
		padding: 0;
		list-style: none;
		counter-reset: tips;
	}

	.tips li {
		display: flex;
		gap: 0.9rem;
		padding: 0.85rem 0;
		border-bottom: 1px solid var(--line);
		font-size: 0.9rem;
		line-height: 1.55;
	}

	.tips li:last-child {
		border-bottom: 0;
		padding-bottom: 0;
	}

	.tip-num {
		flex: none;
		font-family: var(--font-display);
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--ink-faint);
		padding-top: 2px;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
	}

	.actions .btn {
		flex: 1 1 auto;
		min-width: 200px;
	}

	.result-foot {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		justify-content: center;
		font-size: 0.74rem;
		color: var(--ink-faint);
		text-align: center;
		padding-top: 0.3rem;
	}

	.quiz-foot {
		padding: 1.4rem 1rem 2rem;
		text-align: center;
		font-size: 0.72rem;
		color: var(--ink-faint);
	}

	/* ---------- Enter animation ---------- */
	.enter {
		animation: enter 0.55s var(--ease) both;
	}

	@keyframes enter {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	@keyframes grow {
		from {
			transform: scaleX(0);
		}
		to {
			transform: scaleX(1);
		}
	}

	/* ---------- Responsive ---------- */
	@media (max-width: 640px) {
		.brand-name {
			display: none;
		}

		.topbar-inner {
			gap: 0.6rem;
		}

		.topbar-status {
			font-size: 0.76rem;
			padding: 0.35rem 0.7rem;
		}

		.card {
			border-radius: 24px;
		}

		.option {
			min-height: 62px;
			font-size: 0.92rem;
		}

		.actions {
			flex-direction: column;
		}

		.actions .btn {
			width: 100%;
			min-width: 0;
		}

		.result-hero {
			border-radius: 24px;
		}

		.panel {
			border-radius: 22px;
		}
	}

	@media (min-width: 1024px) {
		.card {
			width: min(760px, 100%);
		}

		.q-title {
			font-size: clamp(2rem, 2.5vw, 2.4rem);
		}

		.option {
			min-height: 64px;
			font-size: 1rem;
			padding-inline: 1.1rem 1.2rem;
		}

		.field input {
			min-height: 58px;
		}
	}

	@media (min-width: 641px) {
		.enter {
			animation-name: enter-desktop;
		}
	}

	@keyframes enter-desktop {
		from {
			opacity: 0;
			transform: translateY(18px) scale(0.995);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
</style>
