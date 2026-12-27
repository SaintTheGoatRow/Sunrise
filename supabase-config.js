window.SUPABASE_URL = 'https://pxndnctutxxgkrnfcyyu.supabase.co';
window.SUPABASE_ANON_KEY = 'sb_publishable_6eOgwgVhs7pr5-ibe0cSpQ_78eP9kGc';

const supabaseConfigured =
  Boolean(window.SUPABASE_URL) &&
  Boolean(window.SUPABASE_ANON_KEY) &&
  !window.SUPABASE_URL.includes('YOUR-PROJECT-REF') &&
  !window.SUPABASE_ANON_KEY.includes('YOUR-ANON');

window.db =
  supabaseConfigured && window.supabase
    ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY)
    : null;
