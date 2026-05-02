export interface MessageProvider {
  sendMessage(to: string, message: string): Promise<void>;
  sendBulkMessages?(messages: { to: string; message: string }[]): Promise<void>;
}
