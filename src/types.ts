export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price: number;
  minStock: number;
  location: string;
  lastUpdated?: string;
  description?: string;
  unit: string; // e.g. pcs, box, kg, liter
}

export interface TelegramMessage {
  id: string;
  sender: 'user' | 'ai-bot' | 'system';
  text: string;
  timestamp: string;
  parsedAction?: {
    action: 'ADD' | 'UPDATE' | 'DELETE' | 'CHECK' | 'LOW_STOCK' | 'HELP' | 'UNKNOWN';
    payload?: Partial<InventoryItem> & { query?: string };
    explanation?: string;
  };
  n8nFlow?: {
    steps: Array<{
      name: string;
      status: 'pending' | 'success' | 'failed' | 'idle';
      details: string;
    }>;
    rawPayload?: string;
  };
}

export interface WebhookConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  telegramBotToken: string;
  n8nWebhookUrl: string;
}
