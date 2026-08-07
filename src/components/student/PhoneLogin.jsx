import React, { useState } from 'react';
import { Phone, User, Lock, ArrowRight, ShieldAlert, BookOpen, Key, School } from 'lucide-react';
import { getStoreState } from '../../services/store';

export default function PhoneLogin({ onLoginSuccess }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [board, setBoard] = useState('ICSE');
  const [className, setClassName] = useState('Class 10');
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');

  const handleRegisterAndStart = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter candidate full name.');
      return;
    }

    if (!phone || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile phone number.');
      return;
    }

    if (!accessCode.trim()) {
      setError('Please enter the Exam Access Passcode provided by Prakash Academy Admin.');
      return;
    }

    // Validate access code against store exam papers
    const store = getStoreState();
    const formattedCode = accessCode.trim().toUpperCase();
    const matchedPaper = store.examPapers.find(p => p.accessCode === formattedCode);

    if (!matchedPaper) {
      setError(`Invalid Exam Access Passcode "${formattedCode}". Admin passcode example: ICSE10 or CBSE12`);
      return;
    }

    // Direct Login (NO OTP!)
    onLoginSuccess({
      name: name.trim(),
      phone: `+91 ${phone}`,
      board,
      className,
      accessCode: formattedCode,
      examPaperId: matchedPaper.id,
      examPaper: matchedPaper
    });
  };

  return (
    <div style={{ maxWidth: '520px', margin: '2.5rem auto', padding: '0 1rem' }}>
      <div className="glass-panel" style={{ padding: '2.5rem 2rem' }}>

        {/* Header Badge */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 242, 254, 0.1)', border: '1px solid rgba(0, 242, 254, 0.25)', padding: '0.4rem 1rem', borderRadius: '30px', color: '#00f2fe', fontSize: '0.825rem', fontWeight: 600 }}>
            <Lock size={14} /> Candidate Direct Registration (No OTP Required)
          </div>
        </div>

        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, textAlign: 'center', marginBottom: '0.5rem' }}>
          Candidate Exam Access Portal
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '1.75rem' }}>
          Enter your details, select Board (ICSE/CBSE), Class, and Admin Exam Passcode.
        </p>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleRegisterAndStart} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Full Name */}
          <div className="input-group">
            <label className="input-label">Student Full Name *</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                required
                placeholder="e.x prakash academy"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
              <User size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>

          {/* Mobile Phone Input */}
          <div className="input-group">
            <label className="input-label">Mobile Phone Number *</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.85rem', color: 'var(--text-bright)', fontWeight: 600 }}>
                +91
              </div>
              <div style={{ position: 'relative', flex: 1 }}>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="Enter 10-digit phone number"
                  className="input-field"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  style={{ paddingLeft: '2.5rem' }}
                />
                <Phone size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>

          {/* Board & Class Selectors */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

            {/* Board Selector (ICSE / CBSE / State) */}
            <div className="input-group">
              <label className="input-label">Select Board *</label>
              <select
                className="input-field"
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                style={{ background: 'var(--bg-input)', fontWeight: 600 }}
              >
                <option value="ICSE">ICSE Board</option>
                <option value="CBSE">CBSE Board</option>
                <option value="State">State Board</option>
              </select>
            </div>

            {/* Class Selector (Class 8 to 12) */}
            <div className="input-group">
              <label className="input-label">Select Class *</label>
              <select
                className="input-field"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                style={{ background: 'var(--bg-input)', fontWeight: 600 }}
              >
                <option value="Class 8">Class 8</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 10">Class 10</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12</option>
              </select>
            </div>

          </div>

          {/* Exam Access Passcode */}
          <div className="input-group">
            <label className="input-label">Exam Access Passcode *</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                required
                placeholder="Enter passcode provided by Admin"
                className="input-field"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                style={{ paddingLeft: '2.5rem', fontWeight: 700, letterSpacing: '0.1em', color: '#00f2fe' }}
              />
              <Key size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem', marginTop: '0.5rem' }}>
            Continue to Live Webcam Check
            <ArrowRight size={18} />
          </button>
        </form>

      </div>
    </div>
  );
}
