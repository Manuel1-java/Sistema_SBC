<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: 'Módulo preparado para construirse en el siguiente paso.' },
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ title }}</h1>
        <p class="page-subtitle">{{ subtitle }}</p>
      </div>
      <span class="badge badge-primary">Pendiente de vista</span>
    </div>

    <div class="card">
      <p style="margin: 0; color: var(--text-secondary);">
        Esta ruta ya está conectada al menú lateral y al estado global. En el siguiente paso sustituimos esta vista por su pantalla completa.
      </p>
    </div>
  </div>
</template>