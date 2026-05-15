import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkProducts() {
    const { data, error, count } = await supabase
        .from('products')
        .select('*', { count: 'exact' });

    if (error) {
        console.error('Error fetching products:', error);
        return;
    }

    console.log('Total products in database:', count);
    if (data) {
        const inStock = data.filter(p => p.quantity > 0).length;
        console.log('Products with quantity > 0:', inStock);
        if (data.length > 0) {
            console.log('Sample product:', JSON.stringify(data[0], null, 2));
        }
    }
}

checkProducts();
