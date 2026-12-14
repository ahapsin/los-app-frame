<template>
  <n-card :class="`shadow-lg`" :segmented="true" size="small">
    <template #header>Pending Transfer</template>
    <template #header-extra>
      <n-space>
        <n-badge :value="dataPending.length" :max="99" type="warning">
          <n-button
            v-show="!searchField"
            strong
            secondary
            type="warning"
            @click="dataPayment = dataPending"
          >
            <template #icon>
              <n-icon>
                <pending-icon />
              </n-icon>
            </template>
            acc HO
          </n-button>
        </n-badge>
      </n-space>
    </template>
    <div>
      <n-data-table
        striped
        size="small"
        :row-key="(row) => row.loan_number"
        :columns="columns"
        :data="dataPayment"
        class="pb-2"
        :pagination="pagination"
        :loading="loadDataPayment"
      />
    </div>
  </n-card>
  <n-modal
    class="w-fit"
    title="Upload Berkas Pencairan"
    v-model:show="showModal"
  >
    <n-card
      :class="`shadow-lg`"
      :bordered="false"
      aria-modal="true"
      title="Detail"
      :segmented="{
        content: true,
        footer: 'soft',
      }"
      size="small"
    >
      <div class="flex justify-between">
        <div>
          <div class="flex border-b p-1 justify-between">
            <label class="w-36">Status</label
            ><span>
              <n-tag strong :type="statusTag(bodyModal.status)">
                {{ bodyModal.status }}</n-tag
              ></span
            >
          </div>
          <div class="flex border-b p-1 justify-between">
            <label class="w-36">No Transaksi</label
            ><span>
              <n-text strong> {{ bodyModal.no_transaksi }}</n-text></span
            >
          </div>
          <div class="flex border-b p-1 justify-between">
            <label class="w-36">Metode Pembayaran</label
            ><span>
              <n-text strong> {{ bodyModal.payment_method }}</n-text></span
            >
          </div>
          <div class="flex border-b p-1 justify-between">
            <label class="w-36">Tanggal</label
            ><span>
              <n-text strong> {{ bodyModal.tgl_transaksi }}</n-text></span
            >
          </div>
          <div class="flex border-b p-1 justify-between">
            <label class="w-36">No Kontrak</label
            ><span>
              <n-text strong> {{ bodyModal.no_fasilitas }}</n-text></span
            >
          </div>

          <div class="flex border-b p-1 justify-between">
            <label class="w-36">Atas Nama </label
            ><span>
              <n-text strong> {{ bodyModal.nama }}</n-text></span
            >
          </div>
          <div class="flex border-b p-1 justify-between">
            <div class="w-36">Alamat</div>
            <n-text strong> {{ bodyModal.alamat }}</n-text>
          </div>
          <div class="flex border-b p-1 justify-between">
            <label class="w-36">Total Tagihan</label
            ><span>
              <n-text strong>
                {{ bodyModal.total_bayar.toLocaleString("US") }}</n-text
              ></span
            >
          </div>

          <div class="flex border-b p-1 justify-between">
            <label class="w-36">Jumlah Uang</label
            ><span>
              <n-text strong class="text-xl font-bold">
                {{ bodyModal.jumlah_uang.toLocaleString("US") }}</n-text
              ></span
            >
          </div>
          <div class="flex border-b p-1 justify-between">
            <label class="w-36">Jumlah Diskon</label
            ><span>
              <n-text strong class="text-red-500">
                {{ formatNumber(bodyModal.diskon?.jumlah) }}</n-text
              ></span
            >
          </div>

          <div class="flex border-b p-1 justify-between">
            <label class="w-36">Pembulatan</label
            ><span>
              <n-text strong>
                {{ bodyModal.pembulatan.toLocaleString("US") }}</n-text
              ></span
            >
          </div>

          <div class="flex border-b p-1 justify-between">
            <label class="w-36">kembalian</label
            ><span>
              <n-text strong>
                {{ bodyModal.kembalian.toLocaleString("US") }}</n-text
              ></span
            >
          </div>
          <!-- <div class="flex border-b p-1 justify-between">
            <label class="w-36">Untuk Pembayaran</label>
            <n-space>
              <n-tag
                size="small"
                v-for="pembayaran in bodyModal.pembayaran"
                :bordered="false"
                :key="pembayaran"
                >{{ pembayaran.title }}
                {{ parseInt(pembayaran.bayar_angsuran).toLocaleString("US") }}
                <span v-show="pembayaran.bayar_denda > 0"
                  >,denda
                  {{
                    parseInt(pembayaran.bayar_denda).toLocaleString("US")
                  }}</span
                >
              </n-tag>
            </n-space>
          </div> -->
          <div class="flex flex-col p-1 justify-between">
            <label class="w-36 mb-2">Detail Pembayaran</label>
            <n-table :single-line="false">
              <thead>
                <tr>
                  <th>#</th>
                  <th class="text-right">Tagihan</th>
                  <th class="text-right">Bayar</th>
                  <th class="text-right">Diskon</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th class="text-right">Pokok</th>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.tagihan?.pokok) }}
                  </td>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.bayar?.pokok) }}
                  </td>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.diskon?.pokok) }}
                  </td>
                </tr>
                <tr>
                  <th class="text-right">Bunga</th>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.tagihan?.bunga) }}
                  </td>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.bayar?.bunga) }}
                  </td>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.diskon?.bunga) }}
                  </td>
                </tr>
                <tr>
                  <th class="text-right">Pinalti</th>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.tagihan?.pinalti) }}
                  </td>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.bayar?.pinalti) }}
                  </td>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.diskon?.pinalti) }}
                  </td>
                </tr>
                <tr>
                  <th class="text-right">Denda</th>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.tagihan?.denda) }}
                  </td>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.bayar?.denda) }}
                  </td>
                  <td class="text-right">
                    {{ formatNumber(bodyModal.diskon?.denda) }}
                  </td>
                </tr>
                <tr>
                  <th class="text-right">Jumlah</th>
                  <td class="text-right font-bold">
                    {{ formatNumber(bodyModal.tagihan?.jumlah) }}
                  </td>
                  <td class="text-right font-bold">
                    {{ formatNumber(bodyModal.bayar?.jumlah) }}
                  </td>
                  <td class="text-right font-bold">
                    {{ formatNumber(bodyModal.diskon?.jumlah) }}
                  </td>
                </tr>
              </tbody>
            </n-table>
          </div>

          <div class="mt-4">
            <n-popconfirm
              :show-icon="false"
              positive-text="konfirmasi"
              negative-text="reject"
              @positive-click="handlePositiveClick(bodyModal.no_transaksi)"
              @negative-click="handleNegativeClick(bodyModal.no_transaksi)"
            >
              <template #trigger>
                <n-button type="primary" class="w-full">Approve</n-button>
              </template>
              <n-input
                type="textarea"
                placeholder="keterangan"
                v-model:value="keterangan"
              ></n-input>
            </n-popconfirm>
          </div>
        </div>
      </div>
      <div v-show="bodyModal.payment_method == 'transfer'">
        <n-divider>bukti transfer</n-divider>
        <n-image :src="bodyModal.attachment" class="max-w-36 w-20 h-20" />
      </div>
    </n-card>
  </n-modal>
