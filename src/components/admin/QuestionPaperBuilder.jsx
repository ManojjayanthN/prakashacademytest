import React, { useState } from 'react';
import { Plus, Trash2, Save, BookOpen, AlertCircle } from 'lucide-react';
import { getStoreState, createNewExamPaper, saveStoreState } from '../../services/store';

export default function QuestionPaperBuilder() {
  const [store, setStore] = useState(getStoreState());
  const [activePaperId, setActivePaperId] = useState(store.examPapers[0]?.id || '');
  
  // New Paper Creator Form
  const [isCreatingPaper, setIsCreatingPaper] = useState(false);
  const [paperTitle, setPaperTitle] = useState('');
  const [board, setBoard] = useState('ICSE');
  const [className, setClassName] = useState('Class 10');
  const [subject, setSubject] = useState('Physics');
  const [accessCode, setAccessCode] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);

  // New Question Form
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [qType, setQType] = useState('paper'); // 'paper' | 'mcq'
  const [qText, setQText] = useState('');
  const [qMarks, setQMarks] = useState(10);
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOpt, setCorrectOpt] = useState('a');

  const selectedPaper = store.examPapers.find(p => p.id === activePaperId) || store.examPapers[0];

  // Handle creating a new Exam Paper with Access Code
  const handleCreatePaper = (e) => {
    e.preventDefault();
    if (!paperTitle.trim() || !accessCode.trim()) return;

    const created = createNewExamPaper({
      title: paperTitle.trim(),
      board,
      className,
      subject,
      accessCode: accessCode.trim().toUpperCase(),
      durationMinutes,
      questions: []
    });

    const newState = getStoreState();
    setStore(newState);
    setActivePaperId(created.id);
    setPaperTitle('');
    setAccessCode('');
    setIsCreatingPaper(false);
  };

  // Handle adding a question question-by-question to the selected paper
  const handleAddQuestionToPaper = (e) => {
    e.preventDefault();
    if (!qText.trim() || !selectedPaper) return;

    const newQuestion = {
      id: 'q_' + Date.now(),
      subject: selectedPaper.subject,
      type: qType,
      question: qText.trim(),
      marks: Number(qMarks),
      negativeMarks: qType === 'mcq' ? 1 : 0,
      explanation: 'Question added by Prakash Academy Admin.'
    };

    if (qType === 'mcq') {
      newQuestion.options = [
        { id: 'a', text: optA.trim() || 'Option A' },
        { id: 'b', text: optB.trim() || 'Option B' },
        { id: 'c', text: optC.trim() || 'Option C' },
        { id: 'd', text: optD.trim() || 'Option D' }
      ];
      newQuestion.correctOptionId = correctOpt;
    } else {
      newQuestion.options = [];
    }

    const state = getStoreState();
    const targetPaper = state.examPapers.find(p => p.id === selectedPaper.id);
    if (targetPaper) {
      targetPaper.questions.push(newQuestion);
      saveStoreState(state);
      setStore(getStoreState());
    }

    setQText(''); setOptA(''); setOptB(''); setOptC(''); setOptD('');
    setIsAddingQuestion(false);
  };

  // Direct Delete specific question (No window.confirm popup block!)
  const handleDeleteQuestion = (questionId) => {
    if (!selectedPaper) return;
    const state = getStoreState();
    const paper = state.examPapers.find(p => p.id === selectedPaper.id);
    if (paper) {
      paper.questions = paper.questions.filter(q => q.id !== questionId);
      saveStoreState(state);
      setStore(getStoreState());
    }
  };

  // Direct Delete entire selected exam paper (No window.confirm popup block!)
  const handleDeletePaper = (paperId) => {
    const state = getStoreState();
    state.examPapers = state.examPapers.filter(p => p.id !== paperId);
    saveStoreState(state);
    const updated = getStoreState();
    setStore(updated);
    if (updated.examPapers.length > 0) {
      setActivePaperId(updated.examPapers[0].id);
    } else {
      setActivePaperId('');
    }
  };

  // Direct Delete ALL exam papers (No window.confirm popup block!)
  const handleClearAllPapers = () => {
    const state = getStoreState();
    state.examPapers = [];
    saveStoreState(state);
    const updated = getStoreState();
    setStore(updated);
    setActivePaperId('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Action Header */}
      <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>
            Exam Paper & Passcode Creator (ICSE / CBSE)
          </h3>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            Admin can assign unique access codes to each Board & Class paper
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {store.examPapers.length > 0 && (
            <button
              onClick={handleClearAllPapers}
              className="btn btn-danger"
              style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}
            >
              <Trash2 size={16} /> Delete All Exam Papers
            </button>
          )}

          <button onClick={() => setIsCreatingPaper(!isCreatingPaper)} className="btn btn-primary" style={{ padding: '0.6rem 1.25rem' }}>
            <Plus size={18} /> {isCreatingPaper ? 'Cancel' : 'Create New Exam Paper'}
          </button>
        </div>
      </div>

      {/* NEW PAPER CREATION FORM */}
      {isCreatingPaper && (
        <div className="glass-panel" style={{ padding: '2rem', border: '1.5px solid var(--primary)' }}>
          <h4 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', color: '#00f2fe' }}>
            📜 Create New Test Paper & Generate Access Code
          </h4>

          <form onSubmit={handleCreatePaper} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            <div className="input-group">
              <label className="input-label">Exam Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. ICSE Class 10 Chemistry Final Test"
                className="input-field"
                value={paperTitle}
                onChange={(e) => setPaperTitle(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
              
              <div className="input-group">
                <label className="input-label">Select Board</label>
                <select className="input-field" value={board} onChange={(e) => setBoard(e.target.value)}>
                  <option value="ICSE">ICSE Board</option>
                  <option value="CBSE">CBSE Board</option>
                  <option value="State">State Board</option>
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Select Class</label>
                <select className="input-field" value={className} onChange={(e) => setClassName(e.target.value)}>
                  <option value="Class 8">Class 8</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Subject</label>
                <input type="text" className="input-field" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>

              <div className="input-group">
                <label className="input-label">Timer (Mins) *</label>
                <input
                  type="number"
                  min={1}
                  max={300}
                  required
                  className="input-field"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  style={{ fontWeight: 700, color: '#10b981' }}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Access Passcode *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ICSE10PHY"
                  className="input-field"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                  style={{ fontWeight: 700, color: '#00f2fe' }}
                />
              </div>

            </div>

            <button type="submit" className="btn btn-success" style={{ padding: '0.85rem' }}>
              <Save size={18} /> Save & Publish Exam Paper
            </button>
          </form>
        </div>
      )}

      {/* EXAM PAPERS LIST TABS */}
      {store.examPapers.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <AlertCircle size={44} color="#f59e0b" style={{ marginBottom: '1rem' }} />
          <h4 style={{ color: 'white', marginBottom: '0.5rem', fontSize: '1.2rem' }}>No Exam Papers Created Yet</h4>
          <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Click "Create New Exam Paper" above to publish a test paper and assign an Admin access code!
          </p>
          <button onClick={() => setIsCreatingPaper(true)} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
            <Plus size={18} /> Create First Exam Paper Now
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          {store.examPapers.map(paper => (
            <button
              key={paper.id}
              onClick={() => setActivePaperId(paper.id)}
              className={`btn ${selectedPaper?.id === paper.id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.6rem 1.1rem', fontSize: '0.85rem', flexShrink: 0 }}
            >
              <BookOpen size={16} />
              {paper.board} {paper.className} - {paper.subject} [Code: {paper.accessCode}]
            </button>
          ))}
        </div>
      )}

      {/* SELECTED PAPER DETAILS & QUESTION BUILDER */}
      {selectedPaper && store.examPapers.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <span className="badge badge-cyan">{selectedPaper.board}</span>
                <span className="badge badge-green">{selectedPaper.className}</span>
                <span className="badge badge-warning">Passcode: {selectedPaper.accessCode}</span>
                <span className="badge badge-cyan">⏱️ Timer: {selectedPaper.durationMinutes || 30} Mins</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
                {selectedPaper.title}
              </h3>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => setIsAddingQuestion(!isAddingQuestion)} className="btn btn-primary">
                <Plus size={16} /> Add Question to Paper
              </button>
              
              <button
                onClick={() => handleDeletePaper(selectedPaper.id)}
                className="btn btn-danger"
                style={{ padding: '0.6rem 1rem' }}
              >
                <Trash2 size={16} /> Delete Entire Paper
              </button>
            </div>
          </div>

          {/* ADD QUESTION FORM FOR SELECTED PAPER */}
          {isAddingQuestion && (
            <div className="glass-panel" style={{ padding: '2rem', border: '1px solid var(--border-active)' }}>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', color: '#10b981' }}>
                ➕ Add Question to {selectedPaper.title}
              </h4>

              <form onSubmit={handleAddQuestionToPaper} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Answering Mode</label>
                    <select className="input-field" value={qType} onChange={(e) => setQType(e.target.value)}>
                      <option value="paper">Handwritten Paper (Write & Upload Photo)</option>
                      <option value="mcq">System Multiple Choice (MCQ)</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Marks</label>
                    <input type="number" min={1} className="input-field" value={qMarks} onChange={(e) => setQMarks(e.target.value)} />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Question Statement *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Enter question statement..."
                    className="input-field"
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                  />
                </div>

                {qType === 'mcq' && (
                  <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>MCQ OPTIONS</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <input type="text" placeholder="Option A" className="input-field" value={optA} onChange={(e) => setOptA(e.target.value)} />
                      <input type="text" placeholder="Option B" className="input-field" value={optB} onChange={(e) => setOptB(e.target.value)} />
                      <input type="text" placeholder="Option C" className="input-field" value={optC} onChange={(e) => setOptC(e.target.value)} />
                      <input type="text" placeholder="Option D" className="input-field" value={optD} onChange={(e) => setOptD(e.target.value)} />
                    </div>
                  </div>
                )}

                <button type="submit" className="btn btn-success" style={{ padding: '0.85rem' }}>
                  <Save size={18} /> Add Question
                </button>
              </form>
            </div>
          )}

          {/* QUESTIONS LIST WITH IMMEDIATE DELETE BUTTON */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {selectedPaper.questions.length === 0 ? (
              <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No questions added to this test paper yet. Click "Add Question to Paper" above!
              </div>
            ) : (
              selectedPaper.questions.map((q, idx) => (
                <div key={q.id} className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, paddingRight: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <span className="badge badge-cyan">Q#{idx + 1}</span>
                      <span className={`badge ${q.type === 'paper' ? 'badge-warning' : 'badge-green'}`}>
                        {q.type === 'paper' ? '📄 HANDWRITTEN PAPER UPLOAD' : '⚡ SYSTEM MCQ'}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Marks: +{q.marks}</span>
                    </div>

                    <h4 style={{ fontSize: '1.05rem', fontWeight: 600, margin: 0 }}>
                      {q.question}
                    </h4>
                  </div>

                  <button
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="btn btn-danger"
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', flexShrink: 0 }}
                  >
                    <Trash2 size={16} /> Delete Question
                  </button>
                </div>
              ))
            )}
          </div>

        </div>
      )}

    </div>
  );
}
