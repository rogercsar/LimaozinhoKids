import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
    const parts = line.split('=');
    if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join('=').trim();
        env[key] = value;
    }
});

const supabaseUrl = env['NEXT_PUBLIC_SUPABASE_URL'];
const serviceKey = env['SUPABASE_SERVICE_ROLE_KEY'];
const supabase = createClient(supabaseUrl, serviceKey);

async function checkColumns() {
    // There isn't a direct way to list columns via JS client easily,
    // but we can try to query a specific column name like 'company_id'.
    const { data, error } = await supabase
        .from('products')
        .select('company_id')
        .limit(1);

    if (error) {
        console.log('company_id column NOT found or error:', error.message);
    } else {
        console.log('company_id column FOUND.');
    }
}

checkColumns();
