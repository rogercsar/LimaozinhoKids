import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Manually read .env.local to avoid dependency issues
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

console.log('Supabase URL:', supabaseUrl);

const supabase = createClient(supabaseUrl, supabaseKey);

async function testCatalogQuery() {
    console.log('Testing query: select(*, categories(name), colors(name), sizes(name))');
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*, categories(name), colors(name), sizes(name)')
            .order('name');

        if (error) {
            console.error('Query failed:', error);
        } else {
            console.log('Query successful. Items found:', data?.length);
            if (data && data.length > 0) {
                console.log('First item:', JSON.stringify(data[0], null, 2));
            }
        }
    } catch (e) {
        console.error('Exception during query:', e);
    }
}

testCatalogQuery();
