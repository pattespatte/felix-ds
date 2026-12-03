<script setup lang="ts">
import { FButton, FModal } from "@fkui/vue";

// Modal innehåller är en egen komponent och öppnas programmatiskt med
// openModal() (v7:s modal-api). Komponenten skickar close-eventet med
// anledningen till stängningen.
const emit = defineEmits<{
    close: [payload: { reason: string }];
}>();
</script>

<template>
    <f-modal @close="(event) => emit('close', event)">
        <template #header> Bekräfta </template>
        <template #content>
            Detta är en modal som följer det aktiva temat.
        </template>
        <template #footer>
            <div class="button-group">
                <f-button
                    class="button-group__item"
                    size="medium"
                    variant="primary"
                    @click="emit('close', { reason: 'close' })"
                >
                    Stäng
                </f-button>
            </div>
        </template>
    </f-modal>
</template>