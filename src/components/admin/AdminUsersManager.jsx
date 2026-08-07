import React, { useState } from 'react';
import { UserPlus, Shield, Trash2, Key, UserCheck, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { getStoreState, addAdminUser, deleteAdminUser } from '../../services/store';

export default function AdminUsersManager() {
  const [store, setStore] = useState(getStoreState());
  const [isAdding, setIsAdding] = useState(false);
  
  // New Admin Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Proctor Admin');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleCreateAdmin = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    try {
      addAdminUser({
        name,
        username,
        password,
        role
      });

      setStore(getStoreState());
      setSuccessMsg(`Admin account "@${username}" created successfully!`);
      setName('');
      setUsername('');
      setPassword('');
      setIsAdding(false);
    } catch (err) {
      setError(err.message || 'Error creating admin user');
    }
  };

  const handleDeleteAdmin = (adminId) => {
    try {
      deleteAdminUser(adminId);
      setStore(getStoreState());
      setSuccessMsg('Admin user access revoked.');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={20} color="#00f2fe" />
            Admin User Accounts & Access Control
          </h3>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            Add and manage secondary proctor admins, teachers, and paper evaluators for Prakash Academy
          </p>
        </div>

        <button onClick={() => setIsAdding(!isAdding)} className="btn btn-primary">
          <UserPlus size={16} /> {isAdding ? 'Cancel' : 'Add New Admin Account'}
        </button>
      </div>

      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      {/* CREATE NEW ADMIN FORM */}
      {isAdding && (
        <div className="glass-panel" style={{ padding: '2rem', border: '1.5px solid var(--primary)' }}>
          <h4 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', color: '#00f2fe' }}>
            ➕ Register New Admin User
          </h4>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
              <ShieldAlert size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleCreateAdmin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              
              <div className="input-group">
                <label className="input-label">Full Name of Admin / Teacher *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Ramesh Kumar"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Admin Role</label>
                <select className="input-field" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="Proctor Admin">Proctor Admin (Live Camera Monitor & Approval)</option>
                  <option value="Paper Evaluator">Paper Evaluator (Grading Uploaded Papers)</option>
                  <option value="Super Admin">Super Admin (Full Control)</option>
                </select>
              </div>

            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              
              <div className="input-group">
                <label className="input-label">Admin Username *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ramesh_proctor"
                  className="input-field"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Enter secure password"
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

            </div>

            <button type="submit" className="btn btn-success" style={{ padding: '0.85rem' }}>
              <UserCheck size={18} /> Create Admin Account
            </button>
          </form>
        </div>
      )}

      {/* EXISTING ADMIN USERS TABLE */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem' }}>
          Registered Admin Accounts ({store.adminUsers.length})
        </h4>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <th style={{ padding: '0.75rem' }}>Admin Name</th>
                <th style={{ padding: '0.75rem' }}>Username</th>
                <th style={{ padding: '0.75rem' }}>Role</th>
                <th style={{ padding: '0.75rem' }}>Created Date</th>
                <th style={{ padding: '0.75rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {store.adminUsers.map(admin => (
                <tr key={admin.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.85rem 0.75rem', fontWeight: 600 }}>
                    {admin.name}
                  </td>
                  <td style={{ padding: '0.75rem', color: '#00f2fe', fontWeight: 600 }}>
                    @{admin.username}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className={`badge ${admin.role === 'Super Admin' ? 'badge-cyan' : 'badge-green'}`}>
                      {admin.role}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>
                    {admin.createdAt || 'System Default'}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {admin.username !== 'admin' ? (
                      <button
                        onClick={() => handleDeleteAdmin(admin.id)}
                        className="btn btn-secondary"
                        style={{ color: '#ef4444', padding: '0.35rem 0.6rem' }}
                        title="Delete Admin Account"
                      >
                        <Trash2 size={15} /> Revoke
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Master Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
