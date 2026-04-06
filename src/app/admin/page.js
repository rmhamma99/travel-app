"use client";
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { ref, onValue, update } from 'firebase/database';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState({});

  useEffect(() => {
    if (!loading) {
      if (!user || role !== 'ADMIN') {
        router.push('/');
        return;
      }

      const usersRef = ref(db, 'utilisateurs');
      const unsubscribe = onValue(usersRef, (snapshot) => {
        if (snapshot.exists()) {
          setUsers(snapshot.val());
        }
      });
      return () => unsubscribe();
    }
  }, [user, role, loading, router]);

  const handleStatusChange = (uid, newStatus) => {
    update(ref(db, `utilisateurs/${uid}`), {
      etat_utilisateur: newStatus
    });
  };

  if (loading || role !== 'ADMIN') return <p style={{ padding: '2rem' }}>Loading Administrator Dashboard...</p>;

  return (
    <div className="layout-container" style={{ paddingTop: '3rem' }}>
      <h1 className="heading-gradient" style={{ marginBottom: '2rem' }}>Administrator Dashboard</h1>
      
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>User Management</h2>
        
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Role</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(users).map(uid => (
              <tr key={uid} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '1rem' }}>{users[uid].nom_utilisateur}</td>
                <td style={{ padding: '1rem' }}>{users[uid].email_utilisateur}</td>
                <td style={{ padding: '1rem' }}>{users[uid].type}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '999px', 
                    fontSize: '0.75rem', 
                    fontWeight: 600,
                    backgroundColor: users[uid].etat_utilisateur === 'ACTIVE' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(236, 72, 153, 0.2)',
                    color: users[uid].etat_utilisateur === 'ACTIVE' ? '#10b981' : '#ec4899'
                  }}>
                    {users[uid].etat_utilisateur}
                  </span>
                </td>
                <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                  {users[uid].etat_utilisateur === 'PENDING' && (
                    <button className="btn-primary" onClick={() => handleStatusChange(uid, 'ACTIVE')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                      Approve
                    </button>
                  )}
                  {users[uid].etat_utilisateur === 'ACTIVE' && users[uid].type !== 'ADMIN' && (
                    <button onClick={() => handleStatusChange(uid, 'BLOCKED')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', background: 'transparent', color: '#ec4899', border: '1px solid #ec4899', borderRadius: '8px' }}>
                      Block
                    </button>
                  )}
                  {users[uid].etat_utilisateur === 'BLOCKED' && (
                    <button className="btn-primary" onClick={() => handleStatusChange(uid, 'ACTIVE')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                      Unblock
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
