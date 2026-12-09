<script lang="ts">
	type IconName =
		| 'arrow-right'
		| 'arrow-left'
		| 'arrow-up-right'
		| 'spark'
		| 'clock'
		| 'check'
		| 'eye'
		| 'wave'
		| 'motion'
		| 'smartphone'
		| 'lock'
		| 'share'
		| 'restart'
		| 'bulb'
		| 'chart'
		| 'list'
		| 'user'
		| 'shield'
		| 'play';

	let { name, size = 20, stroke = 1.5, label = '' }: {
		name: IconName;
		size?: number;
		stroke?: number;
		label?: string;
	} = $props();

	const paths: Record<IconName, string> = {
		'arrow-right': '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
		'arrow-left': '<path d="M20 12H5"/><path d="M11 6l-6 6 6 6"/>',
		'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
		spark: '<path d="M12 3.5l1.7 4.6 4.8 1.7-4.8 1.7L12 16.1l-1.7-4.6L5.5 9.8l4.8-1.7L12 3.5Z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z"/>',
		clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
		check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
		eye: '<path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="3"/>',
		wave: '<path d="M3.5 11v2"/><path d="M7.5 8v8"/><path d="M11.5 4.5v15"/><path d="M15.5 8v8"/><path d="M19.5 10.5v3"/>',
		motion: '<path d="M3 14h3.2l2.3-6 3.4 9.5 2.4-6H21"/>',
		smartphone: '<rect x="7" y="2.8" width="10" height="18.4" rx="2.6"/><path d="M11 18.6h2"/>',
		lock: '<rect x="4.8" y="10.2" width="14.4" height="10" rx="3"/><path d="M8.4 10.2V8a3.6 3.6 0 0 1 7.2 0v2.2"/>',
		share: '<path d="M12 15.5V3.8"/><path d="m8.4 7.2 3.6-3.4 3.6 3.4"/><path d="M5.5 13.5v4.7a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-4.7"/>',
		restart: '<path d="M4.5 11.5a7.5 7.5 0 1 1 2.2 6"/><path d="M4.5 5.5v6h6"/>',
		bulb: '<path d="M9.4 18.2h5.2"/><path d="M10.6 21h2.8"/><path d="M12 3a6 6 0 0 0-3.4 10.9c.5.4.9 1.1.9 1.8v.5h5v-.5c0-.7.4-1.4.9-1.8A6 6 0 0 0 12 3Z"/>',
		chart: '<path d="M4.5 20V11"/><path d="M12 20V4.5"/><path d="M19.5 20v-6"/>',
		list: '<path d="M8.5 6.5h11"/><path d="M8.5 12h11"/><path d="M8.5 17.5h11"/><path d="M4.5 6.5h.01"/><path d="M4.5 12h.01"/><path d="M4.5 17.5h.01"/>',
		user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.2a7.4 7.4 0 0 1 14.4 0"/>',
		shield: '<path d="M12 3.2 19 6v6c0 4.2-3 7.3-7 8.8-4-1.5-7-4.6-7-8.8V6l7-2.8Z"/><path d="m9 12 2.2 2.2L15.2 10"/>',
		play: '<path d="M8.5 5.2 19 12 8.5 18.8V5.2Z"/>'
	};
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width={stroke}
	stroke-linecap="round"
	stroke-linejoin="round"
	role={label ? 'img' : undefined}
	aria-label={label || undefined}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"
>
	{@html paths[name]}
</svg>
