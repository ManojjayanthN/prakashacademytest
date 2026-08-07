import React, { useEffect, useState } from 'react';
import { Clock, RefreshCw, Video } from 'lucide-react';
import { subscribeToStore, getStoreState } from '../../services/store';
import LiveCameraBroadcaster from './LiveCameraBroadcaster';

export default function ApprovalPendingScreen({ student, onApproved }) {
  const [currentStatus, setCurrentStatus] = useState(student.status || 'pending');

  const checkStatusNow = () => {
    const currentStore = getStoreState();
    const found = currentStore.students.find(s => s.id === student.id || s.phone === student.phone);
    if (found) {
      setCurrentStatus(found.status);
      if (found.status === 'approved') {
        onApproved(found);
      }
    }
  };

  useEffect(() => {
    checkStatusNow();

    const unsubscribe = subscribeToStore((newState) => {
      const updatedStudent = newState.students.find(s => s.id === student.id || s.phone === student.phone);
      if (updatedStudent) {
        setCurrentStatus(updatedStudent.status);
        if (updatedStudent.status === 'approved') {
          onApproved(updatedStudent);
        }
      }
    });

    return () => unsubscribe();
  }, [student, onApproved]);

  return (
    <div style={{ maxWidth: '600px', margin: '3rem auto', padding: '0 1rem', textAlign: 'center' }}>
      <div className="glass-panel" style={{ padding: '3rem 2rem' }}>
        
        {/* Continuous Live Camera Stream Broadcaster */}
        <div style={{ marginBottom: '1.5rem', borderRadius: '12px', overflow: 'hidden', border: '2px solid var(--primary)', background: '#000000', padding: '4px' }}>
          <LiveCameraBroadcaster student={student} showPreview={true} />
        </div>

        <span className="badge badge-warning" style={{ fontSize: '0.85rem', marginBottom: '1rem', padding: '0.4rem 1rem' }}>
          <Clock size={14} /> STATUS: {currentStatus.toUpperCase()}
        </span>

        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0.5rem 0' }}>
          Waiting for Admin Approval...
        </h2>
        
        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 1.5rem' }}>
          Live camera video feed & candidate phone (<strong>{student.phone}</strong>) are streaming live to Prakash Academy Admin.
        </p>

        {/* Info card */}
        <div style={{ background: 'var(--bg-input)', padding: '1.25rem', borderRadius: '12px', textAlign: 'left', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Candidate:</span>
            <strong style={{ color: 'white' }}>{student.name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Phone Number:</span>
            <strong style={{ color: '#00f2fe' }}>{student.phone}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Board & Class:</span>
            <strong style={{ color: '#10b981' }}>{student.board} - {student.className}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Live Camera:</span>
            <span style={{ color: '#10b981', fontWeight: 700 }}>STREAMING LIVE TO ADMIN 🎥</span>
          </div>
        </div>

        <div style={{ background: 'rgba(0, 242, 254, 0.06)', border: '1px border-active', padding: '0.85rem', borderRadius: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          🔒 Test access locked. Prakash Academy Admin is reviewing your live camera feed in the Admin Console.
        </div>

      </div>
    </div>
  );
}
