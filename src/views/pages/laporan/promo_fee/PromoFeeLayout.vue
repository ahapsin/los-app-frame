<template>
  <div class="flex flex-col gap-4">
    <n-card>
      <div class="flex w-full justify-between items-center">
        <div class="flex flex-col w-full">
          <n-text>Total Saldo</n-text>
          <div class="flex items-center gap-4">
            <n-text
              class="text-3xl font-bold font-mono"
              :class="balance?.Balance < 0 ? 'text-red-500' : 'text-green-500'"
            >
              Rp.
              {{
                storeFee.loading
                  ? "-"
                  : (balance?.Balance ?? 0).toLocaleString("id-ID")
              }}
            </n-text>

            <n-button circle secondary @click="handleRefresh">
              <v-icon name="bi-arrow-repeat" />
            </n-button>
          </div>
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
      <n-empty description="Belum Ada Data" v-if="storeFee.list?.length === 0">
      </n-empty>
      <n-list bordered v-else>
        <n-list-item
          v-for="(item, index) in storeFee.list.slice(0, 10)"
          :key="index"
        >
          <ListItem>
            <template #icon>
              <div
                class="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                :class="
                  item.Type === 'IN'
                    ? 'bg-green-50 text-green-600'
                    : 'bg-red-50 text-red-600'
                "
              >
                <ArrowUpRight v-if="item.Type === 'OUT'" class="w-6 h-6" />
                <ArrowDownLeft v-else class="w-6 h-6" />
              </div>
            </template>
            <template #title> {{ item.Descr }}</template>
            <template #description>
              {{ item.CreatedBy }} · {{ item.CreatedAt }}</template
            >
            <template #action>
              <div
                class="font-semibold text-sm whitespace-nowrap"
                :class="item.Type === 'IN' ? 'text-green-600' : 'text-red-600'"
              >
                {{ item.Type === "IN" ? "+" : "-" }}
                {{ formatNumber(item.Value) }}
              </div>
            </template>
          </ListItem>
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
      exportFilename="data_transaksi_saldo.xlsx"
    >
      <template #action-btn>
        <n-date-picker
          v-model:value="dateRange"
          type="daterange"
          clearable
          format="dd-MM-yyyy"
          value-format="timestamp"
          placeholder="Pilih rentang tanggal"
          style="width: 360px"
        />
      </template>
    </SearchTable>
  </n-modal>
</template>
<script setup>
import { ArrowDownLeft, ArrowUpRight } from "@vicons/tabler";
import { NTag } from "naive-ui";
import { onMounted } from "vue";
import SearchTable from "../../../../components/molecules/SearchTable.vue";
import { useFeeStore } from "../../../../stores/FeeStore.js";
import FormPengeluaran from "./FormPengeluaran.vue";
import FormPenyesuaian from "./FormPenyesuaian.vue";

const storeFee = useFeeStore();

const modalPengeluaran = ref(false);
const modalPenyesuaian = ref(false);
const modalTransaksi = ref(false);

const dateRange = ref(null);

const filteredData = computed(() => {
  if (!dateRange.value) return storeFee.list;

  const [start, end] = dateRange.value;

  return storeFee.list.filter((item) => {
    const tanggal = new Date(item.CreatedAt).getTime();

    const startDate = new Date(start);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(end);
    endDate.setHours(23, 59, 59, 999);

    return tanggal >= startDate.getTime() && tanggal <= endDate.getTime();
  });
});

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const columns = [
  {
    title: "Waktu",
    key: "CreatedAt",
    width: 170,
    sorter: "default",
  },
  {
    title: "Dibuat Oleh",
    key: "CreatedBy",
  },
  {
    title: "Keterangan",
    key: "Descr",
    width: 500,
  },
  {
    title: "Jenis",
    key: "Type",
    render(row) {
      return h(
        NTag,
        {
          type: row.Type === "IN" ? "success" : "error",
          bordered: false,
        },
        {
          default: () => (row.Type === "IN" ? "Masuk" : "Keluar"),
        },
      );
    },
  },
  {
    title: "Nominal",
    key: "Value",
    render(row) {
      return `${Number(row.Value).toLocaleString("US")}`;
    },
  },
  {
    title: "Saldo",
    key: "Balance",
    render(row) {
      return `${Number(row.Balance).toLocaleString("US")}`;
    },
  },
];

const addPengeluaran = () => {
  modalPengeluaran.value = true;
};

const handleSubmitPengeluaran = async (e) => {
  await storeFee.create(e);
  await storeFee.getAll();
  modalPengeluaran.value = false;
  modalPenyesuaian.value = false;
};

const handleCancelPengeluaran = () => {
  modalPengeluaran.value = false;
  modalPenyesuaian.value = false;
};

const addPenyesuaian = () => {
  modalPenyesuaian.value = true;
};

const handleAllTransaction = () => {
  modalTransaksi.value = true;
};

const balance = computed(() => {
  return storeFee.saldo;
});

const handleRefresh = () => {
  storeFee.getAll();
};
onMounted(() => {
  storeFee.getAll();
});
</script>
