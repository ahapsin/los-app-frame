import { defineStore } from "pinia";
import { ref } from "vue";
import { useApi } from "../helpers/axios";

export const useSettingStore = defineStore("setting", () => {
  const userToken = localStorage.getItem("token");
  const menuStatus = ref();
  const loading = ref(false);

  const getMenuStatus = async (id) => {
    loading.value = true;
    const res = await useApi({
      method: "get",
      api: `find-menu-by-id/${id}`,
      token: userToken,
    });
    menuStatus.value = res.data.data || [];
    loading.value = false;
    return res;
  };

  const create = (data) =>
    useApi({ method: "post", api: "trx-transaction", data, token: userToken });

  const update = (data) => {
    const userToken = localStorage.getItem("token");
    useApi({
      method: "POST",
      api: `update-status-menu-by-id`,
      data,
      token: userToken,
    });
  };

  const remove = (id) =>
    useApi({
      method: "delete",
      api: `trx-transaction/${id}`,
      token: userToken,
    });

  return { menuStatus, loading, getMenuStatus, create, update, remove };
});
