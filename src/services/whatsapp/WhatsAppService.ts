import { MessageProvider } from './MessageProvider';

export class WhatsAppService implements MessageProvider {
  private apiUrl: string;
  private apiKey: string;
  private instanceName: string;

  constructor(instanceName?: string) {
    this.apiUrl = (process.env.EVOLUTION_API_URL || 'https://apiwhats.kodeisistemas.com.br').replace(/\/$/, '');
    this.apiKey = process.env.EVOLUTION_API_KEY || 'PYMFhnH0raWYgGuvcBP80FSU8vbtBGh8KaJNG5JAGlVbZ92';
    this.instanceName = instanceName || process.env.EVOLUTION_INSTANCE || 'rendacafe_1';
  }

  public async sendMessage(to: string, message: string, retries = 2): Promise<void> {
    const formattedNumber = this.formatNumber(to);

    for (let i = 0; i < retries; i++) {
      try {
        console.log(`[WhatsAppService] [Tentativa ${i + 1}] Enviando para ${formattedNumber}...`);
        
        const response = await fetch(`${this.apiUrl}/message/sendText/${this.instanceName}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': this.apiKey,
          },
          body: JSON.stringify({
            number: formattedNumber,
            text: message,
            linkPreview: false
          })
        });

        if (response.ok) {
          console.log(`[WhatsAppService] ✅ Sucesso: ${formattedNumber}`);
          return;
        }

        const errorData = await response.json().catch(() => ({}));
        console.error(`[WhatsAppService] ❌ Erro Evolution (${response.status}):`, errorData);
        
        if (i === retries - 1) {
          throw new Error(`Erro na Evolution API: ${JSON.stringify(errorData)}`);
        }

      } catch (error: any) {
        console.error(`[WhatsAppService] ❌ Falha na tentativa ${i + 1}:`, error.message);
        if (i === retries - 1) throw error;
      }

      if (i < retries - 1) await this.delay(2000);
    }
  }

  public async sendMedia(to: string, base64Data: string, filename: string, caption?: string): Promise<void> {
    const formattedNumber = this.formatNumber(to);
    const base64 = base64Data.split(',').pop() || base64Data;

    try {
      console.log(`[WhatsAppService] Enviando como DOCUMENTO para ${formattedNumber}...`);
      const response = await fetch(`${this.apiUrl}/message/sendMedia/${this.instanceName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.apiKey,
        },
        body: JSON.stringify({
          number: formattedNumber,
          mediatype: 'document',
          mimetype: 'image/jpeg',
          caption: caption || '',
          media: base64,
          fileName: filename.endsWith('.jpg') ? filename : `${filename}.jpg`
        })
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        console.error('[WhatsAppService] Erro na Evolution:', JSON.stringify(error));
        throw new Error(`Erro na Evolution API: ${JSON.stringify(error)}`);
      }
      
      console.log(`[WhatsAppService] ✅ Enviado.`);
    } catch (error: any) {
      console.error(`[WhatsAppService] ❌ Erro:`, error.message);
      throw error;
    }
  }

  public async getChats(): Promise<any[]> {
    try {
      const response = await fetch(`${this.apiUrl}/chat/findChats/${this.instanceName}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'apikey': this.apiKey 
        },
        body: JSON.stringify({})
      });

      if (!response.ok) throw new Error('Erro ao buscar conversas');
      const data = await response.json();
      return Array.isArray(data) ? data : (data.response || []);
    } catch (error) {
      console.error('[WhatsAppService] Erro ao buscar chats:', error);
      return [];
    }
  }

  public async getMessages(number: string): Promise<any[]> {
    try {
      // Normaliza o número para a busca
      const cleanNumber = number.replace(/\D/g, '');
      const response = await fetch(`${this.apiUrl}/chat/findMessages/${this.instanceName}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'apikey': this.apiKey 
        },
        body: JSON.stringify({
          where: {
            remoteJid: cleanNumber.includes('@') ? cleanNumber : `${cleanNumber}@s.whatsapp.net`
          }
        })
      });

      if (!response.ok) throw new Error('Erro ao buscar mensagens');
      const data = await response.json();
      // A Evolution v2 retorna as mensagens em data.messages ou data.response.messages
      return data.messages || data.response?.messages || [];
    } catch (error) {
      console.error('[WhatsAppService] Erro ao buscar mensagens:', error);
      return [];
    }
  }

  public async sendBulkMessages(messages: { to: string; message: string }[]): Promise<void> {
    for (const msg of messages) {
      await this.sendMessage(msg.to, msg.message, 2);
      await this.delay(1000);
    }
  }

  private formatNumber(number: string): string {
    let cleanNumber = number.replace(/\D/g, '');
    
    // Normalização para o Brasil
    if (cleanNumber.length <= 11) {
        // Se começar com 0 (ex: 065...), remove o 0
        if (cleanNumber.startsWith('0')) cleanNumber = cleanNumber.substring(1);
        cleanNumber = `55${cleanNumber}`;
    }
    
    return cleanNumber;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
