<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { captureAttribution, initPixel, track } from '#lib/analytics';

	let { children } = $props();

	let firstPageView = true;

	onMount(() => {
		captureAttribution();
		initPixel(import.meta.env.VITE_META_PIXEL_ID ?? '');
	});

	afterNavigate(() => {
		track('PageView');
		if (firstPageView) firstPageView = false;
	});
</script>

{@render children()}
