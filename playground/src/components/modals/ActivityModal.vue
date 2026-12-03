<script setup lang="ts">
import { FFormModal, FTextField } from "@fkui/vue";

// Formulärmodal för CRUD-knappar-demo:n. Mängden skickar raden som prop och
// appen skickar tillbaka den ändrade raden via close-eventet.
interface Activity {
    id: string;
    name: string;
}

const { value } = defineProps<{ value: Activity }>();
const emit = defineEmits<{
    close: [payload: { reason: string; data?: Activity }];
}>();
</script>

<template>
    <f-form-modal
        :value
        use-error-list
        aria-close-text="Stäng"
        @close="(event) => emit('close', event)"
    >
        <template #header> Ändra aktivitet </template>
        <template #input-text-fields>
            <f-text-field v-model="value.name" v-validation.required :maxlength="100">
                Aktivitet
            </f-text-field>
        </template>
    </f-form-modal>
</template>