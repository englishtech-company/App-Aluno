export type Paginated<T> = {
  current_page: number;
  data: T[];
  last_page: number;
  per_page: number;
  total: number;
};

export type ApiEnvelope = {
  action: string;
  status: number;
  msg: string;
};

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  roles?: string[];
};

export type NamedRef = {
  id: number;
  name: string;
};

export type Student = {
  id: number;
  name: string;
  email: string;
  cpf: string | null;
  phone: string | null;
  address: string | null;
  birthdate: string | null;
  status: string;
  start_date: string | null;
  end_date: string | null;
};

export type Teacher = NamedRef & {
  email: string | null;
};

export type PlanVariant = {
  id: number;
  monthly_price: string;
  plan: {
    id: number;
    name: string;
    commitment: string | null;
    duration_months: number | null;
  } | null;
  workload: {
    id: number;
    name: string;
    hours_per_week: number | null;
  } | null;
};

export type LessonStatus = "scheduled" | "completed" | "cancelled" | "postponed" | "makeup";

export type Lesson = {
  id: number;
  topic: string;
  status: LessonStatus;
  class_datetime: string | null;
  observation: string | null;
  type: "individual" | "group";
  teacher: NamedRef | null;
  group_class: NamedRef | null;
};

export type MakeupStatus = "available" | "scheduled" | "concluded" | "expired";

export type MakeupClass = {
  id: number;
  status: MakeupStatus;
  original_date: string | null;
  expired_date: string | null;
  new_date: string | null;
  teacher: NamedRef | null;
  group_class: NamedRef | null;
};

export type MakeupSummary = {
  limit: number;
  used: number;
  remaining: number;
  available: number;
  scheduled: number;
  concluded: number;
  expired: number;
};

export type ChargeStatus = "open" | "paid" | "partial" | "partial_overdue" | "overdue" | "cancelled";

export type Charge = {
  id: number;
  enrollment_id: number;
  expected_amount: string;
  due_date: string | null;
  status: ChargeStatus;
  total_due: string;
};

type AmountPart = {
  paid_amount: string;
  remaining_amount: string;
};

export type ChargeDetail = Charge & {
  summary: {
    principal: AmountPart;
    late_fee: AmountPart;
    interest: AmountPart;
  };
  payments: Array<{
    id: number;
    amount: string;
    principal_amount: string;
    late_fee_amount: string;
    interest_amount: string;
    paid_at: string | null;
  }>;
};

export type LibraryMaterial = {
  id: number;
  title: string;
  description: string | null;
  original_name: string;
  mime_type: string;
  size: number;
  created_at: string | null;
  category: {
    id: number;
    name: string;
    description: string | null;
    sort_order: number | null;
  } | null;
};

export type StudentDocument = {
  id: number;
  category: string;
  description: string | null;
  original_name: string;
  mime_type: string;
  size: number;
  payment_id: number | null;
  created_at: string | null;
};

export type GroupClass = {
  id: number;
  name: string;
  description: string | null;
  schedule: string | null;
  level: string | null;
  status: string;
  start_date: string | null;
  end_date: string | null;
  membership_status: string | null;
  teacher: NamedRef | null;
};

export type Enrollment = {
  id: number;
  status: string;
  payment_method: string | null;
  is_group_class: boolean;
  auto_renewal: boolean;
  makeup_limit: number;
  makeup_used: number;
  confirmed_at: string | null;
  plan: PlanVariant | null;
  teacher: NamedRef | null;
  group_class: NamedRef | null;
};

export type FinancialSummary = {
  open_count: number;
  overdue_count: number;
  total_due: string;
  next_charge: Charge | null;
};

export type Dashboard = {
  student: Student;
  plan: PlanVariant | null;
  teacher: Teacher | null;
  next_lessons: Lesson[];
  lessons: {
    upcoming: number;
    completed: number;
    total: number;
  };
  financial: FinancialSummary;
  makeup: MakeupSummary;
  library_count: number;
};

export type Profile = {
  student: Student;
  plan: PlanVariant | null;
  teacher: Teacher | null;
  group_classes: GroupClass[];
  enrollments: Enrollment[];
};

export type ProfileUpdate = {
  phone?: string | null;
  address?: string | null;
  current_password?: string;
  password?: string;
  password_confirmation?: string;
};

export type TermsDocument = {
  id: number;
  version: string;
  title: string;
  content: string;
  published_at: string | null;
};

export type TermsStatus = {
  requires_acceptance: boolean;
  accepted: boolean;
  accepted_at: string | null;
  term: TermsDocument | null;
};

export type PixStatus = "pending" | "paid" | "expired" | "cancelled" | "refunded" | "review";

export type PixPayment = {
  demo: boolean;
  status: PixStatus;
  charge_id: number;
  amount: string;
  expires_at: string | null;
  qr_image: string | null;
  copy_paste: string | null;
};
