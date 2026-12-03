<script setup lang="ts">
import { FFormModal, FTextField } from "@fkui/vue";

// Formulärmodal för FCrudDataset-demo:n. Mängden skickar raden som prop och
// appen skickar tillbaka den ändrade raden via close-eventet.
interface GearRow {
    namn: string;
    kategori: string;
    antal: string;
}

const { value } = defineProps<{ value: GearRow }>();
const emit = defineEmits<{
    close: [payload: { reason: string; data?: GearRow }];
}>();
</script>

<template>
    <f-form-modal
        :value
        use-error-list
        aria-close-text="Stäng"
        @close="(event) => emit('close', event)"
    >
        <template #header> Ändra utrustning </template>
        <template #input-text-fields>
            <f-text-field v-model="value.namn" v-validation.required :maxlength="100">
                Utrustning
            </f-text-field>
            <f-text-field v-model="value.kategori" :maxlength="100">
                Kategori
            </f-text-field>
            <f-text-field v-model="value.antal" :maxlength="10">
                Antal
            </f-text-field>
        </template>
    </f-form-modal>
</template>