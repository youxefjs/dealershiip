import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()
dotenv.config({ path: '.env.local' })

const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_ANON_KEY // Actually we need service_role for bypassing RLS, or we can just use anon key if cars_write policy allows it. 
// Wait, cars_write requires can_add_listings() = true.
// As an anon user, we can't insert cars!
