<template>
  <n-card title="Update Data Parameter Kredit" size="small" :segmented="true">
    <template #header-extra>
      <n-space v-if="!loadDataRef">
        <input
          id="files"
          type="file"
          @change="handleFileUpload"
          class="hidden"
          accept=".csv"
        />
        <label
          for="files"
          class="border-2 bg-pr text-white flex p-2 hover:shadow justify-center rounded-xl cursor-pointer"
        >
          <v-icon name="bi-file-earmark-arrow-up"></v-icon>Import
        </label>
      </n-space>
    </template>
    <n-card v-if="importChange">
      <n-alert type="warning" :show-icon="false" class="mb-2">
        <div class="flex justify-between items-center">
          <div class="text-xl">
            {{ csvData.length?.toLocaleString() }} baris data
          </div>
          <n-button type="primary" @click="importData">update data</n-button>
        </div>
      </n-alert>
      <div class="border rounded-lg overflow-hidden">
        <div class="overflow-auto max-h-[500px]">
          <table class="import-table">
            <thead>
              <tr>
                <th class="sticky left-0 z-20 text-center w-14">No</th>
                <th
                  v-for="head in csvHeaders"
                  :key="head"
                  class="whitespace-nowrap"
                >
                  {{ head }}
                </th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(body, index) in csvData" :key="index">
                <td
                  class="sticky left-0 z-10 text-center text-gray-500 font-medium"
                >
                  {{ index + 1 }}
                </td>

                <td
                  v-for="head in csvHeaders"
                  :key="head"
                  class="whitespace-nowrap"
                >
                  {{ body[head] || "-" }}
                </td>
              </tr>

              <tr v-if="!csvData.length">
                <td
                  :colspan="csvHeaders.length + 1"
                  class="text-center py-8 text-gray-400"
                >
                  Tidak ada data
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </n-card>
  </n-card>
</template>
<script setup>
import { useMessage } from "naive-ui";
import Papa from "papaparse"; // Import PapaParse
import { ref } from "vue";
import { useApi } from "../../../../helpers/axios";

const emit = defineEmits();
const csvData = ref([]);
const csvHeaders = ref([]);
const format = ref([]);
const importChange = ref(false);

const loadDataRef = ref(false);
const handleFileUpload = async (event) => {
  // Get the file from the input element
  const file = event.target.files[0];

  if (file) {
    importChange.value = true;
    // Parse the CSV file using PapaParse
    await Papa.parse(file, {
      complete: (result) => {
        console.log(result); // Output parsed CSV result for debugging

        // Set the headers and data from parsed result
        csvHeaders.value = result.data[0];

        csvData.value = result.data.slice(1).map((row) => {
          return Object.fromEntries(
            csvHeaders.value.map((header, index) => [header, row[index]]),
          );
        });

        format.value = csvData.value;
      },
      header: false, // Disable header processing (optional, if you want to keep it as data)
      skipEmptyLines: true, // Skip empty lines
    });
  }
};

const message = useMessage();

const importData = async () => {
  let messageReactive = null;
  messageReactive = message.loading("mengupdate data parameter", {
    duration: 0,
  });
  const userToken = localStorage.getItem("token");
  const response = await useApi({
    method: "post",
    api: "import_ms_product",
    data: format.value,
    token: userToken,
  });
  if (!response.ok) {
    messageReactive.destroy();
    message.error("error update parameter");
  } else {
    message.success("update parameter selesai....");
    messageReactive.destroy();
    messageReactive = null;
    emit("imported", true);
  }
};
</script>

<style scoped>
.import-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 13px;
}

.import-table th {
  position: sticky;
  top: 0;
  z-index: 10;
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  text-align: left;
  padding: 12px 14px;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}

.import-table td {
  padding: 10px 14px;
  border-bottom: 1px solid #f1f5f9;
  color: #334155;
}

.import-table tbody tr:nth-child(even) {
  background: #f8fafc;
}

.import-table tbody tr:hover {
  background: #eff6ff;
}

.import-table tbody tr:last-child td {
  border-bottom: none;
}

.import-table th:first-child,
.import-table td:first-child {
  background: #f1f5f9;
  border-right: 1px solid #e2e8f0;
}
</style>
