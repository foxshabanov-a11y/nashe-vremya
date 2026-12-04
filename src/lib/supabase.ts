import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qifmxjdnkkaeeetudetn.supabase.co/rest/v1';
const supabaseAnonKey = 'sb_publishable_SHVGOQSmNbvDL8_fRgYOIw_gHRoumnO';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
