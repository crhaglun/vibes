import { getDailyBinero } from '$lib/server/binero.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = () => ({ puzzle: getDailyBinero() });
