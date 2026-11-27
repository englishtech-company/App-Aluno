<template>
  <div class="page">
    <ErrorState v-if="error" :message="error" :retry="load" />

    <div v-else-if="!profile" class="card card-body"><div class="skeleton" style="height: 120px" /></div>

    <template v-else>
      <!-- Cabeçalho -->
      <section class="card profile-hero">
        <span class="avatar-lg">{{ initials(profile.student.name) }}</span>
        <div class="hero-text">
          <h1>{{ profile.student.name }}</h1>
          <p class="muted">{{ profile.student.email }}</p>
        </div>
        <StatusBadge v-bind="studentStatus(profile.student.status)" />
      </section>

      <div class="grid grid-main-aside">
        <div class="column">
          <!-- Dados pessoais -->
          <section class="card">
            <div class="card-head">
              <h2>Dados pessoais</h2>
              <button v-if="!editing" type="button" class="btn btn-ghost btn-sm" @click="startEdit">
                Editar contato
              </button>
            </div>

            <dl v-if="!editing" class="data-list">
              <div>
                <dt>CPF</dt>
                <dd class="tabular">{{ formatCpf(profile.student.cpf) }}</dd>
              </div>
              <div>
                <dt>Data de nascimento</dt>
                <dd>{{ formatDate(profile.student.birthdate) }}</dd>
              </div>
              <div>
                <dt>Telefone</dt>
                <dd class="tabular">{{ formatPhone(profile.student.phone) }}</dd>
              </div>
              <div class="wide">
                <dt>Endereço</dt>
                <dd>{{ profile.student.address || "—" }}</dd>
              </div>
              <div>
                <dt>Início</dt>
                <dd>{{ formatDate(profile.student.start_date) }}</dd>
              </div>
              <div>
                <dt>Término</dt>
                <dd>{{ formatDate(profile.student.end_date) }}</dd>
              </div>
            </dl>

            <form v-else class="card-body form" @submit.prevent="saveContact">
              <div class="field">
                <label for="phone">Telefone</label>
                <input
                  id="phone"
                  v-model.trim="contact.phone"
                  class="input"
                  type="tel"
                  inputmode="tel"
                  autocomplete="tel"
                  maxlength="30"
                />
              </div>
              <div class="field">
                <label for="address">Endereço</label>
                <input
                  id="address"
                  v-model.trim="contact.address"
                  class="input"
                  type="text"
                  autocomplete="street-address"
                  maxlength="255"
                />
              </div>
              <p class="field-hint">
                Nome, e-mail e CPF só podem ser alterados pela secretaria.
              </p>
              <div v-if="contactError" class="alert alert-danger">{{ contactError }}</div>
              <div class="form-actions">
                <button type="button" class="btn btn-outline" :disabled="savingContact" @click="editing = false">
                  Cancelar
                </button>
                <button type="submit" class="btn btn-primary" :disabled="savingContact">
                  {{ savingContact ? "Salvando..." : "Salvar" }}
                </button>
              </div>
            </form>
          </section>

          <!-- Matrículas -->
          <section class="card">
            <div class="card-head"><h2>Plano e matrículas</h2></div>
            <ul v-if="profile.enrollments.length" class="list">
              <li v-for="enrollment in visibleEnrollments" :key="enrollment.id" class="enrollment">
                <div class="enrollment-top">
                  <p class="enrollment-title">
                    {{ enrollment.plan?.plan?.name ?? "Plano" }}
                    <span v-if="enrollment.plan?.workload" class="muted">· {{ enrollment.plan.workload.name }}</span>
                  </p>
                  <StatusBadge v-bind="enrollmentStatus(enrollment.status)" />
                </div>
                <dl class="enrollment-meta">
                  <div v-if="enrollment.plan">
                    <dt>Mensalidade</dt>
                    <dd class="tabular">{{ formatMoney(enrollment.plan.monthly_price) }}</dd>
                  </div>
                  <div v-if="enrollment.plan?.plan">
                    <dt>Compromisso</dt>
                    <dd>{{ commitmentLabel(enrollment.plan.plan.commitment) }}</dd>
                  </div>
                  <div>
                    <dt>Modalidade</dt>
                    <dd>{{ enrollment.is_group_class ? "Turma" : "Individual" }}</dd>
                  </div>
                  <div>
                    <dt>Pagamento</dt>
                    <dd>{{ paymentMethodLabel(enrollment.payment_method) }}</dd>
                  </div>
                  <div v-if="enrollment.teacher">
                    <dt>Professor(a)</dt>
                    <dd>{{ enrollment.teacher.name }}</dd>
                  </div>
                  <div>
                    <dt>Reposições</dt>
                    <dd class="tabular">{{ enrollment.makeup_used }} de {{ enrollment.makeup_limit }}</dd>
                  </div>
                </dl>
              </li>
            </ul>
            <EmptyState v-else icon="graduation" title="Nenhuma matrícula encontrada" />
            <div v-if="profile.enrollments.length > ENROLLMENTS_PREVIEW" class="show-more">
              <button type="button" class="btn btn-ghost btn-sm" @click="showAllEnrollments = !showAllEnrollments">
                {{ showAllEnrollments ? "Mostrar menos" : `Ver todas (${profile.enrollments.length})` }}
              </button>
            </div>
          </section>

          <!-- Turmas -->
          <section v-if="profile.group_classes.length" class="card">
            <div class="card-head"><h2>Minhas turmas</h2></div>
            <ul class="list">
              <li v-for="group in profile.group_classes" :key="group.id" class="group-row">
                <span class="group-icon"><AppIcon name="users" :size="18" /></span>
                <div>
                  <p class="group-name">
                    {{ group.name }}
                    <span v-if="group.level" class="badge badge-count tone-brand">{{ group.level }}</span>
                  </p>
                  <p class="muted small">
                    <template v-if="group.schedule">{{ group.schedule }}</template>
                    <template v-if="group.teacher"> · {{ group.teacher.name }}</template>
                  </p>
                </div>
              </li>
            </ul>
          </section>
        </div>

        <div class="column">
          <!-- Professor atual -->
          <section class="card">
            <div class="card-head"><h2>Professor(a)</h2></div>
            <div class="card-body teacher">
              <template v-if="profile.teacher">
                <span class="avatar-md">{{ initials(profile.teacher.name) }}</span>
                <div>
                  <p class="teacher-name">{{ profile.teacher.name }}</p>
                  <a v-if="profile.teacher.email" :href="`mailto:${profile.teacher.email}`" class="muted small">
                    {{ profile.teacher.email }}
                  </a>
                </div>
              </template>
              <p v-else class="muted">Ainda não definido.</p>
            </div>
          </section>

          <TermsStatusCard />

          <!-- Senha -->
          <section class="card">
            <div class="card-head"><h2>Alterar senha</h2></div>
            <form class="card-body form" autocomplete="on" @submit.prevent="savePassword">
              <input type="email" :value="profile.student.email" autocomplete="username" hidden readonly />
              <div class="field">
                <label for="current-password">Senha atual</label>
                <input
                  id="current-password"
                  v-model="passwords.current"
                  class="input"
                  type="password"
                  autocomplete="current-password"
                  required
                />
              </div>
              <div class="field">
                <label for="new-password">Nova senha</label>
                <input
                  id="new-password"
                  v-model="passwords.next"
                  class="input"
                  type="password"
                  autocomplete="new-password"
                  minlength="8"
                  required
                />
                <span class="field-hint">Mínimo de 8 caracteres.</span>
              </div>
              <div class="field">
                <label for="confirm-password">Confirmar nova senha</label>
                <input
                  id="confirm-password"
                  v-model="passwords.confirm"
                  class="input"
                  type="password"
                  autocomplete="new-password"
                  required
                />
              </div>
              <div v-if="passwordError" class="alert alert-danger">{{ passwordError }}</div>
              <button type="submit" class="btn btn-primary btn-block" :disabled="savingPassword">
                <AppIcon name="lock" :size="16" />
                {{ savingPassword ? "Salvando..." : "Atualizar senha" }}
              </button>
            </form>
          </section>

          <!-- Atalhos mobile -->
          <nav class="mobile-links">
            <RouterLink :to="{ name: 'Documents' }" class="card mobile-link">
              <AppIcon name="file" />
              <span>Meus documentos</span>
              <AppIcon name="chevron-right" :size="18" class="push" />
            </RouterLink>
            <button type="button" class="card mobile-link logout" @click="logout">
              <AppIcon name="logout" />
              <span>Sair da conta</span>
            </button>
          </nav>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import TermsStatusCard from "@/components/TermsStatusCard.vue";
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { errorMessage } from "@/lib/api";
import {
  commitmentLabel,
  enrollmentStatus,
  formatCpf,
  formatDate,
  formatMoney,
  formatPhone,
  initials,
  paymentMethodLabel,
  studentStatus,
} from "@/lib/format";
import { getProfile, updateProfile } from "@/lib/portal";
import { notify } from "@/lib/toast";
import type { Profile } from "@/lib/types";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
const router = useRouter();

const profile = ref<Profile | null>(null);
const error = ref("");

const ENROLLMENTS_PREVIEW = 2;
const showAllEnrollments = ref(false);
const visibleEnrollments = computed(() => {
  const enrollments = profile.value?.enrollments ?? [];
  return showAllEnrollments.value ? enrollments : enrollments.slice(0, ENROLLMENTS_PREVIEW);
});

const editing = ref(false);
const contact = reactive({ phone: "", address: "" });
const savingContact = ref(false);
const contactError = ref("");

const passwords = reactive({ current: "", next: "", confirm: "" });
const savingPassword = ref(false);
const passwordError = ref("");

async function load() {
  error.value = "";

  try {
    profile.value = await getProfile();
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar seu perfil.");
  }
}

function startEdit() {
  contact.phone = profile.value?.student.phone ?? "";
  contact.address = profile.value?.student.address ?? "";
  contactError.value = "";
  editing.value = true;
}

async function saveContact() {
  savingContact.value = true;
  contactError.value = "";

  try {
    profile.value = await updateProfile({
      phone: contact.phone || null,
      address: contact.address || null,
    });
    editing.value = false;
    notify("Dados de contato atualizados.");
  } catch (e) {
    contactError.value = errorMessage(e, "Não foi possível salvar.");
  } finally {
    savingContact.value = false;
  }
}

async function savePassword() {
  passwordError.value = "";

  if (passwords.next.length < 8) {
    passwordError.value = "A nova senha deve ter pelo menos 8 caracteres.";
    return;
  }

  if (passwords.next !== passwords.confirm) {
    passwordError.value = "A confirmação não confere com a nova senha.";
    return;
  }

  savingPassword.value = true;

  try {
    await updateProfile({
      current_password: passwords.current,
      password: passwords.next,
      password_confirmation: passwords.confirm,
    });
    passwords.current = "";
    passwords.next = "";
    passwords.confirm = "";
    notify("Senha atualizada com sucesso.");
  } catch (e) {
    passwordError.value = errorMessage(e, "Não foi possível alterar a senha.");
  } finally {
    savingPassword.value = false;
  }
}

async function logout() {
  await auth.logout();
  router.replace({ name: "Login" });
}

onMounted(load);
</script>

<style scoped>
.profile-hero {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px;
}

.hero-text {
  flex: 1;
  min-width: 0;
}

.hero-text h1 {
  font-size: 1.35rem;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.hero-text p {
  overflow-wrap: anywhere;
}

.avatar-lg,
.avatar-md {
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: #600123;
  color: #fff;
  font-weight: 800;
  flex-shrink: 0;
}

.avatar-lg {
  width: 64px;
  height: 64px;
  font-size: 1.3rem;
}

.avatar-md {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: var(--accent-soft);
  color: var(--accent);
}

.column {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.data-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 20px;
  margin: 0;
  padding: 18px;
}

.data-list .wide {
  grid-column: 1 / -1;
}

dt {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-soft);
}

dd {
  margin: 2px 0 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.enrollment {
  padding: 16px 18px;
}

.enrollment-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.enrollment-title {
  font-weight: 700;
}

.enrollment-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 16px;
  margin: 12px 0 0;
}

@media (min-width: 640px) {
  .enrollment-meta {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.show-more {
  display: flex;
  justify-content: center;
  padding: 8px;
  border-top: 1px solid var(--border);
}

.group-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
}

.group-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--accent-soft);
  color: var(--accent);
  flex-shrink: 0;
}

.group-name {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-weight: 700;
}

.teacher {
  display: flex;
  align-items: center;
  gap: 12px;
}

.teacher-name {
  font-weight: 700;
}

.mobile-links {
  display: grid;
  gap: 12px;
}

@media (min-width: 1024px) {
  .mobile-links {
    display: none;
  }
}

.mobile-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  font-weight: 600;
  width: 100%;
  text-align: left;
}

.mobile-link > svg:first-child {
  color: var(--brand);
}

.mobile-link.logout {
  color: var(--danger);
}

.mobile-link.logout > svg:first-child {
  color: var(--danger);
}

.push {
  margin-left: auto;
}
</style>
