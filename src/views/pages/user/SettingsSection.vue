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
            <n-button secondary @click="handlePassword"
              >Ganti Password</n-button
            >
          </template>
        </ListItem>
      </n-list-item>
      <n-list-item>
        <ListItem>
          <template #icon>
            <MenuIcon />
          </template>
          <template #title>Setting Menu</template>
          <template #description> Ijinkan manage menu mandiri </template>
          <template #action>
            <n-switch size="large" />
          </template>
        </ListItem>
      </n-list-item>
    </n-list>
  </n-card>
</template>
<script setup>
import { Lock as LockIcon, LayoutGrid as MenuIcon } from "@vicons/tabler";
import { useRouter } from "vue-router";
import ListItem from "../../../components/atoms/ListItem.vue";

const router = useRouter();
const handlePassword = () => {
  router.push({ path: "changepassword" });
};
</script>
