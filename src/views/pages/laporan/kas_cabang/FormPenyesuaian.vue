<template>
  <n-form ref="formRef" :model="form" :rules="rules" label-placement="top">
    <n-form-item label="Nominal Penyesuaian" path="value">
      <n-input-group>
        <n-select v-model:value="form.type" :options="type" class="w-fit" />
        <n-input-number
          v-model:value="form.value"
          class="w-full"
          placeholder="Masukkan nominal"
          :min="1"
          :show-button="false"
          :parse
          :format
        >
          <template #prefix> Rp </template>
        </n-input-number>
      </n-input-group>
    </n-form-item>

    <n-form-item label="Keterangan" path="descr">
      <n-input
        v-model:value="form.descr"
        type="textarea"
        placeholder="Masukkan keterangan pengeluaran"
        :rows="3"
        maxlength="255"
        show-count
      />
    </n-form-item>

    <div class="flex justify-end gap-2">
      <n-button @click="handleCancel"> Batal </n-button>
      <n-button type="error" :loading="loading" @click="handleSubmit">
        <template #icon>
          <v-icon name="bi-save" />
        </template>
        Simpan Penyesuaian
      </n-button>
    </div>
  </n-form>
</template>

<script setup>
import { reactive, ref } from "vue";

const emit = defineEmits(["submit", "cancel"]);

const formRef = ref(null);
const loading = ref(false);

const type = [
  {
    label: "Kurang",
    value: "IN",
  },
  {
    label: "Lebih",
    value: "OUT",
  },
];

const form = reactive({
  type: "IN",
  value: null,
  descr: "",
});

const parse = (input) => {
  const nums = input.replace(/,/g, "").trim();
  if (/^\d+(\.(\d+)?)?$/.test(nums)) return Number(nums);
  return nums === "" ? null : Number.NaN;
};
const format = (value) => {
  if (value === null) return "";
  return value.toLocaleString("US");
};

const rules = {
  descr: {
    required: true,
    message: "Keterangan harus diisi",
    trigger: "blur",
  },
};

const handleSubmit = () => {
  formRef.value?.validate((errors) => {
    if (!errors) {
      emit("submit", {
        time: new Date().toISOString(),
        Descr: `(PENYESUAIAN) ${form.descr}`,
        person: "",
        Type: form.type,
        Value: form.value,
      });
    }
  });
};

const handleCancel = () => {
  emit("cancel");
};
</script>
