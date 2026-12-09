<template>
  <n-space vertical>
    <n-card
      :class="`shadow-lg`"
      :title="`Tabel ${$route.name}`"
      size="small"
      :segmented="true"
    >
      <template #header-extra>
        <n-space class="!gap-1">
          <div class="me-1">
            <n-space>
              <n-button type="primary" @click="handleAdd">Tambah</n-button>
            </n-space>
          </div>
        </n-space>
      </template>
      <n-space vertical :size="12" class="pt-4">
        <n-data-table
          :pagination="{ pageSize: 5 }"
          :loading="loadingPage"
          size="small"
          striped
          :columns="columns"
          :data="data"
        />
      </n-space>
    </n-card>
  </n-space>
  <n-modal
    v-model:show="modalDetail"
    preset="card"
    style="width: 80vw"
    title="Detail data parameter"
    :segmented="true"
  >
    <FormKreditParameter @submit="handleAddSubmit" :data="pickedData" />
  </n-modal>
  <n-modal v-model:show="modalAdd">
    <n-card class="w-4/6" title="Tambah Parameter" :segmented="true">
      <FormKreditParameter @submit="handleAddSubmit" />
    </n-card>
  </n-modal>
</template>
<script setup>
import { NButton, useMessage } from "naive-ui";
import { h, onMounted, ref } from "vue";
import { useApi } from "../../../../helpers/axios";
import FormKreditParameter from "./FormKreditParameter.vue";

const columns = [
  {
    title: "Kategori",
    key: "Kategori",
    sorter: "default",
  },
  {
    title: "Tenor",
    key: "Tenor",
    sorter: "default",
  },
  {
    title: "Minimal",
    key: "MinNominal",
    sorter: "default",
    render: (row) => formatRibuan(row.MinNominal),
  },
  {
    title: "Maksimal",
    key: "MaxNominal",
    sorter: "default",
    render: (row) => formatRibuan(row.MaxNominal),
  },
  {
    title: "Action",
    key: "action",
    align: "right",
    render: (row) =>
      h(
        NButton,
        {
          size: "small",
          type: "info",
          secondary: true,
          onClick: () => handleDetail(row),
        },
        { default: () => "Detail" },
      ),
  },
];
const loadingPage = ref(false);
const data = ref([]);
const modalDetail = ref(false);
const modalAdd = ref(false);
const pickedData = ref();
const message = useMessage();
const formatRibuan = (value) => {
  return new Intl.NumberFormat("id-ID").format(Number(value) || 0);
};

const getData = async () => {
  loadingPage.value = true;
  let userToken = localStorage.getItem("token");
  const response = await useApi({
    method: "GET",
    api: `ms_product`,
    token: userToken,
  });
  if (!response.ok) {
    message.error("ERROR API TRANSACTION");
  } else {
    loadingPage.value = false;
    data.value = response.data.data;
  }
};
const handleDetail = (row) => {
  modalDetail.value = true;
  pickedData.value = row;
};
const handleAdd = () => {
  modalAdd.value = true;
};
const handleAddSubmit = () => {
  console.log("diupdate");
  modalDetail.value = false;
  modalAdd.value = false;
  getData();
};
onMounted(() => {
  getData();
});
</script>
