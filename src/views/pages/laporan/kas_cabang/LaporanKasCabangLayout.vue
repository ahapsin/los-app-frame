<template>
  <div class="flex flex-col gap-4">
    <div class="flex gap-2">
      <n-data-table
        :data="balance"
        :columns="columnsSaldo"
        :exportExcel="true"
        :export-full-data="true"
        exportFilename="laporan kas cabang.xlsx"
      />
    </div>

    <n-card title="Transaksi Kas Cabang">
      <template #header-extra>
        <n-select
          v-model:value="filterPos"
          :options="posOptions"
          clearable
          placeholder="Semua POS"
          style="width: 160px"
        />
      </template>
      <SearchTable
        :data="filteredData"
        :columns="columns"
        :exportExcel="true"
        :export-full-data="true"
        exportFilename="laporan kas cabang.xlsx"
      >
        <template #action-btn>
          <n-date-picker
            v-model:value="dateRange"
            type="daterange"
            clearable
            format="dd-MM-yyyy"
            placeholder="Pilih rentang tanggal"
            style="width: 360px"
          />
        </template>
      </SearchTable>
    </n-card>
  </div>
</template>

<script setup>
import { NButton, NTag, NText } from "naive-ui";
import { computed, h, onMounted, ref } from "vue";

import SearchTable from "../../../../components/molecules/SearchTable.vue";
import { useKasCabang } from "../../../../stores/KasCabangStore";

const storeKasCabang = useKasCabang();

const dateRange = ref(null);

const balance = computed(() => storeKasCabang.saldo);

const filteredData = computed(() => {
  return storeKasCabang.list.filter((item) => {
    const matchPos = !filterPos.value || item.Pos === filterPos.value;

    let matchDate = true;

    if (dateRange.value) {
      const [start, end] = dateRange.value;

      const tanggal = new Date(item.Waktu).getTime();

      const startDate = new Date(start);
      startDate.setHours(0, 0, 0, 0);

      const endDate = new Date(end);
      endDate.setHours(23, 59, 59, 999);

      matchDate =
        tanggal >= startDate.getTime() && tanggal <= endDate.getTime();
    }

    return matchPos && matchDate;
  });
});

const filterPos = ref(null);

const posOptions = computed(() =>
  [...new Set(storeKasCabang.list.map((item) => item.Pos).filter(Boolean))].map(
    (pos) => ({
      label: pos,
      value: pos,
    }),
  ),
);
const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(value || 0);

const columns = [
  {
    title: "Waktu",
    key: "Waktu",
    width: 170,
  },
  {
    title: "POS",
    key: "Pos",
    width: 100,
    align: "center",
    render: (row) => row.Pos || "-",
  },
  {
    title: "Deskripsi",
    key: "Deskripsi",
    minWidth: 250,
    ellipsis: {
      tooltip: true,
    },
  },
  {
    title: "Jenis",
    key: "Jenis",
    width: 90,
    align: "center",
    render: (row) =>
      h(
        NTag,
        {
          type: row.Jenis === "IN" ? "success" : "error",
          size: "small",
        },
        { default: () => row.Jenis },
      ),
  },
  {
    title: "Nominal",
    key: "Nominal",
    width: 140,
    align: "right",
    render: (row) =>
      h(
        NText,
        {
          type: row.Jenis === "OUT" ? "error" : "success",
          strong: true,
        },
        { default: () => formatRupiah(row.Nominal) },
      ),
  },
  {
    title: "Saldo",
    key: "Saldo",
    width: 140,
    align: "right",
    render: (row) =>
      h(
        NText,
        {
          type: row.Saldo < 0 ? "error" : "success",
          strong: true,
        },
        { default: () => formatRupiah(row.Saldo) },
      ),
  },
];

const columnsSaldo = [
  {
    title: "Cabang",
    key: "BranchName",
    width: 160,
  },
  {
    title: "Terakhir Diperbarui",
    key: "UpdatedAt",
    width: 180,
  },
  {
    title: "Saldo",
    key: "Balance",
    width: 180,
    align: "right",
    render: (row) =>
      h(
        NText,
        {
          type: row.Balance < 0 ? "error" : "success",
          strong: true,
        },
        { default: () => formatRupiah(row.Balance) },
      ),
  },
  {
    title: "Aksi",
    key: "action",
    width: 100,
    align: "right",
    render: (row) =>
      h(
        NButton,
        {
          size: "small",
          type: "primary",
          secondary: true,
          onClick: () => {
            filterPos.value = row.BranchName;
          },
        },
        { default: () => "Detail" },
      ),
  },
];

onMounted(() => {
  storeKasCabang.getAll();
});
</script>
