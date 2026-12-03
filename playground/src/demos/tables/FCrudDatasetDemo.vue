<script setup lang="ts">
import { ref } from "vue";
import {
    FCrudDataset,
    FTable,
    FTextField,
    defineTableColumns,
    useModal,
    type FCrudDatasetCommitCreate,
    type FCrudDatasetCommitDelete,
    type FCrudDatasetCommitUpdate,
} from "@fkui/vue";
import ComponentHeading from "../../components/ComponentHeading.vue";
import GearRowModal from "../../components/modals/GearRowModal.vue";

interface GearRow {
    namn: string;
    kategori: string;
    antal: string;
}

const rows = ref<GearRow[]>([
    { namn: "Laptop", kategori: "Datorer", antal: "12" },
    { namn: "Skärm 27 tum", kategori: "Skärmar", antal: "8" },
    { namn: "Konferensmikrofon", kategori: "Ljud", antal: "3" },
    { namn: "Dokumentskanner", kategori: "Kontor", antal: "2" },
]);

// v7: FCrudDataset öppnar inga modaler själv – appen gör det via useModal()
// och ropar commit() när åtgärden ska genomföras.
const { formModal, confirmModal } = useModal();

async function onCreate(commit: FCrudDatasetCommitCreate<GearRow>): Promise<void> {
    try {
        const row = await formModal<GearRow>(GearRowModal, {
            props: { value: { namn: "", kategori: "", antal: "0" } },
        });
        commit(row);
    } catch {
        /* användaren avbröt */
    }
}

async function onUpdate(
    row: GearRow,
    commit: FCrudDatasetCommitUpdate<GearRow>,
): Promise<void> {
    try {
        const modified = await formModal<GearRow>(GearRowModal, {
            props: { value: row },
        });
        commit(modified);
    } catch {
        /* användaren avbröt */
    }
}

async function onDelete(
    row: GearRow,
    commit: FCrudDatasetCommitDelete,
): Promise<void> {
    const confirmed = await confirmModal({
        heading: "Ta bort utrustning?",
        content: `Vill du verkligen ta bort ”${row.namn}”?`,
        confirm: "Ja, ta bort",
        dismiss: "Avbryt",
    });
    if (confirmed) {
        commit();
    }
}

const columns = defineTableColumns<GearRow>([
    { type: "text", header: "Utrustning", key: "namn" },
    { type: "text", header: "Kategori", key: "kategori" },
    { type: "text:number", header: "Antal", key: "antal", decimals: 0 },
]);
</script>

<template>
    <section id="fcruddataset" aria-labelledby="fcruddataset-heading" class="demo">
        <component-heading id="fcruddataset-heading" :names="['FCrudDataset']" />
        <p class="demo__description">
            Datamängd med inbyggd redigering och borttagning – åtgärdsmenyn
            i tabellen öppnar formulärmodalen (Ändra) respektive
            bekräftelsedialogen (Ta bort).
        </p>
        <f-crud-dataset
            v-model="rows"
            :on-create="onCreate"
            :on-update="onUpdate"
            :on-delete="onDelete"
        >
            <f-table :rows :columns>
                <template #caption> Utrustning i lager </template>
            </f-table>
        </f-crud-dataset>
    </section>
</template>