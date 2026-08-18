<template>
  <div>打印测试</div>
</template>

<script>
export default {
  name: 'PrintTest',
  created() {
    const ids = localStorage.getItem(process.env.VUE_APP_PROJECT_NAME + '_' + 'check_print_ids')
    console.log(ids, JSON.parse(ids))
    // JSON.parse(localStorage.getItem(projectName + "_" + key)) || defaultValue
  },
}
</script>

<style>
</style>