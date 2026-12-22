<script setup>
import {
  NButton,
  NForm,
  NFormItem,
  NInputNumber,
  NSelect,
  NSlider,
  useMessage,
} from "naive-ui";
import { computed, reactive, ref, watch } from "vue";
import { useApi } from "../../../../helpers/axios";

const emit = defineEmits(["submit"]);

const props = defineProps({
  data: {
    type: Object,
    default: null,
  },
});

const message = useMessage();
const formRef = ref(null);

const MAX_NOMINAL = 100000000;
const STEP_NOMINAL = 100000;

const form = reactive({
  Kategori: null,
  MinNominal: 0,
  MaxNominal: 0,
  Tenor: 0,
  Periode: 0,
  FlatRate: 0,
  Parameter: [],
});

const range = ref([0, 0]);

const param = reactive({
  key: null,
  value: 0,
});

const isEdit = computed(() => !!props.data?.Id);

const optionsKategori = [
  { label: "Bulanan", value: "BULANAN" },
  { label: "Musiman", value: "MUSIMAN" },
  { label: "Bunga Menurun", value: "BUNGA_MENURUN" },
];

const optionFee = [
  { label: "Admin Murni", value: "ADMIN_MURNI" },
  { label: "Cadangan Resiko", value: "CADANGAN_RESIKO" },
  { label: "Promo Fee", value: "PROMO_FEE" },
  { label: "Dana Program", value: "DANA_PROGRAM" },
  { label: "Support Divisi", value: "SUPPORT_DIVISI" },
  { label: "MS 01", value: "MS_01" },
  { label: "MS 02", value: "MS_02" },
  { label: "MS 03", value: "MS_03" },
  { label: "Admin Proses", value: "ADMIN_PROSES" },
  { label: "Input Admin System", value: "INPUT_ADMIN_SYSTEM" },
];

const formatNumber = (value) =>
  value == null ? "" : value.toLocaleString("id-ID");

const parseNumber = (value) => Number(value?.replace(/\./g, "") || 0);

const rules = {
  Kategori: {
    required: true,
    message: "Kategori wajib dipilih",
    trigger: ["change"],
  },

  Tenor: {
    required: true,
    type: "number",
    message: "Tenor wajib diisi",
    trigger: ["blur", "change"],
  },

  FlatRate: {
    required: true,
    type: "number",
    message: "Flat Rate wajib diisi",
    trigger: ["blur", "change"],
  },

  MinNominal: [
    {
      required: true,
      type: "number",
      message: "Minimal wajib diisi",
      trigger: ["blur", "change"],
    },
    {
      validator: (_, value) => value >= 0 && value % STEP_NOMINAL === 0,
      message: "Minimal harus kelipatan Rp100.000",
      trigger: ["blur", "change"],
    },
  ],

  MaxNominal: [
    {
      required: true,
      type: "number",
      message: "Maksimal wajib diisi",
      trigger: ["blur", "change"],
    },
    {
      validator: (_, value) => value >= 0 && value % STEP_NOMINAL === 0,
      message: "Maksimal harus kelipatan Rp100.000",
      trigger: ["blur", "change"],
    },
    {
      validator: () => form.MaxNominal >= form.MinNominal,
      message: "Maksimal harus lebih besar atau sama dengan minimal",
      trigger: ["blur", "change"],
    },
  ],
};

// Sinkronisasi range dan nominal
watch(
  range,
  ([min, max]) => {
    form.MinNominal = min;
    form.MaxNominal = max;
  },
  { deep: true },
);

// Mengisi data ketika tambah/edit
watch(
  () => props.data,
  (data) => {
    Object.assign(form, {
      Kategori: data?.Kategori ?? null,
      MinNominal: data?.MinNominal ?? 0,
      MaxNominal: data?.MaxNominal ?? 0,
      Tenor: data?.Tenor ?? 0,
      Periode: data?.Periode ?? 0,
      FlatRate: data?.FlatRate ?? 0,
      Parameter: data?.Parameter
        ? data.Parameter.map((item) => ({ ...item }))
        : [],
    });

    range.value = [form.MinNominal, form.MaxNominal];
  },
  { immediate: true },
);

// Parameter
const addParameter = () => {
  form.Parameter.push({
    key: null,
    value: 0,
  });
};

const removeParameter = (index) => {
  form.Parameter.splice(index, 1);
};

// API
const saveData = async () => {
  const token = localStorage.getItem("token");

  const response = await useApi({
    method: isEdit.value ? "PUT" : "POST",
    api: isEdit.value ? `ms_product/${props.data.Id}` : "ms_product",
    token,
    data: { ...form },
  });

  if (!response.ok) {
    message.error("Gagal menyimpan data");
    return;
  }

  message.success("Data berhasil disimpan");
  emit("submit");
};

