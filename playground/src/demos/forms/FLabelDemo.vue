<script setup lang="ts">
import { FLabel } from "@fkui/vue";
import ComponentHeading from "../../components/ComponentHeading.vue";
</script>

<template>
    <section id="flabel" aria-labelledby="flabel-heading" class="demo">
        <component-heading id="flabel-heading" :names="['FLabel']" />
        <p class="demo__description">
            Fristående etikett kopplad till ett inmatningsfält via
            <code>for</code>-attributet, med en valfri beskrivning under etiketten.
        </p>
        <div class="label-demo">
            <f-label for="flabel-organisationsnummer">
                Organisationsnummer
                <template #description="{ descriptionClass, formatDescriptionClass }">
                    <span :class="descriptionClass">Tio siffror</span>
                    <span :class="formatDescriptionClass">ÅÅÅÅMMDD-XXXX</span>
                </template>
            </f-label>
            <input id="flabel-organisationsnummer" class="demo-input" type="text" />
        </div>
    </section>
</template>

