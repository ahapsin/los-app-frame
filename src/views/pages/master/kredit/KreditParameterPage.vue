<template>
  <n-space vertical>
    <n-card
      :class="`shadow-lg`"
      :title="`Tabel ${$route.name}`"
      size="small"
      :segmented="true"
    >
      <template #header-extra>
        <n-space>
          <n-button @click="handleImport" type="info">Import data</n-button>
          <n-button @click="handleSkema" secondary>Lihat Skema </n-button>
        </n-space>
      </template>
      <n-space vertical :size="12">
        <SearchTable
          :columns="columns"
          :data="flatten(data)"
          :export-excel="true"
          :export-full-data="true"
          export-filename="Data Kredit Parameter.csv"
        >
          <template #action-btn>
            <n-button type="primary" @click="handleAdd">
              Tambah Parameter
            </n-button>
          </template>
        </SearchTable>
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
    <template #header-extra>
      <n-popconfirm
        negative-text="Tidak jadi !"
        positive-text="Ya, Hapus"
        @positive-click="handlePositiveClick"
      >
        <template #trigger>
          <n-button type="error"> Hapus Parameter </n-button>
        </template>
        Apakah anda yakin akan menghapus parameter ini ?
      </n-popconfirm>
    </template>
    <FormKreditParameter @submit="handleAddSubmit" :data="pickedData" />
  </n-modal>
  <n-modal v-model:show="modalAdd">
    <n-card class="w-4/6" title="Tambah Parameter" :segmented="true">
      <FormKreditParameter @submit="handleAddSubmit" />
    </n-card>
  </n-modal>
  <n-modal v-model:show="modalImport" :style="{ width: '50vw' }">
    <ImportDataParameter @imported="handleImported" />
  </n-modal>
  <n-modal v-model:show="modalSkema" :style="{ width: '50vw' }">
    <PricelistLayout />
  </n-modal>
</template>
<script setup>
import { NButton, useMessage } from "naive-ui";
import { h, onMounted, ref } from "vue";
import SearchTable from "../../../../components/molecules/SearchTable.vue";
import { useApi } from "../../../../helpers/axios";
import FormKreditParameter from "./FormKreditParameter.vue";
import ImportDataParameter from "./ImportDataParameter.vue";
import PricelistLayout from "./PricelistLayout.vue";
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
    title: "Periode",
    key: "Periode",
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
const modalImport = ref(false);
const modalSkema = ref(false);

const pickedData = ref();
const message = useMessage();
const formatRibuan = (value) => {
  return new Intl.NumberFormat("id-ID").format(Number(value) || 0);
};
const flatten = (data) =>
  data.map(({ Parameter = [], ...rest }) => ({
    ...rest,
    ...Object.fromEntries(Parameter.map(({ key, value }) => [key, value])),
  }));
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
const deleteData = async (id) => {
  loadingPage.value = true;
  let userToken = localStorage.getItem("token");
  const response = await useApi({
    method: "delete",
    api: `ms_product/${id}`,
    token: userToken,
  });
  if (!response.ok) {
    message.error("ERROR API TRANSACTION");
  } else {
    loadingPage.value = false;
  }
};

const handlePositiveClick = async () => {
  await deleteData(pickedData.value.Id);
  modalDetail.value = false;
  await getData();

  message.success("parameter dihapus");
};
const handleDetail = (row) => {
  modalDetail.value = true;
  pickedData.value = data.value.find((item) => item.SchemeId === row.SchemeId);
};
const handleAdd = () => {
  modalAdd.value = true;
};

const handleAddSubmit = () => {
  modalDetail.value = false;
  modalAdd.value = false;
  getData();
};

const handleImport = () => {
  modalImport.value = true;
};

const handleSkema = () => {
  modalSkema.value = true;
};

const handleImported = () => {
  modalImport.value = false;
  getData();
};
onMounted(() => {
  getData();
});
</script>