// Submit
const handleSubmit = async () => {
  try {
    await formRef.value?.validate();

    if (form.MaxNominal < form.MinNominal) {
      message.error("Maksimal harus lebih besar atau sama dengan minimal");
      return;
    }

    await saveData();
  } catch (error) {
    message.error("Periksa kembali input form");
  }
};
</script>

<template>
  <n-form ref="formRef" :model="form" :rules="rules" label-placement="top">
    <div class="grid grid-cols-1 gap-2">
      <!-- Kategori -->
      <n-form-item label="Kategori" path="Kategori">
        <n-select
          v-model:value="form.Kategori"
          :options="optionsKategori"
          placeholder="Pilih kategori"
          clearable
        />
      </n-form-item>

      <!-- Tenor dan Periode -->
      <div class="grid grid-cols-2 gap-3">
        <n-form-item label="Tenor" path="Tenor">
          <n-input-number
            v-model:value="form.Tenor"
            class="w-full"
            :min="0"
            :show-button="false"
            placeholder="Masukkan tenor"
            :format="formatNumber"
            :parse="parseNumber"
          />
        </n-form-item>

        <n-form-item
          v-if="form.Kategori === 'MUSIMAN'"
          label="Periode"
          path="Periode"
        >
          <n-input-number
            v-model:value="form.Periode"
            class="w-full"
            :min="0"
            :show-button="false"
            placeholder="Masukkan periode"
            :format="formatNumber"
            :parse="parseNumber"
          />
          <template #feedback>
            <n-text class="text-orange-500">
              Label Angsuran
              <strong>
                {{ form.Tenor / form.Periode }} X {{ form.Periode }} Bulan
              </strong>
            </n-text>
          </template>
        </n-form-item>
      </div>

      <!-- Range Nominal -->
      <n-form-item label="Range Nominal">
        <div class="w-full px-2">
          <n-slider
            v-model:value="range"
            range
            :step="STEP_NOMINAL"
            :min="0"
            :max="MAX_NOMINAL"
          />
        </div>
      </n-form-item>

      <div class="grid grid-cols-2 gap-3">
        <n-form-item label="Minimal" path="MinNominal">
          <n-input-number
            v-model:value="range[0]"
            class="w-full"
            :min="0"
            :max="range[1]"
            :step="STEP_NOMINAL"
            :precision="0"
            :show-button="false"
            placeholder="Minimal"
            :format="formatNumber"
            :parse="parseNumber"
          />
        </n-form-item>

        <n-form-item label="Maksimal" path="MaxNominal">
          <n-input-number
            v-model:value="range[1]"
            class="w-full"
            :min="range[0]"
            :max="MAX_NOMINAL"
            :step="STEP_NOMINAL"
            :precision="0"
            :show-button="false"
            placeholder="Maksimal"
            :format="formatNumber"
            :parse="parseNumber"
          />
        </n-form-item>
      </div>

      <!-- Flat Rate -->
      <n-form-item label="Flat Rate" path="FlatRate">
        <n-input-number
          v-model:value="form.FlatRate"
          class="w-full"
          :min="0"
          :max="100"
          :step="0.1"
          :precision="2"
          :show-button="false"
          placeholder="Masukkan flat rate"
        >
          <template #suffix>%</template>
        </n-input-number>
      </n-form-item>
    </div>

    <!-- Parameter -->
    <div class="space-y-3 rounded-xl border p-4">
      <div class="flex items-center justify-between">
        <span class="font-semibold text-sm">Parameter Biaya</span>
        <span class="text-xs text-gray-500">
          {{ form.Parameter.length }} Parameter
        </span>
      </div>

      <div
        v-for="(item, index) in form.Parameter"
        :key="index"
        class="flex items-center gap-2"
      >
        <n-select
          v-model:value="item.key"
          :options="optionFee"
          placeholder="Pilih parameter"
          class="flex-1"
        />

        <n-input-number
          v-model:value="item.value"
          placeholder="Value"
          class="flex-1"
          :show-button="false"
          :format="formatNumber"
          :parse="parseNumber"
        />

        <n-button type="error" secondary @click="removeParameter(index)">
          Hapus
        </n-button>
      </div>

      <n-button type="primary" dashed block @click="addParameter">
        + Tambah Parameter
      </n-button>
    </div>

    <!-- Actions -->
    <div class="mt-4 flex justify-end gap-2">
      <n-button type="primary" @click="handleSubmit">
        {{ isEdit ? "Update" : "Simpan" }}
      </n-button>
    </div>
  </n-form>
</template>
