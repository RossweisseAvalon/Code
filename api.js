import httpServer from '@/api/AxiosApis'
export default {
  get: (data, custom = {}) => httpServer({ method: 'POST', url: '/aimes/aimesFormSplit/page', data, custom }),
  export: (data, custom = {}) => httpServer({ method: 'POST', url: '/aimes/aimesFormSplit/data-export', data, custom, responseType: 'blob' }),
  downloadTemplate: (data, custom = {}) => httpServer({ method: 'POST', url: '/aimes/aimesProduct/download-pmm-import-template', data, custom, responseType: 'blob' }),
  print: (data, custom = {}) => httpServer({ method: 'POST', url: '/aimes/aimesCheckedPacking/warehousingOrder', data, custom }),
  // edit: (data, custom = {}) => httpServer({ method: 'PUT', url: '/aimes/aimesEquipment', data, custom }),
  // del: (data, custom = {}) => httpServer({ method: 'DELETE', url: '/aimes/aimesEquipment', data, custom }),
  // async: (data, custom = {}) => httpServer({ method: 'POST', url: '/aimes/aimesEquipment/sync', data, custom })
}
