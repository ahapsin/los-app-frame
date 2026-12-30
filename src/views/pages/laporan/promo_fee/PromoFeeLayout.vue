<template>
  <div class="flex flex-col gap-4">
    <n-card>
      <div class="flex w-full justify-between items-center">
        <div class="flex flex-col w-full">
          <n-text>Total Saldo</n-text>
          <n-text class="text-3xl font-bold font-mono"
            >Rp. {{ balance?.Balance?.toLocaleString("US") }}</n-text
          >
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
                    ? 'bg-green-50 text-green-600 border border-green-500'
                    : 'bg-red-50 text-red-600'
                "
              >
                <v-icon
                  :name="
                    item.Type === 'IN'
                      ? 'bi-arrow-down-left'
                      : 'bi-arrow-up-right'
                  "
                />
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
      :data="storeFee.list"
      :columns="columns"
      :exportExcel="true"
      exportFilename="data_transaksi_saldo.xlsx"
    />
  </n-modal>
</template>
<script setup>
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

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const columns = [
  {
    title: "WAKTU",
    key: "CreatedAt",
    width: 170,
    sorter: "default",
  },
  {
    title: "POS",
    key: "BranchName",
  },
  {
    title: "NO KONTRAK",
    key: "NoKontrak",
  },
  {
    title: "NAMA CUSTOMER",
    key: "NamaCustomer",
  },
  {
    title: "TIPE ANGSURAN",
    key: "TipeAngsuran",
  },
  {
    title: "PROMO FEE",
    key: "PromoFee",
     render(row) {
      return `${Number(row.Value).toLocaleString("US")}`;
    },
  },
  {
    title: "DANA PROGRAM",
    key: "DanaProgram",
     render(row) {
      return `${Number(row.Value).toLocaleString("US")}`;
    },
  },
  {
    title: "SUPPORT DIVISI",
    key: "SupportDivisi",
     render(row) {
      return `${Number(row.Value).toLocaleString("US")}`;
    },
  },
  {
    title: "JENIS",
    key: "Type",
    align: "right",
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
  }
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

onMounted(() => {
  storeFee.getAll();
});
</script>
