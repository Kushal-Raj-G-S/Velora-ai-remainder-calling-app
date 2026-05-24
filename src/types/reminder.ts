export type ReminderStatus = 'pending' | 'scheduled' | 'completed' | 'canceled';
export type RepeatRule = 'none' | 'daily' | 'weekly' | 'monthly';
export type ReminderUrgency = 'low' | 'normal' | 'high' | 'critical';

export type Reminder = {
  id: string;
  title: string;
  scheduledAt: string;
  notes?: string | null;
  repeatRule: RepeatRule;
  status: ReminderStatus;
  urgency?: ReminderUrgency;
  phoneNumber?: string | null;
};
