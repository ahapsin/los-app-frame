import { defineStore } from "pinia";
import { ref } from "vue";
import { useApi } from "../helpers/axios";

export const useKasCabang = defineStore("kas_cabang", () => {
  const userToken = localStorage.getItem("token");
  const list = ref([]);
  const saldo = ref();
  const loading = ref(false);

  const getAll = async () => {
    loading.value = true;
    const res = await useApi({
      method: "get",
      api: "trx-transaction-reports",
      token: userToken,
    });
    list.value = res.data.data?.Transaksi || [];
    saldo.value = res.data.data?.Saldo || {};
    loading.value = false;
    return res;
  };

  return { list, saldo, loading, getAll };
});
