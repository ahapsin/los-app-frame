<template>
  <n-card title="Pengaturan">
    <n-list bordered>
      <n-list-item>
        <ListItem>
          <template #icon>
            <LockIcon />
          </template>
          <template #title>Ubah Password</template>

          <template #description> Ubah kata sandi akses </template>
          <template #action>
            <n-button secondary type="error" @click="handlePassword"
              >Ganti Password</n-button
            >
          </template>
        </ListItem>
      </n-list-item>
      <n-list-item v-if="meData.username === 'edrick'">
        <ListItem>
          <template #icon>
            <MenuIcon />
          </template>
          <template #title>Setting Menu</template>
          <template #description> Ijinkan manage menu mandiri </template>
          <template #action>
            <n-switch
              size="large"
              @update:value="handleChangeManageMenu"
              v-model:value="manageMenu"
            />
          </template>
        </ListItem>
      </n-list-item>
    </n-list>
  </n-card>
</template>
<script setup>
import { Lock as LockIcon, LayoutGrid as MenuIcon } from "@vicons/tabler";
import { useMessage } from "naive-ui";
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import ListItem from "../../../components/atoms/ListItem.vue";
import { useMeStore } from "../../../stores/me.js";
import { useSettingStore } from "../../../stores/SettingStore.js";

const me = useMeStore();

const storeSetting = useSettingStore();
const manageMenu = ref(false);
const message = useMessage();

const handleChangeManageMenu = async (value) => {
  const data = {
    MenudId: "e8fdbcb2-b3e3-4d9e-8c24-758736741274",
    Status: value ? "active" : "inactive",
  };
  await storeSetting.update(data);
  message.info(`Update berhasil`);
};

const meData = computed(() => {
  return me.me;
});
const router = useRouter();
const handlePassword = () => {
  router.push({ path: "changepassword" });
};

onMounted(async () => {
  await storeSetting.getMenuStatus("e8fdbcb2-b3e3-4d9e-8c24-758736741274");
  if (storeSetting.menuStatus?.status === "active") {
    manageMenu.value = true;
  }
});
</script>
