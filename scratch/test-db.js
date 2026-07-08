const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://qbniqsnsnketrnvojhkh.supabase.co';
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFibmlxc25zbmtldHJudm9qaGtoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzQzNzU4MCwiZXhwIjoyMDk5MDEzNTgwfQ.Y_8MJKsTTb32cUgmNKvo3AhGYelUhfsxCYlIaVotjcY';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function test() {
  console.log("Checking for 'menu' table...");
  const { data: menuData, error: menuError } = await supabase.from('menu').select('*').limit(1);
  if (menuError) {
    console.error("Menu query error:", menuError);
  } else {
    console.log("Menu table query success:", menuData);
  }

  console.log("Checking for 'orders' table...");
  const { data: ordersData, error: ordersError } = await supabase.from('orders').select('*').limit(1);
  if (ordersError) {
    console.error("Orders query error:", ordersError);
  } else {
    console.log("Orders table query success:", ordersData);
  }

  console.log("Checking for 'settings' table...");
  const { data: settingsData, error: settingsError } = await supabase.from('settings').select('*').limit(1);
  if (settingsError) {
    console.error("Settings query error:", settingsError);
  } else {
    console.log("Settings table query success:", settingsData);
  }
}

test();