</template>
<script setup>
import { useApi } from "../../../../helpers/axios";
// import { useSearch } from "../../../../helpers/searchObject";
import { AccessTimeRound as pendingIcon } from "@vicons/material";
import _ from "lodash";
import { NBadge, NButton, NIcon, NTag, useMessage } from "naive-ui";
import { computed, h, onMounted, reactive, ref } from "vue";
import router from "../../../../router";

const formatNumber = (value) => {
  return Number(value || 0).toLocaleString("US");
};
const searchField = ref(false);
const checkedRowCredit = ref([]);
const pagination = ref({ pageSize: 10 });
const totalPay = computed(() => {
  const totalInstallment = () =>
    checkedRowCredit.value.reduce(
      (total, installment) => total + installment.bayar_angsuran,
      0,
    );
  const totalPenalty = () =>
    checkedRowCredit.value.reduce(
      (total, installment) => total + installment.bayar_denda,
      0,
    );
  const combinedTotal = () => totalInstallment() + totalPenalty();
  return combinedTotal();
});
const pageData = reactive({
  no_facility: null,
  total_bayar: totalPay,
  jumlah_uang: 0,
  payment_method: "cash",
  pembulatan: 0,
  kembalian: computed(() =>
    pageData.jumlah_uang
      ? pageData.jumlah_uang - pageData.total_bayar - pageData.pembulatan
      : 0,
  ),
  struktur: checkedRowCredit,
  bank_tujuan: null,
  no_rekening: null,
  bukti_transafer: null,
});
const createColumns = () => {
  return [
    {
      title: "cabang",
      sorter: "default",
      key: "cabang",
    },
    {
      title: "no kontrak",
      sorter: "default",
      key: "no_fasilitas",
    },
    {
      title: "no transaksi",
      sorter: "default",
      ellipsis: {
        tooltip: true,
      },
      key: "no_transaksi",
    },
    {
      title: "tanggal",
      key: "tgl_transaksi",
      sorter: "default",
    },
    {
      title: "metode",
      key: "payment_method",
      sorter: "default",
    },
    {
      title: "atas nama",
      key: "nama",
      sorter: "default",
    },
    {
      title: "nominal",
      key: "total_bayar",
      align: "right",
      render(row) {
        return h("div", row.jumlah_uang.toLocaleString("US"));
      },
      sorter: "default",
    },
    {
      title: "status",
      key: "STATUS",
      render(row) {
        return h(
          NTag,
          {
            type: statusTag(row.status),
            onClick: () => {
              handleAction(row);
            },
          },
          {
            default: () => row.status,
          },
        );
      },
    },
    {
      align: "right",
      key: "action",
      render(row) {
        return h(
          NBadge,
          {
            dot: true,
            show: row.STATUS == "PENDING" ? true : false,
          },
          {
            default: () => {
              return h(
                NButton,
                {
                  secondary: true,
                  round: true,
                  onClick: () => {
                    handleAction(row);
                  },
                },
                {
                  default: () => "detail",
                },
              );
            },
          },
        );
      },
    },
  ];
};
const showModal = ref(false);
const bodyModal = ref([]);
const handleAction = (e) => {
  showModal.value = true;
  bodyModal.value = e;
};

