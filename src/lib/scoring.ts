import { QUESTIONS, STYLES, STYLE_ORDER, type StyleKey } from './data';

export interface StyleScore {
	key: StyleKey;
	name: string;
	score: number;
	percent: number;
	color: string;
}

export interface QuizResult {
	dominant: StyleKey[];
	label: string;
	explanation: string;
	tips: string[];
	mixed: boolean;
	scores: StyleScore[];
	topScore: number;
}

/* Stable order: visual, auditori, kinestetik */
export function calculateResult(answers: StyleKey[]): QuizResult {
	const counts: Record<StyleKey, number> = { visual: 0, auditori: 0, kinestetik: 0 };
	for (const answer of answers) {
		if (answer in counts) counts[answer] += 1;
	}

	const topScore = Math.max(...STYLE_ORDER.map((k) => counts[k]));
	const dominant = STYLE_ORDER.filter((k) => counts[k] === topScore);
	// Three-way tie is rare: keep the first style and flag it as mixed.
	const mixed = dominant.length === 3;

	const explanation =
		dominant.length === 1
			? STYLES[dominant[0]].description
			: `Kamu belajar paling baik dengan ${dominant.length === 3 ? 'tiga' : 'dua'} cara: ${dominant
					.slice(0, -1)
					.map((key) => STYLES[key].absorb)
					.join(', ')}${dominant.length === 3 ? ', serta ' : '; serta '}${STYLES[dominant[dominant.length - 1]].absorb}.`;

	let tips: string[];
	if (dominant.length === 1) {
		tips = STYLES[dominant[0]].tips;
	} else {
		tips = [...STYLES[dominant[0]].tips.slice(0, 3), ...STYLES[dominant[1]].tips.slice(0, 2)];
	}

	return {
		dominant,
		label: dominant.map((key) => STYLES[key].name).join('–'),
		explanation,
		tips,
		mixed,
		topScore,
		scores: STYLE_ORDER.map((key) => ({
			key,
			name: STYLES[key].name,
			score: counts[key],
			percent: Math.round((counts[key] / QUESTIONS.length) * 100),
			color: STYLES[key].color
		}))
	};
}
