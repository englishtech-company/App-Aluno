import type { ChargeStatus, LessonStatus, MakeupStatus } from "@/lib/types";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "brand";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatMoney(value: string | number | null | undefined): string {
  return currency.format(Number(value ?? 0));
}

/** Converte "Y-m-d" ou "Y-m-d H:i:s" (horário local do servidor) em Date local. */
export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(value);
  if (!match) return null;

  const [, y, m, d, h = "0", i = "0"] = match;
  return new Date(Number(y), Number(m) - 1, Number(d), Number(h), Number(i));
}

export function formatDate(value: string | null | undefined): string {
  const date = parseDate(value);
  return date ? date.toLocaleDateString("pt-BR") : "—";
}

export function formatTime(value: string | null | undefined): string {
  const date = parseDate(value);
  return date ? date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "";
}

export function formatWeekday(value: string | null | undefined): string {
  const date = parseDate(value);
  return date ? date.toLocaleDateString("pt-BR", { weekday: "long" }) : "";
}

export function dayAndMonth(value: string | null | undefined): { day: string; month: string } {
  const date = parseDate(value);
  if (!date) return { day: "—", month: "" };

  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: date.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
  };
}

/** "hoje", "amanhã", "em 3 dias" — para datas futuras próximas. */
export function relativeDay(value: string | null | undefined): string {
  const date = parseDate(value);
  if (!date) return "";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);

  const diff = Math.round((target.getTime() - today.getTime()) / 86_400_000);

  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  if (diff === -1) return "Ontem";
  if (diff > 1 && diff <= 6) return `Em ${diff} dias`;
  if (diff < -1 && diff >= -6) return `Há ${-diff} dias`;
  return formatDate(value);
}

export function formatFileSize(bytes: number | null | undefined): string {
  const size = Number(bytes ?? 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function firstName(name: string | null | undefined): string {
  return (name ?? "").trim().split(/\s+/)[0] ?? "";
}

export function initials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function formatCpf(value: string | null | undefined): string {
  const digits = (value ?? "").replace(/\D/g, "");
  if (digits.length !== 11) return value || "—";
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

export function formatPhone(value: string | null | undefined): string {
  const digits = (value ?? "").replace(/\D/g, "");
  if (digits.length === 11) return digits.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  if (digits.length === 10) return digits.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  return value || "—";
}

type StatusInfo = { label: string; tone: Tone };

const LESSON_STATUS: Record<LessonStatus, StatusInfo> = {
  scheduled: { label: "Agendada", tone: "info" },
  completed: { label: "Concluída", tone: "success" },
  cancelled: { label: "Cancelada", tone: "danger" },
  postponed: { label: "Adiada", tone: "warning" },
  makeup: { label: "Reposição", tone: "brand" },
};

const CHARGE_STATUS: Record<ChargeStatus, StatusInfo> = {
  open: { label: "Em aberto", tone: "info" },
  paid: { label: "Paga", tone: "success" },
  partial: { label: "Parcial", tone: "warning" },
  partial_overdue: { label: "Parcial vencida", tone: "danger" },
  overdue: { label: "Vencida", tone: "danger" },
  cancelled: { label: "Cancelada", tone: "neutral" },
};

const MAKEUP_STATUS: Record<MakeupStatus, StatusInfo> = {
  available: { label: "Disponível", tone: "success" },
  scheduled: { label: "Agendada", tone: "info" },
  concluded: { label: "Concluída", tone: "neutral" },
  expired: { label: "Expirada", tone: "danger" },
};

const STUDENT_STATUS: Record<string, StatusInfo> = {
  active: { label: "Ativo", tone: "success" },
  inactive: { label: "Inativo", tone: "neutral" },
  suspended: { label: "Suspenso", tone: "warning" },
  cancelled: { label: "Cancelado", tone: "danger" },
};

const ENROLLMENT_STATUS: Record<string, StatusInfo> = {
  pending: { label: "Pendente", tone: "warning" },
  submitted: { label: "Enviada", tone: "info" },
  confirmed: { label: "Confirmada", tone: "success" },
  cancelled: { label: "Cancelada", tone: "danger" },
};

const fallback = (value: string): StatusInfo => ({ label: value || "—", tone: "neutral" });

export const lessonStatus = (s: string) => LESSON_STATUS[s as LessonStatus] ?? fallback(s);
export const chargeStatus = (s: string) => CHARGE_STATUS[s as ChargeStatus] ?? fallback(s);
export const makeupStatus = (s: string) => MAKEUP_STATUS[s as MakeupStatus] ?? fallback(s);
export const studentStatus = (s: string) => STUDENT_STATUS[s] ?? fallback(s);
export const enrollmentStatus = (s: string) => ENROLLMENT_STATUS[s] ?? fallback(s);

const DOCUMENT_CATEGORY: Record<string, string> = {
  payment_receipt: "Comprovante de pagamento",
  contract: "Contrato",
  personal_document: "Documento pessoal",
  address_proof: "Comprovante de endereço",
  other: "Outro",
};

export const documentCategory = (c: string) => DOCUMENT_CATEGORY[c] ?? c;

const COMMITMENT: Record<string, string> = {
  monthly: "Mensal",
  quarterly: "Trimestral",
  semiannual: "Semestral",
};

export const commitmentLabel = (c: string | null | undefined) => (c ? COMMITMENT[c] ?? c : "—");

const PAYMENT_METHOD: Record<string, string> = {
  pix: "PIX",
  credit_card: "Cartão de crédito",
};

export const paymentMethodLabel = (m: string | null | undefined) =>
  m ? PAYMENT_METHOD[m] ?? m : "—";

export function fileKind(mime: string | null | undefined, name = ""): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const type = (mime ?? "").toLowerCase();

  if (type.includes("pdf") || ext === "pdf") return "PDF";
  if (type.startsWith("audio/")) return "Áudio";
  if (type.startsWith("video/")) return "Vídeo";
  if (type.startsWith("image/")) return "Imagem";
  if (/(word|document)/.test(type) || ["doc", "docx"].includes(ext)) return "Documento";
  if (/(sheet|excel)/.test(type) || ["xls", "xlsx", "csv"].includes(ext)) return "Planilha";
  if (/(presentation|powerpoint)/.test(type) || ["ppt", "pptx"].includes(ext)) return "Slides";
  return ext ? ext.toUpperCase() : "Arquivo";
}
