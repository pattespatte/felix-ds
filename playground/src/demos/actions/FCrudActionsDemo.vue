<script setup lang="ts">
import { ref } from "vue";
import {
    FButton,
    FCrudDataset,
    FTextField,
    useModal,
    type FCrudDatasetCommitCreate,
    type FCrudDatasetCommitDelete,
    type FCrudDatasetCommitUpdate,
} from "@fkui/vue";
import ComponentHeading from "../../components/ComponentHeading.vue";
import ActivityModal from "../../components/modals/ActivityModal.vue";

interface Activity {
    id: string;
    name: string;
}

const activities = ref<Activity[]>([
    { id: "1", name: "Förbereda veckomöte" },
    { id: "2", name: "Skicka rapport" },
    { id: "3", name: "Boka resa" },
]);

// FCrudButton är borttagen i v7. Ändra och ta bort är vanliga FButton:ar
// vars klick går till mängdens updateItem/deleteItem (slot-props), och
// modalerna öppnas av appen via useModal().
const { formModal, confirmModal } = useModal();

async function onCreate(commit: FCrudDatasetCommitCreate<Activity>): Promise<void> {
    try {
        const row = await formModal<Activity>(ActivityModal, {
            props: { value: { id: "", name: "" } },
        });
        commit(row);
    } catch {
        /* användaren avbröt */
    }
}

async function onUpdate(
    row: Activity,
    commit: FCrudDatasetCommitUpdate<Activity>,
): Promise<void> {
    try {
        const modified = await formModal<Activity>(ActivityModal, {
            props: { value: row },
        });
        commit(modified);
    } catch {
        /* användaren avbröt */
    }
}

async function onDelete(
    row: Activity,
    commit: FCrudDatasetCommitDelete,
): Promise<void> {
    const confirmed = await confirmModal({
        heading: "Ta bort aktivitet?",
        content: `Är du säker på att du vill ta bort ”${row.name}”?`,
        confirm: "Ja, ta bort",
        dismiss: "Avbryt",
    });
    if (confirmed) {
        commit();
    }
}
</script>

<template>
    <section id="fcrudactions" aria-labelledby="fcrudactions-heading" class="demo">
        <component-heading id="fcrudactions-heading" :names="['FCrudDataset']" />
        <p class="demo__description">
            Åtgärdsknapparna ändra och ta bort är avsedda inuti en datamängd
            (FCrudDataset). De öppnar mängdens formulär- respektive
            bekräftelsedialog – prova genom att klicka. FCrudButton togs bort
            i FKUI 7; knapparna är FButton med mängdens updateItem/deleteItem.
        </p>
        <f-crud-dataset
            v-model="activities"
            :on-create="onCreate"
            :on-update="onUpdate"
            :on-delete="onDelete"
        >
            <template #default="{ updateItem, deleteItem }">
                <ul class="crud-demo-list">
                    <li v-for="activity in activities" :key="activity.id">
                        <span>{{ activity.name }}</span>
                        <span class="crud-demo-list__actions">
                            <f-button
                                icon-left="pen"
                                size="small"
                                variant="tertiary"
                                @click="updateItem(activity)"
                            >
                                Ändra
                            </f-button>
                            <f-button
                                icon-left="trashcan"
                                size="small"
                                variant="tertiary"
                                @click="deleteItem(activity)"
                            >
                                Ta bort
                            </f-button>
                        </span>
                    </li>
                </ul>
            </template>
        </f-crud-dataset>
    </section>
</template>

<style scoped lang="scss">
.crud-demo-list {
    margin: 0;
    padding: 0;
    list-style: none;
    max-width: 32rem;
}

.crud-demo-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--fkds-color-border-weak, #d7d9e0);
}

.crud-demo-list__actions {
    display: inline-flex;
    gap: 0.5rem;
}
</style>