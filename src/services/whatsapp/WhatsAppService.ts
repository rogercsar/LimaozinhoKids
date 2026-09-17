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
          signal: AbortSignal.timeout(12000),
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

        let errorMessage = `Erro HTTP ${response.status}`;
        try {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || JSON.stringify(errorData);
          } else if (response.status === 522 || response.status === 502 || response.status === 504) {
            errorMessage = `Servidor Evolution API (${this.apiUrl}) indisponível ou fora do ar (Timeout/Status ${response.status}).`;
          }
        } catch {
          if (response.status === 522 || response.status === 502 || response.status === 504) {
            errorMessage = `Servidor Evolution API (${this.apiUrl}) indisponível ou fora do ar (Timeout/Status ${response.status}).`;
          }
        }
        
        console.error(`[WhatsAppService] ❌ Erro Evolution (${response.status}):`, errorMessage);
        
        if (i === retries - 1) {
          throw new Error(errorMessage);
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
      console.log(`[WhatsAppService] Enviando mídia para ${formattedNumber}...`);
      const response = await fetch(`${this.apiUrl}/message/sendMedia/${this.instanceName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.apiKey,
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          number: formattedNumber,
          mediatype: 'image',
          mimetype: 'image/jpeg',
          caption: caption || '',
          media: base64,
          fileName: filename.endsWith('.jpg') ? filename : `${filename}.jpg`
        })
      });

      if (!response.ok) {
        let errorMessage = `Erro HTTP ${response.status}`;
        try {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || JSON.stringify(errorData);
          } else if (response.status === 522 || response.status === 502 || response.status === 504) {
            errorMessage = `Servidor Evolution API (${this.apiUrl}) indisponível ou fora do ar (Timeout/Status ${response.status}).`;
          }
        } catch {
          if (response.status === 522 || response.status === 502 || response.status === 504) {
            errorMessage = `Servidor Evolution API (${this.apiUrl}) indisponível ou fora do ar (Timeout/Status ${response.status}).`;
          }
        }

        console.error('[WhatsAppService] Erro na Evolution:', errorMessage);
        throw new Error(errorMessage);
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

  public async getProfilePictureUrl(number: string): Promise<string | null> {
    try {
      const formattedNumber = this.formatNumber(number);
      const response = await fetch(`${this.apiUrl}/chat/fetchProfilePictureUrl/${this.instanceName}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'apikey': this.apiKey 
        },
        body: JSON.stringify({
          number: formattedNumber
        })
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data.profilePictureUrl || data.picture || data.url || null;
    } catch (error) {
      console.error('[WhatsAppService] Erro ao buscar foto de perfil:', error);
      return null;
    }
  }

  public async getMessages(number: string): Promise<any[]> {
    try {
      let targetJid = number.trim();

      // Se for número puro de dígitos, formata para @s.whatsapp.net
      if (!targetJid.includes('@')) {
        const clean = targetJid.replace(/\D/g, '');
        targetJid = `${clean}@s.whatsapp.net`;
      }

      // Payload 1: where.key.remoteJid (Padrão Evolution API v2)
      let response = await fetch(`${this.apiUrl}/chat/findMessages/${this.instanceName}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'apikey': this.apiKey 
        },
        body: JSON.stringify({
          where: {
            key: {
              remoteJid: targetJid
            }
          },
          count: 100,
          page: 1
        })
      });

      let data = await response.json().catch(() => ({}));
      let msgs = Array.isArray(data) ? data : (data.messages || data.response?.messages || data.records || []);

      // Payload 2: fallback (where.remoteJid)
      if (!Array.isArray(msgs) || msgs.length === 0) {
        response = await fetch(`${this.apiUrl}/chat/findMessages/${this.instanceName}`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'apikey': this.apiKey 
          },
          body: JSON.stringify({
            where: {
              remoteJid: targetJid
            },
            count: 100,
            page: 1
          })
        });
        data = await response.json().catch(() => ({}));
        msgs = Array.isArray(data) ? data : (data.messages || data.response?.messages || data.records || []);
      }

      // Payload 3: se for número brasileiro, testar variação de 9º dígito (55659... <-> 5565...)
      if ((!Array.isArray(msgs) || msgs.length === 0) && targetJid.endsWith('@s.whatsapp.net')) {
        const raw = targetJid.split('@')[0];
        let altRaw = '';
        if (raw.length === 13 && raw.startsWith('55') && raw[4] === '9') {
          altRaw = raw.substring(0, 4) + raw.substring(5);
        } else if (raw.length === 12 && raw.startsWith('55')) {
          altRaw = raw.substring(0, 4) + '9' + raw.substring(4);
        }

        if (altRaw) {
          const altJid = `${altRaw}@s.whatsapp.net`;
          response = await fetch(`${this.apiUrl}/chat/findMessages/${this.instanceName}`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'apikey': this.apiKey 
            },
            body: JSON.stringify({
              where: {
                key: {
                  remoteJid: altJid
                }
              },
              count: 100,
              page: 1
            })
          });
          data = await response.json().catch(() => ({}));
          msgs = Array.isArray(data) ? data : (data.messages || data.response?.messages || data.records || []);
        }
      }

      return Array.isArray(msgs) ? msgs : [];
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
