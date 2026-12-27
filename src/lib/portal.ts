import { api } from "@/lib/api";
import type {
  ApiEnvelope,
  Charge,
  ChargeDetail,
  Dashboard,
  FinancialSummary,
  Lesson,
  LibraryMaterial,
  MakeupClass,
  MakeupSummary,
  Paginated,
  PixPayment,
  PixStatus,
  Profile,
  ProfileUpdate,
  StudentDocument,
  TermsStatus,
} from "@/lib/types";

const BASE = "/student-portal";

type ListParams = {
  page?: number;
  limit?: number;
  [key: string]: string | number | undefined;
};

function listQuery({ page = 1, limit = 20, ...filters }: ListParams = {}): string {
  const query = new URLSearchParams({
    "pagination[page]": String(page),
    "pagination[limit]": String(limit),
  });

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  }

  return query.toString();
}

export async function getDashboard(): Promise<Dashboard> {
  const response = await api<ApiEnvelope & { dashboard: Dashboard }>(`${BASE}/dashboard`);
  return response.dashboard;
}

export async function getProfile(): Promise<Profile> {
  const response = await api<ApiEnvelope & { profile: Profile }>(`${BASE}/profile`);
  return response.profile;
}

export async function updateProfile(data: ProfileUpdate): Promise<Profile> {
  const response = await api<ApiEnvelope & { profile: Profile }>(`${BASE}/profile`, {
    method: "PUT",
    body: data,
  });
  return response.profile;
}

export async function listLessons(
  params: ListParams & { period?: "upcoming" | "past"; status?: string } = {}
): Promise<Paginated<Lesson>> {
  const response = await api<ApiEnvelope & { lessons: Paginated<Lesson> }>(
    `${BASE}/lessons?${listQuery(params)}`
  );
  return response.lessons;
}

export async function listMakeupClasses(
  params: ListParams & { status?: string } = {}
): Promise<{ makeupClasses: Paginated<MakeupClass>; summary: MakeupSummary }> {
  const response = await api<
    ApiEnvelope & { makeupClasses: Paginated<MakeupClass>; summary: MakeupSummary }
  >(`${BASE}/makeup-classes?${listQuery(params)}`);
  return { makeupClasses: response.makeupClasses, summary: response.summary };
}

export async function listCharges(
  params: ListParams & { status?: string } = {}
): Promise<{ charges: Paginated<Charge>; summary: FinancialSummary }> {
  const response = await api<
    ApiEnvelope & { charges: Paginated<Charge>; summary: FinancialSummary }
  >(`${BASE}/charges?${listQuery(params)}`);
  return { charges: response.charges, summary: response.summary };
}

export async function getCharge(id: number): Promise<ChargeDetail> {
  const response = await api<ApiEnvelope & { charge: ChargeDetail }>(`${BASE}/charges/${id}`);
  return response.charge;
}

export async function listLibrary(title?: string): Promise<LibraryMaterial[]> {
  const query = title ? `?${new URLSearchParams({ title })}` : "";
  const response = await api<ApiEnvelope & { libraryMaterials: LibraryMaterial[] }>(
    `${BASE}/library${query}`
  );
  return response.libraryMaterials;
}

export async function downloadLibraryMaterial(id: number): Promise<Blob> {
  return api<Blob>(`${BASE}/library/${id}/download`, { responseType: "blob" });
}

export async function listDocuments(): Promise<StudentDocument[]> {
  const response = await api<ApiEnvelope & { documents: StudentDocument[] }>(`${BASE}/documents`);
  return response.documents;
}

export async function downloadDocument(id: number): Promise<Blob> {
  return api<Blob>(`${BASE}/documents/${id}/download`, { responseType: "blob" });
}

export async function getTerms(): Promise<TermsStatus> {
  const response = await api<ApiEnvelope & { terms: TermsStatus }>(`${BASE}/terms`);
  return response.terms;
}

export async function acceptTerms(): Promise<TermsStatus> {
  const response = await api<ApiEnvelope & { terms: TermsStatus }>(`${BASE}/terms/accept`, {
    method: "POST",
  });
  return response.terms;
}

export async function getPix(chargeId: number): Promise<PixPayment> {
  const response = await api<ApiEnvelope & { pix: PixPayment }>(`${BASE}/charges/${chargeId}/pix`);
  return response.pix;
}

/** Consulta o gateway; quando o PIX é pago devolve a cobrança já atualizada. */
export async function getPixStatus(
  chargeId: number
): Promise<{ status: PixStatus; charge: ChargeDetail }> {
  return api<ApiEnvelope & { status: PixStatus; charge: ChargeDetail }>(
    `${BASE}/charges/${chargeId}/pix/status`
  );
}

/** Baixa de demonstração (só existe enquanto o PIX for fictício). */
export async function confirmPixDemo(chargeId: number): Promise<ChargeDetail> {
  const response = await api<ApiEnvelope & { charge: ChargeDetail }>(
    `${BASE}/charges/${chargeId}/pix/confirm`,
    { method: "POST" }
  );
  return response.charge;
}
