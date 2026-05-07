-- Create notifications table
create table if not exists public.notifications (
    id uuid default uuid_generate_v4() primary key,
    title text not null,
    content text not null,
    type text not null, -- 'cash_closure', 'birthday', 'inventory_alert'
    data jsonb default '{}',
    is_read boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.notifications enable row level security;

-- Policies for notifications
create policy "Users can view their own notifications" 
on public.notifications for select 
using (auth.role() = 'authenticated');

create policy "Users can update their own notifications" 
on public.notifications for update 
using (auth.role() = 'authenticated');

-- Function to generate daily cash closure notification
create or replace function public.generate_daily_cash_closure()
returns void
language plpgsql
security definer
as $$
declare
    v_today date := current_date;
    v_total_amount numeric(10,2);
    v_total_orders integer;
    v_payment_summary text := '';
    v_method_record record;
    v_content text;
begin
    -- Calculate total amount and orders for today
    select coalesce(sum(total_amount), 0), count(*)
    into v_total_amount, v_total_orders
    from public.sales
    where created_at::date = v_today;

    -- Generate summary by payment method
    for v_method_record in (
        select payment_method, sum(total_amount) as total
        from public.sales
        where created_at::date = v_today
        group by payment_method
        order by total desc
    ) loop
        v_payment_summary := v_payment_summary || '• ' || coalesce(v_method_record.payment_method, 'Outros') || ': R$ ' || v_method_record.total::text || E'\n';
    end loop;

    -- Construct the message content
    v_content := '📈 Total Vendido: R$ ' || v_total_amount::text || E'\n' ||
                 '📦 Total de Pedidos: ' || v_total_orders::text || E'\n\n' ||
                 'Detalhamento por Meio de Pagamento:' || E'\n' ||
                 v_payment_summary || E'\n' ||
                 'Relatório gerado automaticamente pelo Renda Café.';

    -- Insert the notification
    insert into public.notifications (title, content, type, data)
    values (
        '💰 Fechamento de Caixa - ' || to_char(v_today, 'DD/MM/YYYY'),
        v_content,
        'cash_closure',
        jsonb_build_object(
            'total_amount', v_total_amount,
            'total_orders', v_total_orders,
            'date', v_today
        )
    );
end;
$$;

-- Schedule the function using pg_cron (if available)
-- Note: This requires the pg_cron extension to be enabled in Supabase
-- select cron.schedule('daily-cash-closure', '0 22 * * *', 'select public.generate_daily_cash_closure()');
