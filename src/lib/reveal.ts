/** Action: fade-up saat elemen masuk viewport (IntersectionObserver, tanpa scroll listener). */
export function reveal(node: HTMLElement, options: { delay?: number } = {}) {
	node.classList.add('reveal');
	if (options.delay) node.style.setProperty('--reveal-delay', `${options.delay}ms`);

	if (typeof IntersectionObserver === 'undefined') {
		node.classList.add('is-visible');
		return {};
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					node.classList.add('is-visible');
					observer.unobserve(node);
				}
			}
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
	);

	observer.observe(node);

	return {
		destroy() {
			observer.disconnect();
		}
	};
}
