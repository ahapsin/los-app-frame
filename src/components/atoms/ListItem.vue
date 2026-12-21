<template>
  <div class="w-full flex items-center gap-2">
    <div
      class="w-10 h-10 shrink-0 bg-gray-100 rounded-full p-2 flex items-center justify-center"
    >
      <slot name="icon" />
    </div>

    <div class="flex w-full justify-between items-center gap-3">
      <div class="flex flex-col">
        <n-text class="font-semibold">
          <slot name="title" />
        </n-text>

        <n-text depth="3">
          <slot name="description" />
        </n-text>
      </div>

      <div>
        <slot name="action" />
      </div>
    </div>
  </div>
</template>
