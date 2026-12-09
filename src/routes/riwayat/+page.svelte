<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Icon from '#lib/Icon.svelte';
	import { STYLES, STYLE_ORDER, type StyleKey } from '#lib/data';
	import { clearLeads, getLeads, type LeadRecord } from '#lib/storage';
	import { reveal } from '#lib/reveal';

	let leads = $state<LeadRecord[]>([]);
	let loaded = $state(false);
	let askClear = $state(false);

	const dateFmt = new Intl.DateTimeFormat('id-ID', {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	});
	const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });

	onMount(() => {
		leads = getLeads();
		loaded = true;
	});

	const total = $derived(leads.length);

	/* Hitung tiap kuis satu kali saja, memakai gaya pertama pada labelnya
	   ("Visual–Auditori" dihitung sebagai Visual). Kalau semua gaya pada label
	   dihitung, jumlahnya bisa melebihi jumlah kuis. */
	function primaryKey(label: string): StyleKey | null {
		const lower = label.toLowerCase();
		let found: { key: StyleKey; at: number } | null = null;
		for (const key of STYLE_ORDER) {
			const at = lower.indexOf(key);
			if (at !== -1 && (!found || at < found.at)) found = { key, at };
		}
		return found ? found.key : null;
	}

	const topStyle = $derived.by(() => {
		const counts: Record<StyleKey, number> = { visual: 0, auditori: 0, kinestetik: 0 };
		for (const lead of leads) {
			const key = primaryKey(lead.gaya_dominan);
			if (key) counts[key] += 1;
		}
		let best: StyleKey = 'visual';
		for (const key of STYLE_ORDER) if (counts[key] > counts[best]) best = key;
		return counts[best] > 0 ? { name: STYLES[best].name, count: counts[best] } : null;
	});

	function accentOf(label: string): string {
		const key = primaryKey(label);
		return key ? STYLES[key].color : 'var(--ink)';
	}

	function formatDate(iso: string): string {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return 'Tanggal tidak diketahui';
		return `${dateFmt.format(date)} · ${timeFmt.format(date)}`;
	}

	function sourceOf(lead: LeadRecord): string | null {
		const utm = lead.utm ?? {};
		const value = utm.utm_source ?? utm.fbclid ?? utm.gclid ?? utm.ttclid ?? utm.msclkid;
		if (!value) return null;
		const label = utm.utm_source ? value : 'iklan';
		const campaign = utm.utm_campaign ? ` · ${utm.utm_campaign}` : '';
		return `${label}${campaign}`;
	}

	function onClear() {
		if (!askClear) {
			askClear = true;
			setTimeout(() => (askClear = false), 4000);
			return;
		}
		clearLeads();
		leads = [];
		askClear = false;
	}
</script>

<svelte:head>
	<title>Riwayat Hasil — BelajarPas</title>
	<meta
		name="description"
		content="Semua hasil kuis gaya belajar yang tersimpan di perangkat ini, lengkap dengan skor dan tanggalnya."
	/>
</svelte:head>

