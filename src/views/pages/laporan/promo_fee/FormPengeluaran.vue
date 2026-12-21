<template>
  <n-form ref="formRef" :model="form" :rules="rules" label-placement="top">
    <n-form-item label="Nominal Pengeluaran" path="value">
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
        Simpan Pengeluaran
      </n-button>
    </div>
  </n-form>
</template>

<script setup>
import { reactive, ref } from "vue";

const emit = defineEmits(["submit", "cancel"]);

const formRef = ref(null);
const loading = ref(false);

const form = reactive({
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
  value: {
    required: true,
    type: "number",
    min: 1,
    message: "Nominal harus diisi",
    trigger: ["blur", "change"],
  },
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
        Descr: form.descr,
        person: "",
        Type: "out",
        Value: form.value,
      });
    }
  });
};

const handleCancel = () => {
  emit("cancel");
};
</script>
