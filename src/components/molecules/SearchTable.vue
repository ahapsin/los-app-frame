<template>
  <div class="flex flex-col gap-3">
    <!-- Search & Filter -->
    <div class="flex flex-col justify-end gap-2 md:flex-row">
      <n-input
        v-model:value="search"
        clearable
        :placeholder="placeholder"
        class="w-full sm:w-[300px]"
      >
        <template #prefix>
          <v-icon name="bi-search" />
        </template>
      </n-input>

      <!-- Filter tanggal -->
      <n-date-picker
        v-if="filteredDate"
        v-model:value="selectedDate"
        type="daterange"
        clearable
        format="yyyy-MM-dd"
        start-placeholder="Tanggal mulai"
        end-placeholder="Tanggal akhir"
      />

      <!-- Export Excel -->
      <n-button
        v-if="exportExcel"
        type="success"
        secondary
        @click="exportToExcel"
      >
        <template #icon>
          <v-icon name="bi-file-earmark-excel" />
        </template>
        Export
      </n-button>

      <slot name="action-btn" />
    </div>

    <!-- Table -->
    <n-data-table
      :data="filteredData"
      :columns="columns"
      :pagination="scroll ? false : pagination"
      :max-height="scroll ?? undefined"
      :row-props="rowProps"
      :row-key="rowKey"
      :checked-row-keys="checkedRowKeys"
      :single-line="false"
      striped
      size="small"
      @update:checked-row-keys="handleCheckedRowKeys"
    />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import * as XLSX from "xlsx";

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },

  columns: {
    type: Array,
    default: () => [],
  },

  placeholder: {
    type: String,
    default: "Cari data...",
  },

  pageSize: {
    type: Number,
    default: 10,
  },

  scroll: {
    type: Number,
    default: false,
  },

  filteredDate: {
    type: String,
    default: null,
  },

  rowKey: {
    type: Function,
    default: (row) => row.id,
  },

  rowProps: {
    type: Function,
    default: () => () => ({}),
  },

  checkedRowKeys: {
    type: Array,
    default: () => [],
  },

  // Export Excel
  exportExcel: {
    type: Boolean,
    default: false,
  },

  exportFullData: {
    type: Boolean,
    default: false,
  },

  // Nama file Excel
  exportFilename: {
    type: String,
    default: "data-export.xlsx",
  },
});

const emit = defineEmits(["row-click", "update:checked-row-keys"]);

const search = ref("");
const selectedDate = ref(null);

const flattenValues = (value) => {
  if (value === null || value === undefined) {
    return [];
  }

  if (typeof value === "object") {
    return Object.values(value).flatMap(flattenValues);
  }

  return [String(value)];
};

const getDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  if (isNaN(date.getTime())) {
    return null;
  }

  date.setHours(0, 0, 0, 0);

  return date.getTime();
};

const filteredData = computed(() => {
  const keyword = search.value.toLowerCase().trim();

  let startDate = null;
  let endDate = null;

  if (selectedDate.value) {
    startDate = selectedDate.value[0];
    endDate = selectedDate.value[1];

    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      startDate = start.getTime();
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      endDate = end.getTime();
    }
  }

  return props.data.filter((row) => {
    const matchSearch =
      !keyword ||
      flattenValues(row).some((value) => value.toLowerCase().includes(keyword));

    let matchDate = true;

    if (props.filteredDate && (startDate || endDate)) {
      const rowDate = getDate(row[props.filteredDate]);

      if (!rowDate) {
        matchDate = false;
      } else {
        if (startDate && rowDate < startDate) {
          matchDate = false;
        }

        if (endDate && rowDate > endDate) {
          matchDate = false;
        }
      }
    }

    return matchSearch && matchDate;
  });
});

const pagination = computed(() => ({
  pageSize: props.pageSize,
}));

const handleCheckedRowKeys = (keys) => {
  emit("update:checked-row-keys", keys);
};

const rowProps = (row) => {
  const parentRowProps = props.rowProps(row) || {};

  return {
    ...parentRowProps,

    onClick: (event) => {
      parentRowProps.onClick?.(event);
      emit("row-click", row);
    },
  };
};

/**
 * Export data hasil filter ke Excel
 */
const exportToExcel = () => {
  if (!filteredData.value.length) {
    return;
  }

  const data = filteredData.value.map((row) => {
    const result = {};

    props.columns.forEach((column) => {
      // Skip kolom selection / action
      if (!column.key || typeof column.key !== "string") {
        return;
      }

      // Skip kolom action
      if (column.key === "action" || column.key === "actions") {
        return;
      }

      const value = row[column.key];

      // Jangan export object langsung
      if (value !== null && typeof value === "object") {
        result[column.title] = JSON.stringify(value);
      } else {
        result[column.title] = value ?? "";
      }
    });

    return result;
  });

  const worksheet = XLSX.utils.json_to_sheet(
    props.exportFullData ? props.data : data,
  );

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

  XLSX.writeFile(workbook, `${props.exportFilename}`);
};
</script>
