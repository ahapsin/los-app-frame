<template>
  <div class="flex flex-col gap-4">
    <n-card>
      <div class="flex w-full justify-between items-center">
        <div class="flex flex-col w-full">
          <n-text>Total Saldo</n-text>
          <n-text class="text-3xl font-bold font-mono">Rp. 2.125.000</n-text>
        </div>
        <div class="mt-4 flex w-full justify-end gap-2">
          <n-button size="large" secondary @click="addPenyesuaian">
            <template #icon>
              <v-icon name="bi-gear" />
            </template>
            Penyesuaian
          </n-button>
          <n-button size="large" type="error" @click="addPengeluaran">
            <template #icon>
              <v-icon name="bi-arrow-up-right-circle-fill" />
            </template>
            Pengeluaran
          </n-button>
        </div>
      </div>
    </n-card>
    <n-card title="Transaksi Terbaru">
      <template #header-extra>
        <n-button quaternary @click="handleAllTransaction"
          ><u>Lihat Semua</u></n-button
        >
      </template>
      <n-list bordered>
        <n-list-item v-for="(item, index) in data" :key="index">
          <div class="flex items-center justify-between gap-3 w-full">
            <div class="flex items-start gap-3 min-w-0">
              <div
                class="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                :class="
                  item.type === 'in'
                    ? 'bg-green-50 text-green-600'
                    : 'bg-red-50 text-red-600'
                "
              >
                <v-icon
                  :name="
                    item.type === 'in'
                      ? 'bi-arrow-down-left'
                      : 'bi-arrow-up-right'
                  "
                />
              </div>

              <div class="min-w-0">
                <div class="font-semibold text-sm">
                  {{ item.descr }}
                </div>
                <div class="text-xs text-gray-400 mt-1">
                  {{ item.person }} · {{ item.time }}
                </div>
              </div>
            </div>

            <div
              class="font-semibold text-sm whitespace-nowrap"
              :class="item.type === 'in' ? 'text-green-600' : 'text-red-600'"
            >
              {{ item.type === "in" ? "+" : "-" }}
              {{ formatNumber(item.value) }}
            </div>
          </div>
        </n-list-item>
      </n-list>
    </n-card>
  </div>
  <n-modal
    v-model:show="modalPengeluaran"
    preset="card"
    title="Tambah Pengeluaran"
    style="width: 60vw"
  >
    <FormPengeluaran />
  </n-modal>
  <n-modal
    v-model:show="modalPenyesuaian"
    preset="card"
    title="Penyesuaian"
    style="width: 60vw"
  >
    <FormPenyesuaian />
  </n-modal>
  <n-modal
    v-model:show="modalTransaksi"
    preset="card"
    title="Semua Transaksi"
    style="width: 60vw"
  >
    <SearchTable
      :data="data"
      :columns="columns"
      :exportExcel="true"
      exportFilename="data_transaksi_saldo"
    />
  </n-modal>
</template>
<script setup>
import { NTag } from "naive-ui";
import SearchTable from "../../../../components/molecules/SearchTable.vue";
import FormPengeluaran from "./FormPengeluaran.vue";
import FormPenyesuaian from "./FormPenyesuaian.vue";

const modalPengeluaran = ref(false);
const modalPenyesuaian = ref(false);
const modalTransaksi = ref(false);

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
const data = [
  {
    time: "2026-12-17 08:10:00",
    descr: "Promo Fee - LN001 - Budi Santoso",
    person: "Budi Santoso",
    type: "in",
    value: 500000,
  },
  {
    time: "2026-12-17 08:25:00",
    descr: "Biaya Operasional Kantor",
    person: "Andi Saputra",
    type: "out",
    value: 150000,
  },
  {
    time: "2026-12-17 08:40:00",
    descr: "Promo Fee - LN003 - Siti Aminah",
    person: "Siti Aminah",
    type: "in",
    value: 750000,
  },
  {
    time: "2026-12-17 09:00:00",
    descr: "Biaya Transportasi",
    person: "Rudi Hartono",
    type: "out",
    value: 250000,
  },
  {
    time: "2026-12-17 09:15:00",
    descr: "Promo Fee - LN005 - Dedi Kurniawan",
    person: "Dedi Kurniawan",
    type: "in",
    value: 1000000,
  },
  {
    time: "2026-12-17 09:30:00",
    descr: "Biaya Konsumsi Rapat",
    person: "Dewi Lestari",
    type: "out",
    value: 350000,
  },
  {
    time: "2026-12-17 10:00:00",
    descr: "Promo Fee - LN007 - Agus Setiawan",
    person: "Agus Setiawan",
    type: "in",
    value: 400000,
  },
  {
    time: "2026-12-17 10:20:00",
    descr: "Biaya Perlengkapan Kantor",
    person: "Rina Marlina",
    type: "out",
    value: 200000,
  },
  {
    time: "2026-12-17 10:45:00",
    descr: "Promo Fee - LN009 - Joko Susilo",
    person: "Joko Susilo",
    type: "in",
    value: 600000,
  },
  {
    time: "2026-12-17 11:00:00",
    descr: "Biaya Pemeliharaan",
    person: "Fitri Handayani",
    type: "out",
    value: 175000,
  },
];

const columns = [
  {
    title: "Waktu",
    key: "time",
    width: 170,
  },
  {
    title: "Keterangan",
    key: "descr",
    minWidth: 200,
  },
  {
    title: "Nama",
    key: "person",
    width: 160,
  },
  {
    title: "Jenis",
    key: "type",
    width: 100,
    render(row) {
      return h(
        NTag,
        {
          type: row.type === "in" ? "success" : "error",
          bordered: false,
        },
        {
          default: () => (row.type === "in" ? "Masuk" : "Keluar"),
        },
      );
    },
  },
  {
    title: "Nominal",
    key: "value",
    width: 160,
    align: "right",
    render(row) {
      return `Rp ${Number(row.value).toLocaleString("id-ID")}`;
    },
  },
];

const addPengeluaran = () => {
  modalPengeluaran.value = true;
};
const addPenyesuaian = () => {
  modalPenyesuaian.value = true;
};

const handleAllTransaction = () => {
  modalTransaksi.value = true;
};
</script>
