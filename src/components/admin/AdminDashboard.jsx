import React, { useState, useEffect } from 'react';
import { getStoreState, subscribeToStore, updateStudentApproval } from '../../services/store';
import QuestionPaperBuilder from './QuestionPaperBuilder';
import AdminUsersManager from './AdminUsersManager';
import AdminLogin from './AdminLogin';
import { ShieldCheck, UserCheck, CheckCircle2, XCircle, AlertTriangle, Activity, Download, Radio, Phone, Eye, LogOut, Video, FileText, Printer, Folder, FolderOpen } from 'lucide-react';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [store, setStore] = useState(getStoreState());
  const [activeTab, setActiveTab] = useState('approvals');
  const [selectedStudentForPaper, setSelectedStudentForPaper] = useState(null);
  const [selectedFolderCode, setSelectedFolderCode] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToStore((newState) => {
      setStore(newState);
    });
    return () => unsubscribe();
  }, []);

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const handleApprove = (studentId) => {
    updateStudentApproval(studentId, 'approved');
    setStore(getStoreState());
  };

  const handleReject = (studentId) => {
    updateStudentApproval(studentId, 'rejected');
    setStore(getStoreState());
  };

  const pendingStudents = store.students.filter(s => s.status === 'pending');

  // INSTANT PDF GENERATION FOR CANDIDATE UPLOADED ANSWER PAPERS
  const handleDownloadPDF = (student) => {
    const printWin = window.open('', '_blank');
    if (!printWin) {
      alert('Pop-up blocker detected. Please allow pop-ups for localhost to download PDF.');
      return;
    }

    const matchedPaper = store.examPapers.find(p => p.accessCode === student.accessCode) || store.examPapers[0];
    const questionsList = matchedPaper ? matchedPaper.questions : [];

    const answersHtml = questionsList.map((q, idx) => {
      const ans = student.answers ? student.answers[q.id] : null;
      let contentHtml = '<p style="color: #64748b; font-style: italic;">No answer submitted for this question.</p>';

      if (ans && typeof ans === 'object' && ans.fileUrl) {
        contentHtml = `
          <div style="margin-top: 10px;">
            <p style="color: #059669; font-weight: 700; margin-bottom: 8px;">✓ Candidate Handwritten Answer Paper Solution Sheet:</p>
            <img src="${ans.fileUrl}" style="max-width: 100%; max-height: 700px; border: 2px solid #0284c7; border-radius: 8px; margin-top: 5px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);" />
            ${ans.textContent ? `<p style="margin-top: 8px; background: #f1f5f9; padding: 8px; border-radius: 6px;"><strong>Typed Note:</strong> ${ans.textContent}</p>` : ''}
          </div>
        `;
      } else if (ans && typeof ans === 'string') {
        contentHtml = `<p style="color: #0284c7; font-weight: 700; font-size: 16px;">Candidate Selected Option: Option ${ans.toUpperCase()}</p>`;
      }

      return `
        <div style="border: 1px solid #cbd5e1; padding: 18px; border-radius: 10px; margin-bottom: 20px; background: #ffffff; page-break-inside: avoid;">
          <h4 style="margin: 0 0 10px 0; color: #0f172a; font-size: 16px;">Question #${idx + 1} (${q.subject}) [Marks: +${q.marks}]</h4>
          <p style="font-size: 15px; color: #1e293b; margin-bottom: 12px; font-weight: 600;">${q.question}</p>
          ${contentHtml}
        </div>
      `;
    }).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prakash Academy - ${student.name} Answer Sheet PDF</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; color: #0f172a; background: #ffffff; }
          .header { border-bottom: 3px solid #0284c7; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #f8fafc; padding: 16px; border-radius: 10px; margin-bottom: 25px; font-size: 14px; border: 1px solid #e2e8f0; }
          .candidate-photo { width: 90px; height: 90px; border-radius: 10px; object-fit: cover; border: 2px solid #0284c7; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 20px; text-align: right;">
          <button onclick="window.print()" style="background: #0284c7; color: #ffffff; font-weight: bold; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 15px;">
            🖨️ Save as PDF / Download File
          </button>
        </div>

        <div class="header">
          <div>
            <h1 style="margin: 0; color: #0f172a; font-size: 26px; font-weight: 800;">PRAKASH ACADEMY</h1>
            <p style="margin: 4px 0 0 0; color: #64748b; font-size: 14px;">Official Candidate Examination Answer Sheet & Paper Report</p>
          </div>
          ${student.webcamSnapshot ? `<img src="${student.webcamSnapshot}" class="candidate-photo" alt="Candidate WebCam" />` : ''}
        </div>

        <div class="info-grid">
          <div><strong>Candidate Name:</strong> ${student.name}</div>
          <div><strong>Mobile Phone:</strong> ${student.phone}</div>
          <div><strong>Board & Class:</strong> ${student.board} - ${student.className}</div>
          <div><strong>Exam Passcode:</strong> ${student.accessCode}</div>
          <div><strong>Candidate Roll No:</strong> ${student.rollNo}</div>
          <div><strong>Date & Time:</strong> ${student.registeredAt || new Date().toLocaleString()}</div>
        </div>

        <h3 style="border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 20px; color: #0f172a;">Candidate Answer Paper Solutions</h3>
        
        ${answersHtml}

        <script>
          setTimeout(() => { window.print(); }, 600);
        </script>
      </body>
      </html>
    `;

    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
  };

  const exportToCSV = () => {
    const headers = ['Student ID', 'Name', 'Phone', 'Board', 'Class', 'Access Code', 'Status', 'Score', 'Tab Switches'];
    const rows = store.students.map(s => [
      s.id,
      `"${s.name}"`,
      `"${s.phone}"`,
      `"${s.board}"`,
      `"${s.className}"`,
      `"${s.accessCode}"`,
      s.status,
      s.score,
      s.tabSwitches || 0
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Prakash_Academy_Exam_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1rem 3rem' }}>
      
      {/* Top Banner */}
      <div className="glass-panel" style={{ padding: '1.5rem 2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge badge-cyan">ADMIN CONTROL CENTER</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Prakash Academy ICSE / CBSE Exam Portal</span>
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>
            Live Camera Proctored Access & Question Paper Folders
          </h2>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '0.5rem 1rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserCheck size={18} color="#f59e0b" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PENDING APPROVALS</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f59e0b' }}>{pendingStudents.length} candidates</div>
            </div>
          </div>

          <button onClick={() => setIsAuthenticated(false)} className="btn btn-secondary" style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
            <LogOut size={16} /> Logout Admin
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', background: '#131c2e', padding: '4px', borderRadius: '10px', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
          
          <button
            onClick={() => setActiveTab('approvals')}
            className={`btn ${activeTab === 'approvals' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}
          >
            Pending Approvals ({pendingStudents.length})
          </button>

          <button
            onClick={() => setActiveTab('builder')}
            className={`btn ${activeTab === 'builder' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}
          >
            📝 Passcodes & Exam Papers ({store.examPapers.length})
          </button>

          <button
            onClick={() => setActiveTab('live')}
            className={`btn ${activeTab === 'live' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}
          >
            🎥 Live Camera Access Grid
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`btn ${activeTab === 'logs' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}
          >
            Audit Log Feed ({store.logs.length})
          </button>

          <button
            onClick={() => setActiveTab('results')}
            className={`btn ${activeTab === 'results' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}
          >
            📁 Paper Folders & Results
          </button>

          <button
            onClick={() => setActiveTab('admins')}
            className={`btn ${activeTab === 'admins' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}
          >
            👥 Manage Admins ({store.adminUsers ? store.adminUsers.length : 1})
          </button>

        </div>

        <button onClick={exportToCSV} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
          <Download size={16} /> Export Report CSV
        </button>
      </div>

      {/* TAB 1: PENDING APPROVALS QUEUE */}
      {activeTab === 'approvals' && (
        <div>
          {pendingStudents.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <CheckCircle2 size={48} color="#10b981" style={{ marginBottom: '1rem' }} />
              <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>No Pending Candidate Requests</h3>
              <p style={{ fontSize: '0.9rem' }}>
                All candidate phone registrations & webcam snapshots have been approved or processed.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
              {pendingStudents.map(student => (
                <div key={student.id} className="glass-panel glass-panel-hover" style={{ padding: '1.5rem' }}>
                  
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ width: '90px', height: '90px', borderRadius: '12px', overflow: 'hidden', border: '2px solid var(--primary)', flexShrink: 0, background: '#0b0f19' }}>
                      <img src={student.webcamSnapshot} alt={student.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.35rem' }}>
                        <span className="badge badge-cyan">{student.board}</span>
                        <span className="badge badge-green">{student.className}</span>
                      </div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '2px 0' }}>
                        {student.name}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#00f2fe', fontWeight: 600, fontSize: '0.875rem' }}>
                        <Phone size={14} /> {student.phone}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Passcode: <strong>{student.accessCode}</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--bg-input)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.75rem', marginBottom: '1.25rem', color: 'var(--text-muted)' }}>
                    <div>📱 Device: {student.deviceInfo}</div>
                    <div>🕒 Submitted: {student.registeredAt}</div>
                    <div>🎥 Real Webcam Photo: Verified</div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => handleReject(student.id)} className="btn btn-danger" style={{ flex: 1, padding: '0.65rem', fontSize: '0.85rem' }}>
                      <XCircle size={16} /> Reject
                    </button>
                    
                    <button onClick={() => handleApprove(student.id)} className="btn btn-success" style={{ flex: 2, padding: '0.65rem', fontSize: '0.85rem' }}>
                      <CheckCircle2 size={16} /> Approve Entry
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EXAM PAPER BUILDER & ACCESS CODES */}
      {activeTab === 'builder' && (
        <QuestionPaperBuilder />
      )}

      {/* TAB 3: LIVE CAMERA ACCESS GRID */}
      {activeTab === 'live' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Video size={18} color="#10b981" />
              Live WebCam Streaming Access for Candidates
            </h3>
            <span className="badge badge-green">
              LIVE CAMERA MONITOR ACTIVE 🔴
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.5rem' }}>
            {store.students.map(student => (
              <div key={student.id} className="glass-panel" style={{ padding: '1.5rem' }}>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.25rem' }}>
                      <span className="badge badge-cyan">{student.board}</span>
                      <span className="badge badge-green">{student.className}</span>
                    </div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>{student.name}</h4>
                    <div style={{ fontSize: '0.85rem', color: '#00f2fe', fontWeight: 600 }}>{student.phone}</div>
                  </div>

                  <span className={`badge ${student.status === 'approved' ? 'badge-green' : 'badge-warning'}`}>
                    {student.status.toUpperCase()}
                  </span>
                </div>

                {/* LIVE WEBCAM VIDEO STREAM BOX */}
                <div style={{ position: 'relative', width: '100%', height: '220px', borderRadius: '12px', overflow: 'hidden', border: `2px solid ${student.submitted ? '#10b981' : 'var(--primary)'}`, background: '#000000', marginBottom: '1rem' }}>
                  <img
                    src={student.liveWebcamFrame || student.webcamSnapshot}
                    alt={student.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: student.submitted ? 0.65 : 1 }}
                  />

                  {!student.submitted && <div className="webcam-scan-line"></div>}

                  <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
                    <span className={`badge ${student.submitted ? 'badge-green' : 'badge-green'}`} style={{ fontSize: '0.65rem' }}>
                      {student.submitted ? '✓ CAMERA TURNED OFF (SUBMITTED)' : '● LIVE CAMERA STREAMING'}
                    </span>
                  </div>

                  <div style={{ position: 'absolute', bottom: '8px', left: '8px', right: '8px', background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', padding: '4px 10px', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#00f2fe' }}>
                    <span>Passcode: {student.accessCode}</span>
                    <span>{student.submitted ? 'Exam Submitted ✅' : 'Proctored Feed'}</span>
                  </div>
                </div>

                {student.tabSwitches > 0 && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '0.4rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <AlertTriangle size={14} />
                    {student.tabSwitches} Tab Switch Violations Detected!
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => setSelectedStudentForPaper(student)} className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem' }}>
                    <Eye size={14} /> Inspect Papers
                  </button>

                  <button onClick={() => handleDownloadPDF(student)} className="btn btn-primary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem' }}>
                    <Printer size={14} /> Download PDF
                  </button>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB 4: AUDIT LOG FEED */}
      {activeTab === 'logs' && (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="#00f2fe" />
            Real-Time Audit Event Stream
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '500px', overflowY: 'auto' }}>
            {store.logs.map(log => (
              <div key={log.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: '3px solid var(--primary)', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className={`badge ${log.type === 'success' ? 'badge-green' : log.type === 'warning' ? 'badge-danger' : 'badge-cyan'}`} style={{ fontSize: '0.65rem' }}>
                    {log.type.toUpperCase()}
                  </span>
                  <span>{log.message}</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  {log.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: RESULTS LEADERBOARD BY QUESTION PAPER CODE FOLDERS */}
      {activeTab === 'results' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-cyan">QUESTION PAPER FOLDERS</span>
                {selectedFolderCode && (
                  <span className="badge badge-green">Folder Code: {selectedFolderCode}</span>
                )}
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Folder size={20} color="#00f2fe" />
                {selectedFolderCode ? `Folder Results: Passcode [${selectedFolderCode}]` : 'Exam Results & Answer Papers by Question Paper Code'}
              </h3>
            </div>

            {selectedFolderCode && (
              <button onClick={() => setSelectedFolderCode(null)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                ← Back to All Paper Folders
              </button>
            )}
          </div>

          {/* FOLDER GRID VIEW */}
          {!selectedFolderCode ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
              {store.examPapers.map(paper => {
                const candidatesForPaper = store.students.filter(s => s.accessCode === paper.accessCode || s.examPaperId === paper.id);
                return (
                  <div
                    key={paper.id}
                    onClick={() => setSelectedFolderCode(paper.accessCode)}
                    className="glass-panel glass-panel-hover"
                    style={{ padding: '1.75rem 1.5rem', cursor: 'pointer', border: '1.5px solid var(--border-color)', transition: 'all 0.2s ease' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div style={{ width: '54px', height: '54px', borderRadius: '14px', background: 'rgba(0, 242, 254, 0.12)', border: '1px solid rgba(0, 242, 254, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00f2fe' }}>
                        <Folder size={32} />
                      </div>
                      <span className="badge badge-warning" style={{ fontWeight: 700, fontSize: '0.8rem' }}>
                        📁 {candidatesForPaper.length} Candidate Submissions
                      </span>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: '#00f2fe', fontWeight: 800, letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                      PAPER CODE: {paper.accessCode}
                    </div>

                    <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>
                      {paper.title}
                    </h4>

                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                      {paper.board} • {paper.className} • {paper.subject} • ⏱️ {paper.durationMinutes || 30} Mins
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem', fontSize: '0.85rem', color: '#00f2fe', fontWeight: 700 }}>
                      <span>Open Folder & View PDF Submissions</span>
                      <FolderOpen size={18} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* INSIDE SPECIFIC QUESTION PAPER FOLDER */
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FolderOpen size={20} color="#00f2fe" />
                  Candidate Submissions inside Passcode Folder [{selectedFolderCode}]
                </h4>
              </div>

              {store.students.filter(s => s.accessCode === selectedFolderCode).length === 0 ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No candidates have submitted answers for paper passcode [{selectedFolderCode}] yet.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <th style={{ padding: '0.75rem' }}>Candidate</th>
                        <th style={{ padding: '0.75rem' }}>Phone</th>
                        <th style={{ padding: '0.75rem' }}>Board / Class</th>
                        <th style={{ padding: '0.75rem' }}>Passcode</th>
                        <th style={{ padding: '0.75rem' }}>Submission Status</th>
                        <th style={{ padding: '0.75rem' }}>PDF Answer Paper</th>
                      </tr>
                    </thead>
                    <tbody>
                      {store.students.filter(s => s.accessCode === selectedFolderCode).map((student) => (
                        <tr key={student.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.85rem 0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <img src={student.webcamSnapshot} alt="" style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                            {student.name}
                          </td>
                          <td style={{ padding: '0.75rem', color: '#00f2fe' }}>{student.phone}</td>
                          <td style={{ padding: '0.75rem' }}>{student.board} - {student.className}</td>
                          <td style={{ padding: '0.75rem', fontWeight: 700 }}>{student.accessCode}</td>
                          <td style={{ padding: '0.75rem' }}>
                            <span className={`badge ${student.submitted ? 'badge-green' : 'badge-warning'}`}>
                              {student.submitted ? 'SUBMITTED ✅' : 'IN PROGRESS ⏳'}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem' }}>
                            <button onClick={() => handleDownloadPDF(student)} className="btn btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.785rem' }}>
                              <Printer size={14} /> Download PDF Answer Sheet
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* TAB 6: MANAGE ADMIN ACCOUNTS */}
      {activeTab === 'admins' && (
        <AdminUsersManager />
      )}

      {/* INSPECT HANDWRITTEN PAPERS MODAL */}
      {selectedStudentForPaper && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
          <div className="glass-panel" style={{ maxWidth: '850px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
                  Answer Paper Evaluation: {selectedStudentForPaper.name}
                </h3>
                <div style={{ fontSize: '0.825rem', color: '#00f2fe' }}>
                  Phone: {selectedStudentForPaper.phone} | Board: {selectedStudentForPaper.board} {selectedStudentForPaper.className}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => handleDownloadPDF(selectedStudentForPaper)} className="btn btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
                  <Printer size={15} /> Download PDF
                </button>
                <button onClick={() => setSelectedStudentForPaper(null)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem' }}>
                  Close Evaluator
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {Object.keys(selectedStudentForPaper.answers || {}).length === 0 ? (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                  Candidate has not uploaded any paper sheets yet.
                </div>
              ) : (
                Object.entries(selectedStudentForPaper.answers).map(([qId, ans], idx) => (
                  <div key={qId} style={{ background: 'var(--bg-input)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <span className="badge badge-cyan">Question #{idx + 1}</span>
                    </div>

                    {ans && typeof ans === 'object' && ans.fileUrl ? (
                      <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                        <div style={{ maxWidth: '380px', borderRadius: '8px', overflow: 'hidden', border: '2px solid var(--primary)', background: 'white' }}>
                          <img src={ans.fileUrl} alt="Uploaded Solution Sheet" style={{ width: '100%', objectFit: 'contain' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <h5 style={{ color: '#10b981', marginBottom: '0.5rem' }}>✓ Handwritten Paper Sheet Uploaded</h5>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            File: {ans.fileName || 'answer_sheet_photo.png'}
                          </p>
                        </div>
                      </div>
                    ) : ans && typeof ans === 'string' ? (
                      <div style={{ fontSize: '0.9rem', color: '#10b981', fontWeight: 700 }}>
                        Candidate Selected Option: Option {ans.toUpperCase()}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
