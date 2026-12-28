<template>
  <n-spin :show="isLoading">
    <n-card title="Skema Pricelist" segmented>
      <template #header-extra>
        <n-button type="success" :disabled="!data.length" @click="exportExcel">
          <template #icon>
            <v-icon name="bi-download"></v-icon>
          </template>
          Export Excel
        </n-button>
      </template>
      <n-tabs type="card" v-model:value="tab">
        <n-tab-pane
          v-for="(item, index) in data"
          :key="index"
          :name="item.jenis_angsuran"
          :tab="item.jenis_angsuran"
        >
          <div class="max-h-[500px] overflow-auto">
            <table class="w-full border-collapse border border-gray-300">
              <thead>
                <tr class="sticky sticky-top top-0 bg-pr text-white">
                  <th
                    v-for="key in [
                      'plafond',
                      ...Object.keys(item.rows[0] || {}).filter(
                        (k) => k !== 'plafond',
                      ),
                    ]"
                    :key="key"
                    class="border p-2 text-center"
                  >
                    {{ key === "plafond" ? "Plafond" : `${key} Bulan` }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, rowIndex) in item.rows"
                  :key="rowIndex"
                  class="odd:bg-pr-50"
                >
                  <td
                    v-for="key in [
                      'plafond',
                      ...Object.keys(row).filter((k) => k !== 'plafond'),
                    ]"
                    :key="key"
                    class="border p-2 text-center"
                  >
                    {{ Number(row[key]).toLocaleString("id-ID") }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </n-tab-pane>
      </n-tabs>
    </n-card>
  </n-spin>
</template>
<script setup>
import * as XLSX from "xlsx";
import { useApi } from "../../../../helpers/axios";
const data = ref([]);
const tab = ref("bulanan");
const isLoading = ref(false);
const getData = async () => {
  isLoading.value = true;
  let userToken = localStorage.getItem("token");
  const response = await useApi({
    method: "GET",
    api: `ms_product_schema`,
    token: userToken,
  });
  if (response.ok) {
    data.value = response.data;
    isLoading.value = false;
  }
};
const exportExcel = () => {
  const workbook = XLSX.utils.book_new();

  data.value.forEach((item) => {
    if (!item.rows?.length) return;

    const rows = item.rows.map((row) => {
      const result = {
        Plafond: Number(row.plafond) || 0,
      };

      Object.keys(row)
        .filter((key) => key !== "plafond")
        .forEach((key) => {
          result[`${key} Bulan`] = Number(row[key]) || 0;
        });

      return result;
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);

    // Lebar kolom
    worksheet["!cols"] = Object.keys(rows[0]).map((key) => ({
      wch: Math.max(key.length + 5, 15),
    }));

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      item.jenis_angsuran.substring(0, 31),
    );
  });

  XLSX.writeFile(
    workbook,
    `Skema_Pricelist_${new Date().toISOString().slice(0, 10)}.xlsx`,
  );
};
onMounted(() => {
  getData();
});
</script>
