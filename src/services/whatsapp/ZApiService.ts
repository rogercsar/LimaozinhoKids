import { supabase } from '@/lib/supabase';

export class ZApiService {
  private async getConfig() {
    const { data, error } = await supabase
      .from('company_themes')
      .select('zapi_instance_id, zapi_token, zapi_client_token')
      .eq('id', '00000000-0000-0000-0000-000000000001')
      .single();

    if (error || !data?.zapi_instance_id || !data?.zapi_token) {
      throw new Error('Configuração Z-API não encontrada no banco de dados.');
    }

    return data;
  }

  public async sendMessage(to: string, message: string): Promise<void> {
    const config = await this.getConfig();
    const formattedNumber = this.formatNumber(to);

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
        phone: formattedNumber,
        message: message
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Erro Z-API (${response.status}): ${errorData.message || 'Erro desconhecido'}`);
    }
  }

  public async sendBulkMessages(messages: { to: string; message: string }[]): Promise<void> {
    for (const msg of messages) {
      await this.sendMessage(msg.to, msg.message);
      // Pausa de 1s entre mensagens em lote para segurança
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  private formatNumber(number: string): string {
    let cleanNumber = number.replace(/\D/g, '');
    if (cleanNumber.length >= 10 && !cleanNumber.startsWith('55')) {
      cleanNumber = '55' + cleanNumber;
    }
    return cleanNumber;
  }

  public async sendImage(to: string, base64Data: string, caption?: string): Promise<void> {
    const config = await this.getConfig();
    const formattedNumber = this.formatNumber(to);
    
    // O Z-API aceita base64 no campo "image"
    const base64 = base64Data.includes('base64,') 
      ? base64Data.split('base64,')[1] 
      : base64Data;

    const headers: any = {
      'Content-Type': 'application/json'
    };
    if (config.zapi_client_token) {
      headers['Client-Token'] = config.zapi_client_token;
    }

    const response = await fetch(`https://api.z-api.io/instances/${config.zapi_instance_id}/token/${config.zapi_token}/send-image`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        phone: formattedNumber,
        image: `data:image/jpeg;base64,${base64}`,
        caption: caption || ''
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Erro Z-API (${response.status}): ${errorData.message || 'Erro desconhecido'}`);
    }
  }
}
