<template>
  <div class="index-wrapper">
    <van-row
      v-for="(item, index) in projectLists"
      :key="index"
      class="project-item"
      justify="space-between"
      align="center"
      @click="toApp(item)"
    >
      <van-tag type="primary">{{ item }}</van-tag>
      <van-button>查看详情</van-button>
    </van-row>
  </div>
</template>

<script setup lang="ts">
const baseUrl = import.meta.env.VITE_APP_BASE;
import projectsJson from "@/generated/projects-list.json";
interface ProjectsJson {
  projects: string[];
}
const projectLists: any = computed<string[]>(
  () => (projectsJson as ProjectsJson).projects
);
const toApp: any = (name: string): void => {
  location.href = `${baseUrl}${name}`;
};
</script>

<style lang="scss" scoped>
.index-wrapper {
  width: 60vw;
  margin: 0 auto;

  .project-item {
    width: 100%;
    height: 50px;
  }
}
</style>
