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
const supabaseKey = env['NEXT_PUBLIC_SUPABASE_ANON_KEY'];
const supabase = createClient(supabaseUrl, supabaseKey);

async function testSimpleQuery() {
    const { data, error, count } = await supabase
        .from('products')
        .select('*', { count: 'exact' });

    if (error) {
        console.error('Simple query failed:', error);
    } else {
        console.log('Simple query successful. Total items:', count);
    }
}

testSimpleQuery();
