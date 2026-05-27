const { ORDER_STATUS } = require('../../constants/order')

const ORDER_FIXTURES = [
  {
    id: 'ORD-1001',
    customerName: '星河贸易',
    status: ORDER_STATUS.PENDING_PAYMENT,
    amount: '1280.00',
    createdAt: '2026-05-11 10:12',
    remark: '优先发货',
    attachments: []
  },
  {
    id: 'ORD-1002',
    customerName: '南岭科技',
    status: ORDER_STATUS.COMPLETED,
    amount: '5600.00',
    createdAt: '2026-05-11 11:35',
    remark: '老客户复购',
    attachments: []
  },
  {
    id: 'ORD-1003',
    customerName: '白昼设计',
    status: ORDER_STATUS.PENDING_SHIPMENT,
    amount: '890.00',
    createdAt: '2026-05-11 13:20',
    remark: '下午送达',
    attachments: []
  }
]

module.exports = {
  ORDER_FIXTURES
}
