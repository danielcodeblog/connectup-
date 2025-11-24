import { createClient } from '@supabase/supabase-js';

const PROJECT_URL = 'https://kwzbxjvhmmadbtmjbwvt.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt3emJ4anZobW1hZGJ0bWpid3Z0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwMDU0NTEsImV4cCI6MjA3OTU4MTQ1MX0.27Dn55JN61fGf-NshtqDKOcWDiKOp_ZAj0uvkjm5W4E';

const supabaseUrl = process.env.SUPABASE_URL || PROJECT_URL;
const supabaseKey = process.env.SUPABASE_KEY || ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);
export const isSupabaseConfigured = true;