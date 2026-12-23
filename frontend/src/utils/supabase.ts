import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL  = 'https://cvokrsqpujwyoysievan.supabase.co'
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN2b2tyc3FwdWp3eW95c2lldmFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI0ODQxODQsImV4cCI6MjEwODA2MDE4NH0.RYR4u4Q1SR3w182kxJTi5GRCiCzwICZcP6FWrVs29-A'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON)
