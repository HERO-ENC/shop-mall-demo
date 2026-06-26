import { useMemo, useState } from 'react'
import { updateUserRole } from '../../api/users'

function AdminUsers({ users, currentUserId, onRefresh }) {
  const [search, setSearch] = useState('')
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.user_type.includes(q)
    )
  }, [users, search])

  const handleRoleChange = async (user, nextRole) => {
    if (user._id === currentUserId && nextRole === 'customer') {
      setError('You cannot remove your own admin role.')
      return
    }
    if (user.user_type === nextRole) return

    setUpdatingId(user._id)
    setError(null)
    setMessage(null)
    try {
      await updateUserRole(user._id, nextRole)
      setMessage(`${user.name} is now ${nextRole === 'admin' ? 'an admin' : 'a customer'}.`)
      await onRefresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const formatDate = (value) =>
    new Date(value).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })

  return (
    <div className="admin-users">
      <div className="admin-toolbar">
        <input
          type="search"
          className="admin-search"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {message && <p className="admin-message admin-message--success">{message}</p>}
      {error && <p className="admin-message admin-message--error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="admin-table__empty">
                  No users match your search.
                </td>
              </tr>
            ) : (
              filtered.map((user) => (
                <tr key={user._id}>
                  <td>
                    <strong>{user.name}</strong>
                    {user._id === currentUserId && (
                      <span className="admin-badge admin-badge--muted">You</span>
                    )}
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span
                      className={`admin-badge${
                        user.user_type === 'admin' ? ' admin-badge--admin' : ''
                      }`}
                    >
                      {user.user_type}
                    </span>
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    {user.user_type === 'admin' ? (
                      <button
                        type="button"
                        className="admin-link"
                        disabled={updatingId === user._id || user._id === currentUserId}
                        onClick={() => handleRoleChange(user, 'customer')}
                      >
                        {updatingId === user._id ? 'Updating...' : 'Make Customer'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="admin-link"
                        disabled={updatingId === user._id}
                        onClick={() => handleRoleChange(user, 'admin')}
                      >
                        {updatingId === user._id ? 'Updating...' : 'Make Admin'}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminUsers
