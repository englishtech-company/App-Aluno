<template>
  <div class="not-found">
    <img src="/brand/logologin.png" alt="EnglishTech" width="120" height="120" />
    <h1>Página não encontrada</h1>
    <p class="muted">O endereço acessado não existe ou foi movido.</p>
    <RouterLink :to="{ name: 'Dashboard' }" class="btn btn-primary">Voltar ao início</RouterLink>
  </div>
</template>

<style scoped>
.not-found {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
  background: var(--surface);
}

img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  margin-bottom: 8px;
}

h1 {
  font-size: 1.5rem;
  font-weight: 800;
}

.btn {
  margin-top: 8px;
}
</style>
