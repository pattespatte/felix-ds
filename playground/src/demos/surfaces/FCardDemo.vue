<script setup lang="ts">
import { FButton, FCard, useModal } from "@fkui/vue";
import ComponentHeading from "../../components/ComponentHeading.vue";
import FCardModalContent from "../../components/modals/FCardModalContent.vue";

// Modalen öppnas programmatiskt (v7) – varje modal är en egen komponent.
const { openModal } = useModal();

async function open(): Promise<void> {
    await openModal(FCardModalContent);
}
</script>

<template>
    <section id="fcard" aria-labelledby="fcard-heading" class="demo">
        <component-heading id="fcard-heading" :names="['FCard']" />
        <p class="demo__description">
            Kort samlar sammanhängande information med rubrik, innehåll och en
            sidfot med åtgärder.
        </p>
        <f-card>
            <template #header="{ headingSlotClass }">
                <h3 :class="headingSlotClass">Temakort</h3>
            </template>
            <template #default>
                Ett kort visar sammanhängande information. Utfyllnaden, radier
                och eventuell skugga styrs av temats tokens.
            </template>
            <template #footer>
                <f-button
                    class="button--margin-bottom-0"
                    size="medium"
                    variant="primary"
                    @click="open"
                >
                    Öppna modal
                </f-button>
            </template>
        </f-card>
    </section>
</template>