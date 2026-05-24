import { ReminderStatus, RepeatRule } from '../types/reminder';

export const formatStatus = (status: ReminderStatus) => {
  switch (status) {
    case 'scheduled':
      return 'Scheduled';
    case 'completed':
      return 'Completed';
    case 'canceled':
      return 'Canceled';
    default:
      return 'Pending';
  }
};

export const formatRepeatRule = (rule: RepeatRule) => {
  switch (rule) {
    case 'daily':
      return 'Daily';
    case 'weekly':
      return 'Weekly';
    case 'monthly':
      return 'Monthly';
    default:
      return 'One-time';
  }
};

export const formatDateTime = (value: string, timeZone?: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(date);
};

export const getDeviceTimeZone = () => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};
