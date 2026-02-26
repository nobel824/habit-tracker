export interface Habit {
  id: string;
  user_id: string;
  title: string;
  frequency: string; // 'daily' | 'weekly:N'
  start_date: string; // YYYY-MM-DD
  archived: boolean;
  created_at: string;
}

export interface Checkin {
  id: string;
  habit_id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  completed_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  status: 'active' | 'canceled' | 'incomplete';
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: {
    message: string;
    code: string;
  };
  meta?: {
    request_id: string;
  };
}
