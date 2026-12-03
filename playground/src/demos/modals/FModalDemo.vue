<script setup lang="ts">
import { FButton, useModal } from "@fkui/vue";
import ComponentHeading from "../../components/ComponentHeading.vue";
import FModalContent from "../../components/modals/FModalContent.vue";

// Modalen öppnas programmatiskt (v7) – varje modal är en egen komponent.
const { openModal } = useModal();

async function open(): Promise<void> {
    await openModal(FModalContent);
}
</script>

<template>
    <section id="fmodal" aria-labelledby="fmodal-heading" class="demo">
        <component-heading id="fmodal-heading" :names="['FModal']" />
        <p class="demo__description">
            Modal dialog som öppnas från en knapp. Backdrop, z-index och
            fokusHantering styrs av temats tokens.
        </p>
        <f-button size="medium" variant="primary" @click="open">
            Öppna modal
        </f-button>
    </section>
</template>