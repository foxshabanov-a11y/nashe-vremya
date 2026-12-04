import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qifmxjdnnkkaeeetudetn.supabase.co';
const supabaseAnonKey = 'sb_publishable_SHVGOQSmNbvDL8_fRgYOIw_gHRoumnO';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
