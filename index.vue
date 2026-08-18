<template>
  <div>
    <!-- <el-button @click="button" /> -->
    <VxeGrid
      ref="grid"
      v-loading="loading"
      :api="api"
      :items="items"
      :buttons="buttons"
      :columns="columns"
      load-org-data
      search-show-btn
      :page-sizes="[8,2,3,4]"
      :export-file-name="'114514'"
      :params="{
        daterange: [
          toDateString(new Date(), 'yyyy-MM-dd 00:00:00'),
          toDateString(new Date(), 'yyyy-MM-dd 23:59:59'),
        ],
        datetimerange: [
          toDateString(new Date(), 'yyyy-MM-dd 10:00:00'),
          toDateString(new Date(), 'yyyy-MM-dd 23:59:59'),
        ],
        month:toDateString(new Date(), 'yyyy-MM'),
        date:toDateString(new Date(), 'yyyy-MM-dd')
      }"
      @click="click"
    />
  </div>
</template>

<script>
// import db from '@/utils/localstorage'
import { toDateString } from 'xe-utils'
import VxeGrid from './components/vxeGrid.vue'
import mixins from './mixins'
import api from './api'
export default {
  name: 'Test',
  components: { VxeGrid },
  mixins: [mixins],
  data() {
    return {
      loading: false,
      api: { get: api.get, export: api.export },
      items: [],
      buttons: [],
      columns: [],
    }
  },
  created() {
    // const path = require('path')
    // const result = path.join('src','views','test.vue')
    // api.TEST()
    // console.log(__dirname)
    this.initTabelConfig()
  },
  methods: {
    async click(item) {
      if (item === 'print') {
        // const res = await api.print({ ids: ['2074310565634768896'] })
        // db.save('check_print_ids', ['2074310565634768896','2074067300390010880'])
        localStorage.setItem(process.env.VUE_APP_PROJECT_NAME + '_' + 'check_print_ids', JSON.stringify(['2074310565634768896', '2074067300390010880']))
        let { href } = this.$router.resolve({
          path: '/print-test',
          // query: {
          //   type: 'zscp',
          // },
        })
        window.open(href, '_blank')
        // console.log(res)
      } else if (item === 'downloadTemplate') {
        this.loading = true
        try {
          const blob = (await api.downloadTemplate()).data
          this.DownloadExcel(blob, '产能导入模板')
        } finally {
          this.loading = false
        }
      }
    },
    initTabelConfig() {
      this.items = [
        { field: 'workshopCode', title: '车间', type: 'select', options: [], multiple: true, collapseTags: true },
        { field: 'state', title: this.$t('schedule.state'), dictCode: 'FORM_STATE' },
        {
          field: 'creat',
          title: '创建人',
          type: 'remote',
          url: '/aimes/aimesEmployee/page',
          searchField: 'employeeCodeName',
          options: [],
          optionProps: {
            label: ['employeeName', 'employeeNo'],
            value: 'employeeNo',
          },
        },
        { field: 'productCode', title: '产品编码' },
        { field: 'productName', title: '产品名称' },
        {
          field: 'daterange',
          title: '创建时间',
          type: 'daterange',
          rangeFields: ['daterangeForm', 'daterangeTo'],
        },
        {
          field: 'date',
          title: '单天',
          type: 'date',
          rangeFields: ['dateForm', 'dateTo'],
        },
        {
          field: 'month',
          title: '月份',
          type: 'month',
        },
        {
          field: 'datetimerange',
          title: '精确时间',
          type: 'datetimerange',
          rangeFields: ['datetimerangeForm', 'datetimerangeTo'],
        },
      ]
      this.buttons = [
        { field: 'add', title: '新增', type: 'primary', auth: 'aimes:aimesStock:save' },
        { field: 'export', title: '导出', type: 'primary', auth: 'aimes:aimesStock:save' },
        { field: 'downloadTemplate', title: '下载产能导入模板', type: 'primary', auth: 'aimes:aimesStock:save' },
        { field: 'print', title: '打印注塑入库单', type: 'primary', auth: 'aimes:aimesStock:save' },
        {
          field: 'more',
          title: '更多',
          type: 'dropdown',
          status: 'primary',
          menus: [
            { field: 'exportData', title: '导出2', auth: 'aimes:aimesStock:save' },
            { field: 'submitEBS', title: '汇入EBS', auth: 'aimes:aimesStock:save' },
          ],
        },
      ]
      this.columns = [
        { type: 'checkbox', width: 50, fixed: 'left' },
        { type: 'seq', title: '序号', width: 50 },
        { field: 'status', title: '状态', minWidth: 80, formatter: ['formatDict', 'STOCK_STATUS'] },
        { field: 'productCode', title: '产品编码', minWidth: 80 },
        { field: 'productName', title: '产品名称', minWidth: 80 },
        { field: 'productModel', title: '产品模具', minWidth: 80 },
        { field: 'createTime', title: '创建时间', minWidth: 80 },
        {
          field: 'operation',
          title: '操作',
          width: 100,
          fixed: 'right',
          slots: {
            default: ({ row }) => [
              <vxe-button
                icon="vxe-icon-edit"
                title="编辑"
                status="primary"
                mode="text"
                onClick={() => this.edit(row)}
              />,
              <vxe-button
                icon="vxe-icon-delete"
                title="删除"
                status="danger"
                mode="text"
                onClick={() => this.del(row)}
              />,
            ],
          },
        },
      ]
    },
    edit() {
      console.log('edit')
    },
    del() {
      console.log('del')
    },
    toDateString,
  },
}
</script>

<style scoped lang=scss>
.el-button {
  display: block;
  height: 600px;
}
</style>