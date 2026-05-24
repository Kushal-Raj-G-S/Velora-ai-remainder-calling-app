import { Reminder } from '../types/reminder';

export const reminders: Reminder[] = [
  {
    id: 'rem-1',
    title: 'Quarterly tax payment review',
    scheduledAt: 'Today 6:30 PM',
    phoneNumber: '+1 (415) 555-0194',
    urgency: 'high',
    status: 'pending',
    voicePreview: 'Susan will remind you about the quarterly tax payment review at 6:30 PM.',
  },
  {
    id: 'rem-2',
    title: 'Follow up with design team',
    scheduledAt: 'Tomorrow 9:00 AM',
    phoneNumber: '+1 (415) 555-0128',
    urgency: 'normal',
    status: 'delivered',
    voicePreview: 'Susan will say: Follow up with the design team tomorrow morning at 9:00 AM.',
  },
  {
    id: 'rem-3',
    title: 'Compliance audit check-in',
    scheduledAt: 'Wed 2:15 PM',
    phoneNumber: '+1 (415) 555-0142',
    urgency: 'critical',
    status: 'failed',
    voicePreview: 'Susan will call to remind you about the compliance audit check-in.',
  },
];
