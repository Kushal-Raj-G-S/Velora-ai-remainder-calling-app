type ReminderWebhookPayload = {
  phone: string;
  title: string;
  urgency: string;
  remind_at: string;
  message?: string;
};

const DEFAULT_WEBHOOK_URL = 'http://localhost:5678/webhook/reminder-trigger';

const getWebhookUrl = () => {
  return process.env.EXPO_PUBLIC_N8N_WEBHOOK_URL ?? DEFAULT_WEBHOOK_URL;
};

export const sendReminderWebhook = async (payload: ReminderWebhookPayload) => {
  const response = await fetch(getWebhookUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || `Webhook failed with status ${response.status}.`);
  }
};
