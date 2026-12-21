import { defineStore } from "pinia";
import { ref } from "vue";
import { useApi } from "../helpers/axios";

export const useFeeStore = defineStore("fee", () => {
  const userToken = localStorage.getItem("token");
  const list = ref([]);
  const saldo = ref();
  const loading = ref(false);

  const getAll = async () => {
    loading.value = true;
    const res = await useApi({
      method: "get",
      api: "trx-transaction",
      token: userToken,
    });
    list.value = res.data.data?.Transaksi || [];
    saldo.value = res.data.data?.Saldo || {};
    loading.value = false;
    return res;
  };

  const create = (data) =>
    useApi({ method: "post", api: "trx-transaction", data, token: userToken });

  const update = (id, data) =>
    useApi({
      method: "put",
      api: `trx-transaction/${id}`,
      data,
      token: userToken,
    });

  const remove = (id) =>
    useApi({
      method: "delete",
      api: `trx-transaction/${id}`,
      token: userToken,
    });

  return { list, saldo, loading, getAll, create, update, remove };
});
