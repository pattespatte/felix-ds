<script setup lang="ts">
import { ref } from "vue";
import { FButton, useModal } from "@fkui/vue";
import ComponentHeading from "../../components/ComponentHeading.vue";
import FFormModalContent from "../../components/modals/FFormModalContent.vue";

// Formulärmodalen öppnas programmatiskt (v7) – värdet skickas som prop och
// resultatet löses ut ur formModal().
const { formModal } = useModal();
const sparad = ref("");

async function open(): Promise<void> {
    sparad.value = "";
    try {
        const person = await formModal<{ namn: string }>(FFormModalContent, {
            props: { value: { namn: "" } },
        });
        sparad.value = person.namn;
    } catch {
        /* användaren avbröt */
    }
}
</script>

<template>
    <section id="fformmodal" aria-labelledby="fformmodal-heading" class="demo">
        <component-heading id="fformmodal-heading" :names="['FFormModal', 'FFormModalAction', 'FValidationFormAction']" />
        <p class="demo__description">
            Formulärmodal med validering. Fälten kontrolleras innan inskick –
            försök spara med tomt namn.
        </p>
        <f-button size="medium" variant="primary" @click="open"> Ändra namn </f-button>
        <p v-if="sparad">Sparat namn: {{ sparad }}</p>
    </section>
</template>