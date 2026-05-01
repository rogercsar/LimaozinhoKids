
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Basic env parser
const envPath = path.resolve(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) env[key.trim()] = value.trim();
});

const supabaseUrl = env['NEXT_PUBLIC_SUPABASE_URL'];
const supabaseAnonKey = env['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkColumns() {
    console.log('--- Checking financial_transactions ---');
    const { data: finData, error: finError } = await supabase.from('financial_transactions').select('*').limit(1);
    if (finError) console.error('Finance Error:', finError.message);
    else if (finData && finData.length > 0) console.log('Finance Columns:', Object.keys(finData[0]));
    else console.log('Finance Table is empty');

    console.log('\n--- Checking deliveries ---');
    const { data: delData, error: delError } = await supabase.from('deliveries').select('*').limit(1);
    if (delError) console.error('Delivery Error:', delError.message);
    else if (delData && delData.length > 0) console.log('Delivery Columns:', Object.keys(delData[0]));
    else console.log('Delivery Table is empty');
}

checkColumns();
