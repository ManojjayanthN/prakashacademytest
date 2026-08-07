import React from 'react';
import { ShieldCheck, User, Radio, RefreshCw, GraduationCap, Laptop, CheckCircle2 } from 'lucide-react';

export default function Navbar({ activeRole, setActiveRole, currentStudent, onResetData }) {
  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, padding: '0.9rem 1.5rem', marginBottom: '1.5rem' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Brand Logo & Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#0b0f19',
            boxShadow: '0 0 15px rgba(0, 242, 254, 0.4)'
          }}>
            <GraduationCap size={26} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }} className="gradient-text">
                PRAKASH ACADEMY
              </h1>
              <span className="badge badge-cyan" style={{ fontSize: '0.65rem' }}>
                PROCTORED EXAM PORTAL
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Online Entrance & Assessment Platform (webcam.org/test enabled)
            </p>
          </div>
        </div>

        {/* Sync Status & Role Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          
          {/* Live Sync Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', padding: '0.35rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 8px #10b981' }}></span>
            Realtime Multi-Tab Sync Active
          </div>

          {/* Mode Switcher Buttons */}
          <div style={{ background: '#131c2e', padding: '4px', borderRadius: '10px', display: 'flex', gap: '4px', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setActiveRole('student')}
              className={`btn ${activeRole === 'student' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.45rem 0.9rem', fontSize: '0.825rem' }}
            >
              <User size={15} />
              Student View
            </button>
            
            <button
              onClick={() => setActiveRole('admin')}
              className={`btn ${activeRole === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.45rem 0.9rem', fontSize: '0.825rem' }}
            >
              <ShieldCheck size={15} />
              Admin Proctor Dashboard
            </button>
          </div>

          {/* Reset Demo Data Button */}
          <button 
            onClick={onResetData}
            title="Reset system state data"
            className="btn btn-secondary"
            style={{ padding: '0.45rem', borderRadius: '8px' }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>
    </header>
  );
}
