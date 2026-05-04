
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://kegsstxgvrmcmvjmvnki.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlZ3NzdHhndnJtY212am12bmtpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1Nzg1OTgsImV4cCI6MjA5MzE1NDU5OH0.XpFZzJTXEOEuWpsVeFkJDx_ByZieJ9D4aQQXc93TmNM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTable() {
    console.log('Checking tables...');
    
    // Try to select from company_themes
    const { data, error } = await supabase.from('company_themes').select('*').limit(1);
    
    if (error) {
        console.log('Error or table does not exist:', error.message);
    } else {
        console.log('Table company_themes exists!');
        console.log('Data sample:', data);
    }

    // Also check for a general settings table
    const { data: settingsData, error: settingsError } = await supabase.from('settings').select('*').limit(1);
    if (!settingsError) {
        console.log('Table settings exists!');
    } else {
        console.log('Table settings does not exist or error:', settingsError.message);
    }
}

checkTable();
