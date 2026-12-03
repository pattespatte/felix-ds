<script setup lang="ts">
import { ref } from "vue";
import { FButton, FConfirmModal, useModal } from "@fkui/vue";
import ComponentHeading from "../../components/ComponentHeading.vue";

// Bekräftelsemodalen öppnas programmatiskt (v7). Egen knapptext kräver
// openModal() – resultatets reason är knapphändelsen.
const { openModal } = useModal();
const resultat = ref("");

async function taBort(): Promise<void> {
    const { reason } = await openModal(FConfirmModal, {
        props: {
            heading: "Ta bort rad?",
            content: "Raden ”Skicka rapport” tas bort permanent.",
            buttons: [
                { label: "Ja, ta bort raden", type: "primary", event: "confirm" },
                { label: "Avbryt", type: "secondary", event: "dismiss" },
            ],
        },
    });
    if (reason === "confirm") {
        resultat.value = "Raden togs bort.";
    }
}
</script>

<template>
    <section id="fconfirmmodal" aria-labelledby="fconfirmmodal-heading" class="demo">
        <component-heading id="fconfirmmodal-heading" :names="['FConfirmModal']" />
        <p class="demo__description">
            Bekräftelsedialog med automatiska knappar för- och avbryt.
        </p>
        <f-button size="medium" variant="secondary" @click="taBort">
            Ta bort rad
        </f-button>
        <p v-if="resultat">{{ resultat }}</p>
    </section>
</template>