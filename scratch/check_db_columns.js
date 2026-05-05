const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function checkColumns() {
    const { data, error } = await supabase.from('company_themes').select('*').limit(1).single();
    if (error) {
        console.error(error);
        return;
    }
    console.log('Columns in company_themes:', Object.keys(data));
}

checkColumns();
