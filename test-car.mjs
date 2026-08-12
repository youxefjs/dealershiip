import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wkouxdfocawvceghqjyu.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indrb3V4ZGZvY2F3dmNlZ2hxanl1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0ODMyOTEsImV4cCI6MjEwMjA1OTI5MX0.SfNVAbN-D0Iy2SpiDmP8GU1meWpzisbEHarSH8otSng'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function test() {
  console.log('Testing car insert...')
  const { data, error } = await supabase.from('cars').insert([{
    make: 'TestMake',
    model: 'TestModel',
    year: 2024,
    price: 50000,
    condition: 'New',
    body: 'Sedan',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: 0,
    seats: 5,
    power: 400,
    drivetrain: 'AWD',
    image: 'https://test.com/image.jpg',
    blurb: 'Test blurb',
    status: 'available',
    featured: false
  }]).select()
  console.log('Insert Error:', error)
  console.log('Insert Data:', data)

  console.log('Testing car fetch...')
  const { data: fetch, error: fetchErr } = await supabase.from('cars').select('*').limit(1)
  console.log('Fetch Error:', fetchErr)
  console.log('Fetch Data:', fetch)
}

test()
