export interface Student {
  id: number;
  full_name: string;
  phone: string;
  parent_phone?: string;
  status: "active" | "inactive" | "graduated" | "expelled";
  created_at: string;
}

export interface Lead {
  id: number;
  full_name: string;
  phone: string;
  status: "new" | "contacted" | "trial" | "enrolled" | "rejected";
  source: "instagram" | "telegram" | "referral" | "walk_in" | "website" | "other";
  note?: string;
  subject_id?: number;
  created_at: string;
}

export interface Group {
  id: number;
  name: string;
  teacher_id: number;
  subject_id: number;
  price: number;
  status: "active" | "completed" | "paused";
  week_days: "odd" | "even" | "daily";
  room?: string;
}

export interface Payment {
  id: number;
  student_id: number;
  group_id: number;
  amount: number;
  month: number;
  year: number;
  status: "paid" | "partial" | "unpaid";
  method: "cash" | "card" | "transfer";
}

export interface DashboardStats {
  total_students: number;
  active_groups: number;
  monthly_income: number;
  debtors_count: number;
  new_leads: number;
  attendance_rate: number;
  month: number;
  year: number;
}

export interface PaginatedResponse<T> {
  total: number;
  page: number;
  page_size: number;
  results: T[];
}
