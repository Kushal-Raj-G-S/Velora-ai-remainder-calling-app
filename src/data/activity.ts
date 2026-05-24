import { ActivityItem } from '../types/activity';

export const activityFeed: ActivityItem[] = [
  {
    id: 'act-1',
    type: 'call-delivered',
    title: 'Call delivered',
    time: 'Today 9:14 AM',
    detail: 'Susan confirmed delivery for Follow up with design team.',
  },
  {
    id: 'act-2',
    type: 'reminder-created',
    title: 'Reminder scheduled',
    time: 'Yesterday 8:02 PM',
    detail: 'Quarterly tax payment review was scheduled.',
  },
  {
    id: 'act-3',
    type: 'call-failed',
    title: 'Call failed',
    time: 'Yesterday 7:11 PM',
    detail: 'Compliance audit check-in failed to connect.',
  },
  {
    id: 'act-4',
    type: 'reminder-pending',
    title: 'Reminder pending',
    time: 'Yesterday 6:32 PM',
    detail: 'Awaiting delivery window for tax payment reminder.',
  },
];
