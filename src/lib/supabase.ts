import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// null until both values are set (see supabase/README.md), so pages can say so.
export const supabase = url && key ? createClient(url, key) : null
