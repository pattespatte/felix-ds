<script setup lang="ts">
import { ref } from "vue";
import { FButton, FLayoutRightPanel, FLayoutRightPanelService } from "@fkui/vue";
import ComponentHeading from "../../components/ComponentHeading.vue";

const items = [
    { title: "Aktiviteter", text: "Planerade aktiviteter för veckan." },
    { title: "Påminnelser", text: "Kommande påminnelser och deadlines." },
];

const selectedTitle = ref("");
const selectedText = ref("");

function openPanel(item: { title: string; text: string }): void {
    selectedTitle.value = item.title;
    selectedText.value = item.text;
    FLayoutRightPanelService.open();
}

function closePanel(): void {
    FLayoutRightPanelService.close();
}
</script>

<template>
    <section id="flayoutrightpanel" aria-labelledby="flayoutrightpanel-heading" class="demo">
        <component-heading id="flayoutrightpanel-heading" :names="['FLayoutRightPanel']" />
        <p class="demo__description">
            Högerpanel som öppnas vid behov – klicka på ett ämne i listan.
        </p>
        <f-layout-right-panel>
            <template #heading>
                <h3>{{ selectedTitle }}</h3>
            </template>
            <template #content>
                <p>{{ selectedText }}</p>
                <f-button size="medium" variant="secondary" @click="closePanel()">
                    Stäng
                </f-button>
            </template>
            <template #default>
                <ul class="right-panel-demo__list">
                    <li v-for="item in items" :key="item.title">
                        <button
                            class="demo-link-button"
                            type="button"
                            @click="openPanel(item)"
                        >
                            {{ item.title }}
                        </button>
                    </li>
                </ul>
            </template>
        </f-layout-right-panel>
    </section>
</template>

<style scoped lang="scss">
.right-panel-demo__list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.5rem;
}
</style>
