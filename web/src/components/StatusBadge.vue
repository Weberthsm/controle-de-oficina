<script setup lang="ts">
import type { StatusOS } from '@/types';
import { CORES_STATUS } from '@/utils/status';

defineProps<{ status: StatusOS }>();
</script>

<template>
  <span
    class="inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
    :class="CORES_STATUS[status].badge"
  >
    {{ status }}
  </span>
</template>
