<template>
  <div class="flex flex-col gap-4">
    <div class="flex gap-2">
      <n-card v-for="i in balance" :key="i">
        <div class="flex w-full justify-between items-center">
          <div class="flex flex-col w-full">
            <n-text>Saldo POS {{ i.BranchName }}</n-text>
            <div class="flex items-center gap-4">
              <n-text class="text-3xl font-bold font-mono">
                Rp. {{ i.Balance.toLocaleString("US") }}
              </n-text>
            </div>
            <n-text class="text-xs font-bold font-mono" :depth="3">
              {{ i.UpdatedAt }}
            </n-text>
          </div>
        </div>
      </n-card>
    </div>

    <n-card title="Transaksi">
      <SearchTable
        :data="filteredData"
        :columns="columns"
        :exportExcel="true"
        exportFilename="data_transaksi_saldo.xlsx"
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

  <n-modal
    v-model:show="modalPengeluaran"
    preset="card"
    title="Tambah Pengeluaran"
    style="width: 60vw"
  >
    <FormPengeluaran
      @submit="handleSubmitPengeluaran"
      @cancel="handleCancelPengeluaran"
    />
  </n-modal>

  <n-modal
    v-model:show="modalPenyesuaian"
    preset="card"
    title="Penyesuaian"
    style="width: 60vw"
  >
    <FormPenyesuaian
      @submit="handleSubmitPengeluaran"
      @cancel="handleCancelPengeluaran"
    />
  </n-modal>

  <n-modal
    v-model:show="modalTransaksi"
    preset="card"
    title="Semua Transaksi"
    style="width: 60vw"
  >
    <SearchTable
      :data="filteredData"
      :columns="columns"
      :exportExcel="true"
      exportFilename="data_transaksi_cabang.xlsx"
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
  </n-modal>
</template>

<script setup>
import { NTag } from "naive-ui";
import { computed, h, onMounted, ref } from "vue";

import SearchTable from "../../../../components/molecules/SearchTable.vue";
import { useKasCabang } from "../../../../stores/KasCabangStore";
import FormPengeluaran from "./FormPengeluaran.vue";
import FormPenyesuaian from "./FormPenyesuaian.vue";

const storeKasCabang = useKasCabang();

const modalPengeluaran = ref(false);
const modalPenyesuaian = ref(false);
const modalTransaksi = ref(false);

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
    title: "No. Kontrak",
    key: "NoKontrak",
    width: 150,
  },
  {
    title: "Nama Customer",
    key: "NamaCustomer",
    width: 160,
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
    title: "Promo Fee",
    key: "PromoFee",
    width: 130,
    align: "right",
    render: (row) => formatRupiah(row.PromoFee),
  },
  {
    title: "Dana Program",
    key: "DanaProgram",
    width: 140,
    align: "right",
    render: (row) => formatRupiah(row.DanaProgram),
  },
  {
    title: "Support Divisi",
    key: "SupportDivisi",
    width: 140,
    align: "right",
    render: (row) => formatRupiah(row.SupportDivisi),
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
    render: (row) => formatRupiah(row.Nominal),
  },
  {
    title: "Saldo",
    key: "Saldo",
    width: 140,
    align: "right",
    render: (row) => formatRupiah(row.Saldo),
  },
];

const handleCancelPengeluaran = () => {
  modalPengeluaran.value = false;
  modalPenyesuaian.value = false;
};

onMounted(() => {
  storeKasCabang.getAll();
});
</script>
