import { ORDER_STATUS_LABELS } from './orderHelpers'

const REVENUE_STATUSES = new Set(['paid', 'processing', 'shipped', 'delivered'])

export const buildAdminDashboardStats = (orders = []) => {
  const statusCounts = {}
  for (const status of Object.keys(ORDER_STATUS_LABELS)) {
    statusCounts[status] = 0
  }

  let totalRevenue = 0
  let paidOrderCount = 0
  const productSales = new Map()
  const dailySales = new Map()

  for (const order of orders) {
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1

    if (REVENUE_STATUSES.has(order.status)) {
      totalRevenue += order.total || 0
      paidOrderCount += 1

      const saleDate = order.paidAt || order.createdAt
      if (saleDate) {
        const dayKey = new Date(saleDate).toISOString().slice(0, 10)
        const existing = dailySales.get(dayKey) || { revenue: 0, orders: 0 }
        dailySales.set(dayKey, {
          revenue: existing.revenue + (order.total || 0),
          orders: existing.orders + 1,
        })
      }

      for (const item of order.items || []) {
        const key = item.name || item.sku || 'Unknown'
        const existing = productSales.get(key) || { name: key, units: 0, revenue: 0 }
        productSales.set(key, {
          name: key,
          units: existing.units + (item.quantity || 0),
          revenue: existing.revenue + (item.lineTotal || item.unitPrice * item.quantity || 0),
        })
      }
    }
  }

  const last7Days = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    const key = date.toISOString().slice(0, 10)
    const entry = dailySales.get(key) || { revenue: 0, orders: 0 }
    last7Days.push({
      key,
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      revenue: Math.round(entry.revenue * 100) / 100,
      orders: entry.orders,
    })
  }

  const maxDailyRevenue = Math.max(...last7Days.map((d) => d.revenue), 1)

  const topProducts = [...productSales.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  const maxProductRevenue = Math.max(...topProducts.map((p) => p.revenue), 1)

  const statusBreakdown = Object.entries(ORDER_STATUS_LABELS).map(([id, label]) => ({
    id,
    label,
    count: statusCounts[id] || 0,
  }))

  const maxStatusCount = Math.max(...statusBreakdown.map((s) => s.count), 1)

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  const needsAttention = (statusCounts.pending || 0) + (statusCounts.paid || 0)

  return {
    totalOrders: orders.length,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    paidOrderCount,
    pendingCount: statusCounts.pending || 0,
    needsAttention,
    statusBreakdown,
    maxStatusCount,
    last7Days,
    maxDailyRevenue,
    topProducts,
    maxProductRevenue,
    recentOrders,
  }
}
