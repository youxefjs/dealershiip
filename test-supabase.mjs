import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wkouxdfocawvceghqjyu.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indrb3V4ZGZvY2F3dmNlZ2hxanl1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0ODMyOTEsImV4cCI6MjEwMjA1OTI5MX0.SfNVAbN-D0Iy2SpiDmP8GU1meWpzisbEHarSH8otSng'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function test() {
  console.log('Testing insert...')
  const { data, error } = await supabase.from('bookings').insert([{
    type: 'visit',
    car_label: 'Test Car',
    date: '2026-08-13',
    time: '09:30',
    name: 'Test User',
    email: 'test@example.com',
    phone: '123',
    status: 'pending'
  }])
  console.log('Insert Error:', error)
  console.log('Insert Data:', data)

  console.log('Testing select...')
  const { data: fetch, error: fetchErr } = await supabase.from('bookings').select('*').limit(1)
  console.log('Select Error:', fetchErr)
  console.log('Select Data:', fetch)
}

test()
