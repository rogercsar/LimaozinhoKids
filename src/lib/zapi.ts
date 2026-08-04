import { supabase } from './supabase';
import { WhatsAppService } from '@/services/whatsapp/WhatsAppService';

const whatsappService = new WhatsAppService();

export async function sendZApiMessage(text: string, customRecipient?: string) {
    try {
        let recipient = customRecipient;

        if (!recipient) {
            const { data } = await supabase
                .from('company_themes')
                .select('zapi_recipient')
                .eq('id', '00000000-0000-0000-0000-000000000001')
                .single();

            recipient = data?.zapi_recipient;
        }

        let cleanRecipient = (recipient || '556592693812').replace(/\D/g, '');
        if (cleanRecipient.length >= 10 && !cleanRecipient.startsWith('55')) {
            cleanRecipient = '55' + cleanRecipient;
        }

        await whatsappService.sendMessage(cleanRecipient, text);
        return { success: true };
    } catch (error) {
        console.error('❌ WhatsApp Exception:', error);
        return { success: false, error };
    }
}
