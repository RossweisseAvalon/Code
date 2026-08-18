import httpServer from '@/api/AxiosApis'
import { toDateString } from 'xe-utils'
export default {
  methods: {
    // 获取当前账号基地分厂等查询数据
    async UserSearchPermission(data = {}) {
      return (await httpServer({
        method: 'POST',
        url: '/aimes/aimesOrganizationBase/fetchCX',
        data: {
          employeeNo: this.$store.getters.user.account,
          orgId: this.$store.getters.sessionOrgId,
          roleType: data.roleType || 'CX',
          wireNature: data.wireNature || 'JD',
          code: data.code || ''
        }
      })).data.data
    },
    // 下载文件
    DownloadExcel(blob, fileName) {
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${fileName || '导出数据'}_${toDateString(new Date(), 'yyyyMMddHHmmss')}`
      link.click()
    }
  }
}
