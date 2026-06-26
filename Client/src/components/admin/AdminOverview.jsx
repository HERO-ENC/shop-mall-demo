import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCT_CATEGORIES, getCategoryLabel } from '../../constants/products'
import { buildAdminDashboardStats } from '../../utils/adminStats'
import { formatPrice } from '../../utils/formatPrice'
import { formatOrderDate, ORDER_STATUS_LABELS } from '../../utils/orderHelpers'

const MILESTONES = [
  { label: 'Storefront', detail: 'Products, cart, wishlist, checkout', status: 'live' },
  { label: 'Payments', detail: 'Portone (KG Inicis test) integration', status: 'live' },
  { label: 'Orders', detail: 'Customer orders + admin order management', status: 'live' },
  { label: 'Admin', detail: 'Products, users, orders, analytics dashboard', status: 'live' },
]

function AdminOverview({ products, users, orders }) {
  const stats = useMemo(() => buildAdminDashboardStats(orders), [orders])

  const adminCount = users.filter((u) => u.user_type === 'admin').length
  const avgPrice =
    products.length > 0
      ? Math.round(products.reduce((sum, p) => sum + p.price, 0) / products.length)
      : 0

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatPrice(stats.totalRevenue),
      hint: `${stats.paidOrderCount} completed sale${stats.paidOrderCount === 1 ? '' : 's'}`,
      tone: 'primary',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      hint: `${stats.pendingCount} awaiting payment`,
      tone: stats.pendingCount > 0 ? 'warn' : '',
    },
    {
      label: 'Products',
      value: products.length,
      hint: `${PRODUCT_CATEGORIES.length} categories · avg ${products.length ? formatPrice(avgPrice) : '—'}`,
      tone: '',
    },
    {
      label: 'Users',
      value: users.length,
      hint: `${adminCount} admin${adminCount === 1 ? '' : 's'}`,
      tone: '',
    },
  ]

  return (
    <div className="admin-overview">
      <section className="admin-dash-banner">
        <div>
          <p className="admin-dash-banner__eyebrow">Operations snapshot</p>
          <h2 className="admin-dash-banner__title">Shop Mall is live and taking orders</h2>
          <p className="admin-dash-banner__text">
            {stats.needsAttention > 0
              ? `${stats.needsAttention} order${stats.needsAttention === 1 ? '' : 's'} need your attention (pending payment or ready to process).`
              : 'All orders are up to date. No urgent actions right now.'}
          </p>
        </div>
        <div className="admin-dash-banner__actions">
          <Link to="/admin/orders" className="btn btn--primary">
            Open Orders
          </Link>
          <Link to="/admin" state={{ section: 'products' }} className="btn btn--outline">
            Manage Products
          </Link>
        </div>
      </section>

      <div className="admin-stats">
        {kpiCards.map((card) => (
          <article
            key={card.label}
            className={`admin-stat${card.tone === 'warn' ? ' admin-stat--warn' : ''}${card.tone === 'primary' ? ' admin-stat--primary' : ''}`}
          >
            <p className="admin-stat__label">{card.label}</p>
            <p className="admin-stat__value">{card.value}</p>
            <p className="admin-stat__hint">{card.hint}</p>
          </article>
        ))}
      </div>

      <div className="admin-panels admin-panels--dashboard">
        <section className="admin-panel admin-panel--wide">
          <div className="admin-panel__head">
            <h2>Revenue — last 7 days</h2>
            <span className="admin-panel__meta">Paid &amp; fulfilled orders</span>
          </div>
          {stats.last7Days.every((d) => d.revenue === 0) ? (
            <p className="admin-empty">No sales recorded in the last 7 days yet.</p>
          ) : (
            <div className="admin-chart admin-chart--bars">
              {stats.last7Days.map((day) => (
                <div key={day.key} className="admin-chart__bar-col">
                  <div className="admin-chart__bar-track">
                    <div
                      className="admin-chart__bar-fill"
                      style={{ height: `${(day.revenue / stats.maxDailyRevenue) * 100}%` }}
                      title={formatPrice(day.revenue)}
                    />
                  </div>
                  <span className="admin-chart__bar-value">
                    {day.revenue > 0 ? formatPrice(day.revenue) : '—'}
                  </span>
                  <span className="admin-chart__bar-label">{day.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <h2>Orders by status</h2>
            <Link to="/admin/orders" className="admin-link">
              View all
            </Link>
          </div>
          {stats.totalOrders === 0 ? (
            <p className="admin-empty">No orders yet.</p>
          ) : (
            <ul className="admin-status-bars">
              {stats.statusBreakdown
                .filter((row) => row.count > 0)
                .map((row) => (
                  <li key={row.id} className="admin-status-bars__row">
                    <div className="admin-status-bars__head">
                      <span className={`order-status order-status--${row.id}`}>{row.label}</span>
                      <strong>{row.count}</strong>
                    </div>
                    <div className="admin-status-bars__track">
                      <div
                        className={`admin-status-bars__fill admin-status-bars__fill--${row.id}`}
                        style={{ width: `${(row.count / stats.maxStatusCount) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <h2>Top selling products</h2>
            <span className="admin-panel__meta">By revenue</span>
          </div>
          {stats.topProducts.length === 0 ? (
            <p className="admin-empty">Sales data will appear after paid orders.</p>
          ) : (
            <ul className="admin-rank-list">
              {stats.topProducts.map((product, index) => (
                <li key={product.name} className="admin-rank-list__item">
                  <span className="admin-rank-list__rank">{index + 1}</span>
                  <div className="admin-rank-list__body">
                    <p className="admin-rank-list__title">{product.name}</p>
                    <div className="admin-rank-list__track">
                      <div
                        className="admin-rank-list__fill"
                        style={{ width: `${(product.revenue / stats.maxProductRevenue) * 100}%` }}
                      />
                    </div>
                    <p className="admin-rank-list__meta">
                      {product.units} sold · {formatPrice(product.revenue)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <h2>Recent orders</h2>
            <Link to="/admin/orders" className="admin-link">
              Manage
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="admin-empty">No orders yet.</p>
          ) : (
            <ul className="admin-list">
              {stats.recentOrders.map((order) => (
                <li key={order._id} className="admin-list__item">
                  <div>
                    <strong>{order.orderNumber}</strong>
                    <span className="admin-list__meta">
                      {order.user?.name || 'Customer'} · {formatOrderDate(order.createdAt)}
                    </span>
                  </div>
                  <div className="admin-list__right admin-list__right--stack">
                    <span className={`order-status order-status--${order.status}`}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                    <span>{formatPrice(order.total)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <h2>Platform progress</h2>
          </div>
          <ul className="admin-milestones">
            {MILESTONES.map((item) => (
              <li key={item.label} className="admin-milestones__item">
                <span className="admin-milestones__dot admin-milestones__dot--live" />
                <div>
                  <strong>{item.label}</strong>
                  <p>{item.detail}</p>
                </div>
                <span className="admin-milestones__badge">Live</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <h2>Catalog snapshot</h2>
            <Link to="/admin" state={{ section: 'products' }} className="admin-link">
              Manage all
            </Link>
          </div>
          {products.length === 0 ? (
            <p className="admin-empty">No products yet.</p>
          ) : (
            <ul className="admin-list">
              {products.slice(0, 4).map((product) => (
                <li key={product._id} className="admin-list__item">
                  <div>
                    <strong>{product.name}</strong>
                    <span className="admin-list__meta">
                      {product.sku} · {getCategoryLabel(product.category)}
                    </span>
                  </div>
                  <div className="admin-list__right">
                    <span>{formatPrice(product.price)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

export default AdminOverview
