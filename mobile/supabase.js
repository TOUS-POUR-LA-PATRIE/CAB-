import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://supabase.co';
const SUPABASE_ANON_KEY = 'VOTRE-CLE-PUBLIQUE-ANON';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