<div class="page">
	<header class="topbar">
		<div class="wrap topbar-inner">
			<button class="icon-btn" onclick={() => goto('/')} aria-label="Kembali ke halaman utama">
				<Icon name="arrow-left" size={20} />
			</button>

			<p class="topbar-label">Riwayat</p>

			<a class="brand" href="/" aria-label="BelajarPas, ke halaman utama">
				<span class="brand-mark" aria-hidden="true"><span></span></span>
				<span class="brand-name">BelajarPas</span>
			</a>
		</div>
	</header>

	<main class="wrap main">
		<div class="intro" use:reveal>
			<p class="eyebrow">Di perangkat ini</p>
			<h1>Riwayat hasilmu</h1>
			<p class="intro-sub">
				Semua hasil kuis yang tersimpan di browser ini. Tidak ada yang dikirim ke server, jadi riwayat
				hilang kalau data browser dibersihkan.
			</p>
		</div>

		{#if loaded && leads.length > 0}
			<div class="summary" use:reveal={{ delay: 80 }}>
				<div class="stat">
					<span class="stat-num">{total}</span>
					<span class="stat-label">Kuis selesai</span>
				</div>
				<div class="stat">
					<span class="stat-num stat-num--text">{topStyle ? topStyle.name : '—'}</span>
					<span class="stat-label">
						{topStyle ? `Paling sering · ${topStyle.count} dari ${total} kuis` : 'Belum ada'}
					</span>
				</div>
				<div class="stat">
					<span class="stat-num stat-num--text">{formatDate(leads[0].created_at).split(' · ')[0]}</span>
					<span class="stat-label">Hasil terakhir</span>
				</div>
				<div class="summary-actions">
					<button class="btn btn--sm" onclick={() => goto('/kuis')}>
						Kuis lagi
						<span class="dot"><Icon name="arrow-right" size={16} /></span>
					</button>
					<button class="clear-btn" class:ask={askClear} onclick={onClear}>
						{askClear ? 'Tekan lagi untuk hapus' : 'Hapus riwayat'}
					</button>
				</div>
			</div>

			<ol class="list">
				{#each leads as lead, i (lead.id)}
					{@const accent = accentOf(lead.gaya_dominan)}
					{@const source = sourceOf(lead)}
					<li class="row" style={`--accent:${accent}`} use:reveal={{ delay: Math.min(i, 6) * 70 }}>
						<div class="row-main">
							<span class="row-avatar" aria-hidden="true">
								<Icon name="user" size={18} />
							</span>
							<div>
								<h2>{lead.nama}</h2>
								<p class="row-date">{formatDate(lead.created_at)}</p>
							</div>
						</div>

						<div class="row-result">
							<span class="result-pill">{lead.gaya_dominan}</span>
							{#if source}
								<span class="source-pill">
									<Icon name="chart" size={12} />
									{source}
								</span>
							{/if}
						</div>

						<div class="row-scores">
							{#each STYLE_ORDER as key}
								<span class="score">
									<span class="score-dot" style={`background:${STYLES[key].color}`}></span>
									{STYLES[key].name}
									<strong>
										{key === 'visual'
											? lead.skor_visual
											: key === 'auditori'
												? lead.skor_auditori
												: lead.skor_kinestetik}
									</strong>
								</span>
							{/each}
						</div>
					</li>
				{/each}
			</ol>

			<div class="more">
				<p>Mau hasil baru? Kuisnya cuma dua menit.</p>
				<button class="btn btn--lime" onclick={() => goto('/kuis')}>
					Mulai kuis gratis
					<span class="dot"><Icon name="arrow-right" size={18} /></span>
				</button>
			</div>
		{:else if loaded}
			<div class="empty" use:reveal>
				<span class="empty-icon"><Icon name="list" size={26} /></span>
				<h2>Belum ada hasil di sini</h2>
				<p>
					Setelah kamu menyelesaikan kuis, hasil dan skormu akan muncul di halaman ini. Bisa kamu buka
					lagi kapan saja.
				</p>
				<button class="btn" onclick={() => goto('/kuis')}>
					Mulai kuis pertama
					<span class="dot"><Icon name="arrow-right" size={18} /></span>
				</button>
			</div>
		{/if}
	</main>

	<footer class="foot">
		<p><Icon name="lock" size={14} /> Riwayat hanya tersimpan di browser perangkat ini.</p>
	</footer>
</div>

<style>
	.page {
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

	.topbar-label {
		padding: 0.4rem 0.9rem;
		border-radius: 999px;
		background: rgba(255, 253, 247, 0.72);
		border: 1px solid var(--line);
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}

	.icon-btn {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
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

	/* ---------- Layout ---------- */
	.main {
		flex: 1;
		width: min(940px, 100% - 2.6rem);
		padding-block: clamp(2rem, 5vw, 3.6rem) 3rem;
	}

	.intro h1 {
		margin-top: 1.1rem;
		font-size: clamp(2.2rem, 4.6vw, 3.4rem);
		font-weight: 500;
		letter-spacing: -0.04em;
		line-height: 1;
	}

	.intro-sub {
		margin-top: 1rem;
		max-width: 40rem;
		font-size: 0.95rem;
		line-height: 1.65;
		color: var(--ink-soft);
	}

	/* ---------- Summary ---------- */
	.summary {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
		align-items: center;
		gap: 1.2rem 1.5rem;
		margin-top: clamp(1.6rem, 3vw, 2.4rem);
		padding: 1.15rem 1.25rem;
		border-radius: 24px;
		background: var(--paper-2);
		border: 1px solid var(--line);
		box-shadow: 0 40px 80px -70px rgba(20, 17, 16, 0.9);
	}

	.stat {
		display: grid;
		gap: 0.1rem;
		padding-right: 1rem;
		border-right: 1px solid var(--line);
	}

	.stat:last-of-type {
		border-right: 0;
	}

	.stat-num {
		font-family: var(--font-display);
		font-size: 1.85rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		line-height: 1.05;
	}

	.stat-num--text {
		font-size: 1.2rem;
	}

	.stat-label {
		font-size: 0.72rem;
		line-height: 1.3;
		color: var(--ink-faint);
	}

	.summary-actions {
		display: grid;
		gap: 0.5rem;
		justify-items: end;
	}

	.btn--sm {
		min-height: 44px;
		padding: 0.3rem 0.35rem 0.3rem 1rem;
		font-size: 0.85rem;
	}

	.btn--sm .dot {
		width: 30px;
		height: 30px;
	}

	.clear-btn {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--ink-faint);
		text-decoration: underline;
		text-decoration-color: rgba(20, 17, 16, 0.24);
		text-underline-offset: 3px;
		transition: color 0.3s var(--ease);
	}

	.clear-btn:hover {
		color: var(--coral);
	}

	.clear-btn.ask {
		color: var(--coral);
		text-decoration-color: var(--coral);
	}

	/* ---------- List ---------- */
	.list {
		display: grid;
		gap: 0.75rem;
		margin: clamp(1.6rem, 3vw, 2.2rem) 0 0;
		padding: 0;
		list-style: none;
	}

	.row {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas:
			'main result'
			'scores scores';
		align-items: center;
		gap: 0.9rem 1.2rem;
		padding: 1.15rem 1.25rem;
		border-radius: 22px;
		background: var(--paper-2);
		border: 1px solid var(--line);
		box-shadow: 0 30px 60px -62px rgba(20, 17, 16, 0.9);
		overflow: hidden;
		transition:
			transform 0.5s var(--ease),
			border-color 0.5s var(--ease);
	}

	.row::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: 4px;
		background: var(--accent);
	}

	.row:hover {
		transform: translateY(-2px);
		border-color: var(--line-strong);
	}

	.row-main {
		grid-area: main;
		display: flex;
		align-items: center;
		gap: 0.85rem;
		min-width: 0;
	}

	.row-avatar {
		display: grid;
		place-items: center;
		flex: none;
		width: 40px;
		height: 40px;
		border-radius: 13px;
		background: var(--paper);
		border: 1px solid var(--line);
		color: var(--ink-soft);
	}

	.row h2 {
		font-family: var(--font-sans);
		font-size: 0.98rem;
		font-weight: 700;
		letter-spacing: -0.01em;
		line-height: 1.25;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.row-date {
		margin-top: 0.15rem;
		font-size: 0.75rem;
		color: var(--ink-faint);
	}

	.row-result {
		grid-area: result;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: 0.4rem;
	}

	.result-pill {
		padding: 0.32rem 0.7rem;
		border-radius: 999px;
		background: color-mix(in srgb, var(--accent) 12%, transparent);
		color: var(--accent);
		font-size: 0.78rem;
		font-weight: 700;
		white-space: nowrap;
	}

	.source-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.3rem 0.6rem;
		border-radius: 999px;
		border: 1px solid var(--line);
		font-size: 0.66rem;
		color: var(--ink-faint);
		max-width: 12rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.row-scores {
		grid-area: scores;
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.1rem;
		padding-top: 0.85rem;
		border-top: 1px solid var(--line);
	}

	.score {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.75rem;
		color: var(--ink-soft);
	}

	.score strong {
		color: var(--ink);
		font-weight: 700;
	}

	.score-dot {
		width: 7px;
		height: 7px;
		border-radius: 999px;
	}

	/* ---------- More / empty ---------- */
	.more {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.2rem;
		flex-wrap: wrap;
		margin-top: 1.4rem;
		padding: 1.2rem 1.4rem;
		border-radius: 24px;
		background: var(--lime);
		border: 1px solid rgba(20, 17, 16, 0.12);
	}

	.more p {
		font-family: var(--font-display);
		font-size: 1.1rem;
		color: rgba(20, 17, 16, 0.86);
	}

	.empty {
		max-width: 620px;
		margin: clamp(1.8rem, 4vw, 2.8rem) auto 0;
		padding: clamp(2rem, 5vw, 3rem);
		border-radius: 28px;
		background: var(--paper-2);
		border: 1px dashed var(--line-strong);
		text-align: center;
		display: grid;
		justify-items: center;
		gap: 0.7rem;
	}

	.empty-icon {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		border-radius: 18px;
		background: var(--paper);
		border: 1px solid var(--line);
	}

	.empty h2 {
		font-size: clamp(1.3rem, 2.6vw, 1.7rem);
		font-weight: 600;
	}

	.empty p {
		max-width: 30rem;
		font-size: 0.88rem;
		line-height: 1.6;
		color: var(--ink-soft);
	}

	.empty .btn {
		margin-top: 0.6rem;
	}

	.foot {
		padding: 1.2rem 1rem 2rem;
		text-align: center;
	}

	.foot p {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.72rem;
		color: var(--ink-faint);
	}

	/* ---------- Responsive ---------- */
	@media (max-width: 760px) {
		.summary {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.summary-actions {
			grid-column: 1 / -1;
			justify-items: stretch;
			grid-auto-flow: column;
			align-items: center;
			padding-top: 0.9rem;
			border-top: 1px solid var(--line);
		}

		.clear-btn {
			justify-self: end;
		}
	}

	@media (max-width: 560px) {
		.brand-name {
			display: none;
		}

		.main {
			width: calc(100% - 2rem);
		}

		.row {
			grid-template-columns: 1fr;
			grid-template-areas:
				'main'
				'result'
				'scores';
			gap: 0.7rem;
			padding: 1rem 1.05rem;
			border-radius: 20px;
		}

		.row-result {
			justify-content: flex-start;
		}

		.summary {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.9rem 1rem;
		}

		.stat:nth-child(2) {
			border-right: 0;
		}

		.stat:nth-child(3) {
			grid-column: 1 / -1;
			padding-top: 0.8rem;
			border-top: 1px solid var(--line);
			border-right: 0;
		}

		.summary-actions {
			grid-column: 1 / -1;
			grid-auto-flow: row;
			justify-items: start;
		}

		.clear-btn {
			justify-self: start;
		}

		.more {
			align-items: flex-start;
			flex-direction: column;
		}

		.more .btn {
			width: 100%;
		}
	}
</style>
