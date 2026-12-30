<template>
  <div class="flex flex-col gap-4">
    <div class="flex gap-2">
      <n-card v-for="i in balance" :key="i">
        <div class="flex w-full justify-between items-center">
          <div class="flex flex-col w-full">
            <n-text
              >Saldo POS <b>{{ i.BranchName }}</b></n-text
            >
            <div class="flex items-center gap-4">
              <n-text
                class="text-3xl font-bold font-mono"
                :class="i.Balance < 0 ? 'text-red-500' : 'text-green-600'"
              >
                Rp. {{ i.Balance.toLocaleString("id-ID") }}
              </n-text>
            </div>
            <n-text class="text-xs font-bold font-mono" :depth="3">
              {{ i.UpdatedAt }}
            </n-text>
          </div>
        </div>
      </n-card>
    </div>

    <n-card title="Transaksi Kas Cabang">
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
import { NTag, NText } from "naive-ui";
import { computed, h, onMounted, ref } from "vue";

import SearchTable from "../../../../components/molecules/SearchTable.vue";
import { useKasCabang } from "../../../../stores/KasCabangStore";

const storeKasCabang = useKasCabang();

const dateRange = ref(null);

const balance = computed(() => storeKasCabang.saldo);

const filteredData = computed(() => {
  if (!dateRange.value) return storeKasCabang.list;

  const [start, end] = dateRange.value;

  return storeKasCabang.list.filter((item) => {
    const tanggal = new Date(item.Waktu).getTime();

    const startDate = new Date(start);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(end);
    endDate.setHours(23, 59, 59, 999);

    return tanggal >= startDate.getTime() && tanggal <= endDate.getTime();
  });
});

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

onMounted(() => {
  storeKasCabang.getAll();
});
</script>
