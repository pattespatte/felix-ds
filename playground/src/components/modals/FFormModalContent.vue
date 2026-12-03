<script setup lang="ts">
import { FFormModal, FFormModalAction, FTextField, FValidationFormAction } from "@fkui/vue";

// Formulärmodalen är en egen komponent (v7:s modal-api) och öppnas med
// formModal(). Värdet kommer in som prop och skickas tillbaka via close.
interface Person {
    namn: string;
}

const { value } = defineProps<{ value: Person }>();
const emit = defineEmits<{
    close: [payload: { reason: string; data?: Person }];
}>();

// FFormModalAction och FValidationFormAction är samma api-enum (re-export):
// den används i before-submit för att tillåta eller avbryta inskickandet.
function beforeSubmit(): FFormModalAction {
    // FValidationFormAction.CONTINUE är samma värde – visas här för tydlighet.
    return FValidationFormAction.CONTINUE;
}
</script>

<template>
    <f-form-modal
        :value
        use-error-list
        aria-close-text="Stäng"
        :before-submit
        @close="(event) => emit('close', event)"
    >
        <template #header> Ändra namn </template>
        <template #input-text-fields>
            <f-text-field v-model="value.namn" v-validation.required :maxlength="100">
                Namn
            </f-text-field>
        </template>
    </f-form-modal>
</template>