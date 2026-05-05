
import { supabase } from './supabase';

export async function sendZApiMessage(text: string, customRecipient?: string) {
    try {
        // Fetch current config from Supabase
        const { data: config, error: configError } = await supabase
            .from('company_themes')
            .select('zapi_instance_id, zapi_token, zapi_client_token, zapi_recipient')
            .eq('id', '00000000-0000-0000-0000-000000000001')
            .single();

        if (configError || !config?.zapi_instance_id || !config?.zapi_token) {
            console.error('Z-API config missing or error:', configError);
            return { success: false, error: 'Configuração Z-API não encontrada' };
        }

        let recipient = customRecipient || config.zapi_recipient || '5565999086582';
        recipient = recipient.replace(/\D/g, '');

        // Auto-prepend 55 for Brazil if it's missing and looks like a Brazilian number
        if (recipient.length >= 10 && !recipient.startsWith('55')) {
            recipient = '55' + recipient;
        }

        const headers: any = {
            'Content-Type': 'application/json'
        };
        if (config.zapi_client_token) {
            headers['Client-Token'] = config.zapi_client_token;
        }

        const response = await fetch(`https://api.z-api.io/instances/${config.zapi_instance_id}/token/${config.zapi_token}/send-text`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                phone: recipient,
                message: text
            })
        });

        const data = await response.json();
        
        if (!response.ok) {
            console.error('❌ Z-API Error Response:', data);
        }

        return { success: response.ok, data };
    } catch (error) {
        console.error('❌ Z-API Exception:', error);
        return { success: false, error };
    }
}
