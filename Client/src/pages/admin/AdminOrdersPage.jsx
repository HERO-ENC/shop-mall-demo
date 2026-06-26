import AdminLayout from '../../components/admin/AdminLayout'
import AdminOrders from '../../components/admin/AdminOrders'

function AdminOrdersPage() {
  return (
    <AdminLayout activeNav="orders" title="Order Management">
      <AdminOrders />
    </AdminLayout>
  )
}

export default AdminOrdersPage
