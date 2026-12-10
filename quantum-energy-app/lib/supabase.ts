//import { createClient } from '@supabase/supabase-js';
//export function supabaseAdmin() {
// const url = process.env.SUPABASE_URL;
//const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
//  if(!url||!key) throw new Error('Supabase server environment is not configured.');
//  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
//}
import { createClient } from '@supabase/supabase-js';

export function supabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const missing: string[] = [];

  if (!url) missing.push('SUPABASE_URL');
  if (!key) missing.push('SUPABASE_SERVICE_ROLE_KEY');

  if (missing.length > 0) {
    throw new Error(
      `Supabase configuration missing: ${missing.join(', ')}`
    );
  }

  return createClient(url!, key!, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
