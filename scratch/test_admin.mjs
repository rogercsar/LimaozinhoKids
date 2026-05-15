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

async function testAdminQuery() {
    const { data, error, count } = await supabase
        .from('products')
        .select('*', { count: 'exact' })
        .limit(1);

    if (error) {
        console.error('Admin query failed:', error);
    } else {
        console.log('Admin query successful. Total items:', count);
        console.log('Sample product:', JSON.stringify(data[0], null, 2));
    }
}

testAdminQuery();
