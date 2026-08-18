<template>
  <vxe-grid
    ref="grid"
    v-bind="gridOptions"
    style="background-color:#fff;padding:6px;"
  >
    <template #top>
      <template v-if="items.length||buttons.length">
        <el-form :inline="true">
          <el-form-item
            v-for="i in items"
            v-show="showSearchItems"
            :key="i.field"
            style="margin-bottom:10px;width:190px;"
          >
            <el-select
              v-if="i.type==='select'"
              v-model="listQuery[i.field]"
              :placeholder="i.title"
              clearable
              filterable
              :multiple="i.multiple"
              :collapse-tags="i.collapseTags"
              @change="change({i,value:listQuery[i.field]})"
            >
              <el-option
                v-for="opt in i.options"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
            <el-select
              v-else-if="i.type==='remote'"
              v-model="listQuery[i.field]"
              :placeholder="i.title"
              clearable
              filterable
              remote
              :remote-method="(query)=>remoteMethod(query,i)"
              :loading="i.loading"
              :multiple="i.multiple"
              :collapse-tags="i.collapseTags"
            >
              <el-option
                v-for="opt in i.options"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
            <el-select
              v-else-if="i.dictCode"
              v-model="listQuery[i.field]"
              :placeholder="i.title"
              clearable
              filterable
              :multiple="i.multiple"
              :collapse-tags="i.collapseTags"
            >
              <el-option
                v-for="opt in getDictCode(i.dictCode)"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
            <el-date-picker
              v-else-if="['daterange','date','month','datetimerange'].includes(i.type)"
              v-model="listQuery[i.field]"
              :type="i.type"
              :placeholder="i.title"
              range-separator="至"
              :start-placeholder="i.title + '从'"
              :end-placeholder="i.title + '止'"
              :default-time="['daterange','datetimerange'].includes(i.type)?['00:00:00','23:59:59']:undefined"
              :value-format="
                i.valueFormat ? i.valueFormat
                : i.type === 'date'
                  ? 'yyyy-MM-dd'
                  : i.type === 'month'
                    ? 'yyyy-MM'
                    : 'yyyy-MM-dd HH:mm:ss'"
              :clearable="i.clearable!==false"
              style="width:190px"
            />
            <el-input
              v-else
              v-model.trim="listQuery[i.field]"
              :placeholder="i.title"
              clearable
              @keyup.native.enter="search"
              @input="input({i,value:listQuery[i.field]})"
            />
          </el-form-item>
          <el-form-item>
            <template v-if="items.length">
              <el-button
                type="primary"
                plain
                @click="search"
              >
                搜索
              </el-button>
              <el-button
                type="warning"
                plain
                @click="reset"
              >
                重置
              </el-button>
            </template>
            <template v-for="btn in buttons">
              <el-dropdown
                v-if="btn.type==='dropdown'"
                :key="btn.field"
                trigger="click"
                @command="click"
              >
                <el-button
                  :type="btn.status"
                  plain
                >
                  {{ btn.title }}
                  <i class="el-icon-arrow-down el-icon--right" />
                </el-button>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="sub in btn.menus"
                    :key="sub.field"
                    v-hasPermission="sub.auth"
                    :command="sub.field"
                  >
                    {{ sub.title }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
              <el-button
                v-else
                :key="btn.field"
                v-hasPermission="btn.auth"
                :type="btn.type"
                plain
                @click="click(btn.field)"
              >
                {{ btn.title }}
              </el-button>
            </template>
            <el-button
              v-if="searchShowBtn"
              :icon="showSearchItems?'el-icon-d-arrow-left':'el-icon-d-arrow-right'"
              @click="toggleSearch"
            >
              {{ showSearchItems?'收起':'展开' }}
            </el-button>
          </el-form-item>
        </el-form>
      </template>
    </template>
  </vxe-grid>
</template>

<script>
import mixins from '../mixins'
import httpServer from '@/api/AxiosApis'
export default {
  mixins: [mixins],
  props: {
    api: { type: Object, default: () => {} },
    params: { type: Object, default: () => {} },
    columns: { type: Array, default: () => [] },
    items: { type: Array, default: () => [] },
    buttons: { type: Array, default: () => [] },
    pageSizes: { type: Array, default: () => [5, 10, 20, 30] },
    loadOrgData: { type: Boolean, default: false },
    exportFileName: { type: String, default: '' },
    searchShowBtn: { type: Boolean, default: false },
  },
  data() {
    return {
      showSearchItems: true,
      listQuery: { ...this.params },
      gridOptions: {
        align: 'center',
        border: true,
        stripe: true,
        height: '',
        resizable: true,
        showOverflow: true,
        showHeaderOverflow: true,
        loading: false,
        proxyConfig: {
          autoLoad: false,
          response: {
            result: 'data.data.records',
            total: 'data.data.total',
          },
          ajax: {
            query: ({ page }) => {
              const params = {
                current: page.currentPage,
                size: page.pageSize,
                model: {
                  isDelete: true,
                  orgId: this.$store.getters.sessionOrgId,
                  ...this.formatListQuery(),
                },
              }
              return this.api.get(params)
            },
          },
        },
        columns: this.columns,
        items: this.items,
        pagerConfig: {
          pageSizes: this.pageSizes,
          currentPage: 1,
          pageSize: this.pageSizes[0],
          total: 0,
          align: 'left',
        },
      },
    }
  },
  async created() {
    if (this.loadOrgData) {
      const orgItems = [
        { field: 'workshopCode', title: '车间', type: 'select', options: [] },
        { field: 'factoryCode', title: '分厂', type: 'select', options: [] },
        { field: 'baseCode', title: '基地', type: 'select', options: [] },
      ]
      orgItems.forEach(item => {
        if (!this.items.some(i => i.field === item.field)) this.items.unshift(item)
      })
      this.gridOptions.loading = true
      try {
        const baseRes = await this.UserSearchPermission()
        this.items.find(f => f.field === 'baseCode').options = baseRes.map(m => ({ value: m.baseCode, label: m.baseName }))
        this.$set(this.params, 'baseCode', baseRes[0].baseCode)
        const factoryRes = await this.UserSearchPermission({ code: this.params.baseCode, wireNature: 'FC' })
        this.items.find(f => f.field === 'factoryCode').options = factoryRes.map(m => ({ value: m.factoryCode, label: m.factoryName }))
        this.reset()
      } finally {
        this.gridOptions.loading = false
      }
    }
  },
  mounted() {
    this.setHeight()
    window.addEventListener('resize', this.setHeight)
    if (!this.loadOrgData) {
      this.search()
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.setHeight)
  },
  methods: {
    // 远程搜索
    async remoteMethod(query, item) {
      this.$set(item, 'loading', true)
      try {
        const res = await httpServer({
          method: 'POST',
          url: item.url,
          data: {
            current: 1,
            size: 20,
            model: {
              [item.searchField || item.field]: query,
              isDelete: true,
              orgId: this.$store.getters.sessionOrgId,
            },
          },
        })
        item.options = res.data.data.records.map(m => ({
          label: Array.isArray(item.optionProps.label) ? item.optionProps.label.map(key => m[key]).join(' / ') : m[item.optionProps.label],
          value: m[item.optionProps.value],
        }))
      } finally {
        this.$set(item, 'loading', false)
      }
    },
    toggleSearch() {
      this.showSearchItems = !this.showSearchItems
      this.$nextTick(() => {
        window.dispatchEvent(new Event('resize'))
      })
    },
    formatListQuery() {
      const newListQuery = { ...this.listQuery }
      // 处理时间选择
      this.items.forEach(i => {
        if (['daterange', 'datetimerange'].includes(i.type)) {
          const dateArr = newListQuery[i.field]
          if (dateArr) {
            newListQuery[i.rangeFields[0]] = dateArr[0]
            newListQuery[i.rangeFields[1]] = dateArr[1]
          }
          delete newListQuery[i.field]
        } else if (i.type === 'date' && i.rangeFields) {
          const date = newListQuery[i.field]
          if (date) {
            newListQuery[i.rangeFields[0]] = `${date} 00:00:00`
            newListQuery[i.rangeFields[1]] = `${date} 23:59:59`
          }
          delete newListQuery[i.field]
        }
      })
      // 处理车间多选
      if (newListQuery.workshopCode && Array.isArray(newListQuery.workshopCode)) {
        newListQuery.workshopCode = newListQuery.workshopCode.join(',')
      }
      return newListQuery
    },
    async click(item) {
      this.$emit('click', item)
      if (item === 'export') {
        const params = {
          current: 1,
          size: 999999,
          model: {
            isDelete: true,
            orgId: this.$store.getters.sessionOrgId,
            ...this.formatListQuery(),
          },
        }
        this.gridOptions.loading = true
        try {
          const blob = (await this.api.export(params)).data
          this.DownloadExcel(blob, this.exportFileName)
        } finally {
          this.gridOptions.loading = false
        }
      }
    },
    input(item) {
      this.$emit('input', item)
    },
    async change(item) {
      this.$emit('change', item)
      if (!item.value) return
      if (item.i.field === 'baseCode') {
        const factoryRes = await this.UserSearchPermission({ code: item.value, wireNature: 'FC' })
        this.items.find(f => f.field === 'factoryCode').options = factoryRes.map(m => ({ value: m.factoryCode, label: m.factoryName }))
      } else if (item.i.field === 'factoryCode') {
        const workshopRes = await this.UserSearchPermission({ code: item.value, wireNature: 'CJ' })
        this.items.find(f => f.field === 'workshopCode').options = workshopRes.map(m => ({ value: m.workshopCode, label: m.workshopName }))
      }
    },
    getDictCode(dictCode) {
      const dicts = this.$store.getters.dicts.find(f => f.dictCode === dictCode).aimesDictLineList
      return dicts.map(m => ({ value: m.value, label: m.name }))
    },
    reset() {
      this.listQuery = { ...this.params }
      this.search()
    },
    search() {
      console.log('this.listQuery', this.listQuery)
      this.getInstance().commitProxy('reload')
    },
    getCheckboxRecords() {
      return this.getInstance().getCheckboxRecords()
    },
    clearCheckboxRow() {
      this.getInstance().clearCheckboxRow()
    },
    setHeight() {
      this.$nextTick(() => {
        const grid = this.getInstance()
        if (!grid || !grid.$el) return
        this.gridOptions.height = Math.max(window.innerHeight - grid.$el.getBoundingClientRect().top - 20, 500)
      })
    },
    getInstance() {
      return this.$refs.grid
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-range-separator {
  width: 18px;
}
::v-deep .el-range-input {
  width: 65px;
}
</style>