const statusTag = (e) => {
  if (e === "CANCEL") {
    return "error";
  }
  if (e === "PAID") {
    return "success";
  }
  if (e === "PENDING") {
    return "warning";
  }
};
const columns = createColumns();
let userToken = localStorage.getItem("token");
const keterangan = ref();
const loadingConf = ref(false);
const handlePositiveClick = async (e) => {
  loadingConf.value = true;
  const bodyPost = {
    no_invoice: e,
    flag: "yes",
    keterangan: keterangan.value,
    struktur: bodyModal.value.struktur,
  };
  const response = await useApi({
    method: "POST",
    api: `payment_approval`,
    data: bodyPost,
    token: userToken,
  });
  if (!response.ok) {
    loadingConf.value = true;
    message.error("konfirmasi gagal");
  } else {
    loadingConf.value = false;
    message.success("konfirmasi berhasil");
    getDataPayment();
    showModal.value = false;
    router.push({ name: "pending transfer" });
  }
};
const handleNegativeClick = async (e) => {
  loadingConf.value = true;
  const bodyPost = {
    no_invoice: e,
    flag: "no",
    keterangan: keterangan.value,
    struktur: bodyModal.value.struktur,
  };
  const response = await useApi({
    method: "POST",
    api: `payment_approval`,
    data: bodyPost,
    token: userToken,
  });
  if (!response.ok) {
    loadingConf.value = true;
    message.error("konfirmasi gagal");
  } else {
    loadingConf.value = false;
    message.success("konfirmasi berhasil");
    getDataPayment();
    showModal.value = false;
    router.push({ name: "pending transfer" });
  }
};
const dataPayment = ref([]);
const loadDataPayment = ref(false);
const dataPending = ref([]);
const message = useMessage();
const getDataPayment = async () => {
  loadDataPayment.value = true;
  let userToken = localStorage.getItem("token");
  const response = await useApi({
    method: "GET",
    api: "pending_payment",
    token: userToken,
  });
  if (!response.ok) {
    console.log(response.error);
  } else {
    loadDataPayment.value = false;
    dataPayment.value = response.data;
    dataPending.value = _.filter(dataPayment.value, { STATUS: "PENDING" });
  }
};
onMounted(() => getDataPayment());
</script>
