export type StyleKey = 'visual' | 'auditori' | 'kinestetik';

export interface Question {
	id: number;
	prompt: string;
	options: { style: StyleKey; text: string }[];
}

export const QUESTIONS: Question[] = [
	{
		id: 1,
		prompt: 'Saat belajar materi baru, cara apa yang paling membantumu paham?',
		options: [
			{ style: 'visual', text: 'Melihat gambar, diagram, atau video' },
			{ style: 'auditori', text: 'Mendengarkan penjelasan guru atau podcast' },
			{ style: 'kinestetik', text: 'Langsung mencoba mempraktikkannya' }
		]
	},
	{
		id: 2,
		prompt: 'Apa yang paling mudah kamu ingat dari pelajaran minggu lalu?',
		options: [
			{ style: 'visual', text: 'Tampilan slide dan catatan di papan tulis' },
			{ style: 'auditori', text: 'Kata-kata dan penjelasan gurunya' },
			{ style: 'kinestetik', text: 'Kegiatan atau praktik yang dilakukan di kelas' }
		]
	},
	{
		id: 3,
		prompt: 'Saat menghafal, kamu biasanya…',
		options: [
			{ style: 'visual', text: 'Membaca ulang catatan dan memberi warna atau stabilo' },
			{ style: 'auditori', text: 'Mengucapkan dengan suara keras berulang-ulang' },
			{ style: 'kinestetik', text: 'Berjalan mondar-mandir sambil menghafal' }
		]
	},
	{
		id: 4,
		prompt: 'Di waktu luang, kegiatan apa yang paling kamu sukai?',
		options: [
			{ style: 'visual', text: 'Menonton film atau membaca komik dan buku bergambar' },
			{ style: 'auditori', text: 'Mendengarkan musik atau podcast' },
			{ style: 'kinestetik', text: 'Olahraga atau membuat sesuatu dengan tangan' }
		]
	},
	{
		id: 5,
		prompt: 'Kalau tersesat di tempat baru, apa yang kamu lakukan?',
		options: [
			{ style: 'visual', text: 'Membuka peta dan melihat rute gambarnya' },
			{ style: 'auditori', text: 'Bertanya arah ke orang sekitar' },
			{ style: 'kinestetik', text: 'Langsung berjalan mencoba-coba sampai ketemu' }
		]
	},
	{
		id: 6,
		prompt: 'Saat guru menjelaskan tanpa alat bantu, kamu…',
		options: [
			{ style: 'visual', text: 'Membayangkan gambarnya di kepala' },
			{ style: 'auditori', text: 'Fokus mendengarkan setiap kata' },
			{ style: 'kinestetik', text: 'Sulit diam, ingin cepat praktik' }
		]
	},
	{
		id: 7,
		prompt: 'Catatan belajarmu biasanya terlihat seperti apa?',
		options: [
			{ style: 'visual', text: 'Rapi, penuh coretan, warna, dan diagram' },
			{ style: 'auditori', text: 'Sedikit catatan, lebih suka merekam atau mendengar ulang' },
			{ style: 'kinestetik', text: 'Banyak singkatan dan contoh soal latihan' }
		]
	},
	{
		id: 8,
		prompt: 'Ujian besok dan kamu baru mulai belajar. Strategimu?',
		options: [
			{ style: 'visual', text: 'Membuat rangkuman visual atau mind map' },
			{ style: 'auditori', text: 'Berdiskusi atau menjelaskan ke teman' },
			{ style: 'kinestetik', text: 'Mengerjakan banyak latihan soal langsung' }
		]
	}
];

export interface StyleInfo {
	key: StyleKey;
	name: string;
	short: string;
	tagline: string;
	description: string;
	absorb: string;
	tips: string[];
	examples: string[];
	icon: 'eye' | 'wave' | 'motion';
	color: string;
	tint: string;
}

export const STYLES: Record<StyleKey, StyleInfo> = {
	visual: {
		key: 'visual',
		name: 'Visual',
		short: 'Belajar lewat gambar, warna, dan diagram.',
		tagline: 'Kamu mengingat lewat mata.',
		description:
			'Kamu menyerap informasi paling baik lewat apa yang kamu lihat: gambar, warna, diagram, dan tulisan.',
		absorb: 'melihat gambar, warna, dan diagram',
		tips: [
			'Buat mind map atau rangkuman bergambar untuk tiap bab.',
			'Gunakan stabilo warna berbeda untuk tiap kategori penting.',
			'Tonton video pembelajaran sebelum membaca teks panjang.',
			'Tempel catatan kecil di tempat yang sering kamu lihat.',
			'Ubah rumus atau daftar menjadi tabel dan diagram.'
		],
		examples: ['Mind map', 'Video', 'Stabilo'],
		icon: 'eye',
		color: '#4c49e8',
		tint: '#e9e7ff'
	},
	auditori: {
		key: 'auditori',
		name: 'Auditori',
		short: 'Belajar lewat suara, diskusi, dan penjelasan.',
		tagline: 'Kamu mengingat lewat telinga.',
		description:
			'Kamu menyerap informasi paling baik lewat apa yang kamu dengar: penjelasan, diskusi, dan suara.',
		absorb: 'mendengar penjelasan, diskusi, dan suara',
		tips: [
			'Rekam penjelasan guru (dengan izin) lalu dengarkan ulang.',
			'Jelaskan kembali materi dengan suaramu sendiri, seolah mengajar.',
			'Belajar kelompok dan berdiskusi.',
			'Baca materi dengan suara keras.',
			'Ubah poin penting menjadi jingle atau irama sederhana.'
		],
		examples: ['Rekaman', 'Diskusi', 'Baca keras'],
		icon: 'wave',
		color: '#e4572e',
		tint: '#ffe9df'
	},
	kinestetik: {
		key: 'kinestetik',
		name: 'Kinestetik',
		short: 'Belajar lewat praktik dan gerakan.',
		tagline: 'Kamu mengingat lewat tangan dan tubuh.',
		description:
			'Kamu menyerap informasi paling baik lewat praktik dan gerakan: mencoba langsung, bukan hanya membaca.',
		absorb: 'mempraktikkan langsung dan bergerak',
		tips: [
			'Perbanyak latihan soal dan praktik, bukan membaca ulang.',
			'Belajar dengan jeda gerak singkat tiap 20–25 menit.',
			'Gunakan alat peraga atau simulasi saat mempelajari konsep.',
			'Berjalan sambil menghafal.',
			'Buat proyek kecil dari materi yang dipelajari.'
		],
		examples: ['Latihan soal', 'Proyek', 'Jalan kaki'],
		icon: 'motion',
		color: '#16795a',
		tint: '#dff3e8'
	}
};

export const STYLE_ORDER: StyleKey[] = ['visual', 'auditori', 'kinestetik'];
