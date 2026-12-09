import type { Attribution } from './analytics';

const LEADS_KEY = 'belajarpas.leads.v1';
const MAX_LEADS = 200;

export interface LeadRecord {
	id: string;
	nama: string;
	email: string;
	gaya_dominan: string;
	skor_visual: number;
	skor_auditori: number;
	skor_kinestetik: number;
	created_at: string;
	utm: Attribution;
}

export function getLeads(): LeadRecord[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = JSON.parse(localStorage.getItem(LEADS_KEY) ?? '[]');
		return Array.isArray(raw) ? (raw as LeadRecord[]) : [];
	} catch {
		return [];
	}
}

export function saveLead(lead: Omit<LeadRecord, 'id' | 'created_at'>): LeadRecord {
	const record: LeadRecord = {
		...lead,
		id:
			typeof crypto !== 'undefined' && 'randomUUID' in crypto
				? crypto.randomUUID()
				: String(Date.now()),
		created_at: new Date().toISOString()
	};

	if (typeof window !== 'undefined') {
		const leads = [record, ...getLeads()].slice(0, MAX_LEADS);
		try {
			localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
		} catch {
			/* mode privat: hasil tetap tampil, data tidak tersimpan */
		}
	}

	return record;
}

export function getLastLead(): LeadRecord | null {
	return getLeads()[0] ?? null;
}

export function clearLeads(): void {
	if (typeof window === 'undefined') return;
	try {
		localStorage.removeItem(LEADS_KEY);
	} catch {
		/* abaikan */
	}
}

export function isValidEmail(value: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim());
}
