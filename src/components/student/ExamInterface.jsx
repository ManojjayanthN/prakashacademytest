import React, { useState, useEffect } from 'react';
import { SAMPLE_QUESTIONS } from '../../data/questions';
import { recordQuestionAnswer, recordTabSwitch, submitFinalExam, getStoreState } from '../../services/store';
import { Clock, ShieldAlert, CheckCircle2, ChevronRight, ChevronLeft, Bookmark, Video, Award, AlertTriangle, Send, UploadCloud, FileText, Camera, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import LiveCameraBroadcaster from './LiveCameraBroadcaster';

export default function ExamInterface({ student, onExamFinished }) {
  // Load questions for candidate's selected Board & Class paper
  const store = getStoreState();
  const matchedPaper = store.examPapers.find(p => p.accessCode === student.accessCode || p.id === student.examPaperId) || store.examPapers[0];
  const [questions] = useState(matchedPaper ? matchedPaper.questions : SAMPLE_QUESTIONS);

  const [currentIndex, setCurrentIndex] = useState(student.currentQuestionIndex || 0);
  const [answers, setAnswers] = useState(student.answers || {});
  const [paperUploads, setPaperUploads] = useState({}); // { [qId]: { textContent: '', fileUrl: '' } }
  const [markedForReview, setMarkedForReview] = useState({});
  const paperDurationSeconds = (matchedPaper && matchedPaper.durationMinutes ? Number(matchedPaper.durationMinutes) : 30) * 60;
  const [timeLeft, setTimeLeft] = useState(paperDurationSeconds);
  const [activeSubject, setActiveSubject] = useState('All');
  const [tabSwitchCount, setTabSwitchCount] = useState(student.tabSwitches || 0);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(student.submitted || false);
  const [finalResult, setFinalResult] = useState(null);

  const currentQuestion = questions[currentIndex] || questions[0];

  // 1. Live Countdown Timer
  useEffect(() => {
    if (isSubmitted) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSubmitted]);

  // 2. Anti-Cheating Tab Switch Monitor (Listens to both visibilitychange & window blur)
  useEffect(() => {
    if (isSubmitted) return;

    let isWarningActive = false;

    const triggerWarning = () => {
      if (isWarningActive) return;
      isWarningActive = true;

      setTabSwitchCount(prev => {
        const nextCount = prev + 1;
        recordTabSwitch(student.id || student.phone);
        return nextCount;
      });
      setShowWarningModal(true);

      setTimeout(() => {
        isWarningActive = false;
      }, 1000);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        triggerWarning();
      }
    };

    const handleBlur = () => {
      triggerWarning();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
    };
  }, [student.id, student.phone, isSubmitted]);

  // 3. Handle MCQ Option Selection & INSTANT REAL-TIME DISPATCH
  const handleSelectOption = (optionId) => {
    const newAnswers = { ...answers, [currentQuestion.id]: optionId };
    setAnswers(newAnswers);

    const isCorrect = optionId === currentQuestion.correctOptionId;
    const marksGained = isCorrect ? currentQuestion.marks : -currentQuestion.negativeMarks;

    recordQuestionAnswer(
      student.id,
      currentQuestion.id,
      optionId,
      currentIndex,
      isCorrect,
      marksGained
    );
  };

  // 4. Handle Handwritten Paper Upload / System Text Answer
  const handlePaperTextChange = (text) => {
    const prevData = paperUploads[currentQuestion.id] || {};
    const updatedData = { ...prevData, textContent: text };
    setPaperUploads(prev => ({ ...prev, [currentQuestion.id]: updatedData }));

    // Store in answers
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: updatedData }));

    // Instant dispatch
    recordQuestionAnswer(
      student.id,
      currentQuestion.id,
      updatedData,
      currentIndex,
      true,
      currentQuestion.marks
    );
  };

  const handlePaperFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      const prevData = paperUploads[currentQuestion.id] || {};
      const updatedData = { ...prevData, fileUrl: dataUrl, fileName: file.name };
      setPaperUploads(prev => ({ ...prev, [currentQuestion.id]: updatedData }));

      setAnswers(prev => ({ ...prev, [currentQuestion.id]: updatedData }));

      recordQuestionAnswer(
        student.id,
        currentQuestion.id,
        updatedData,
        currentIndex,
        true,
        currentQuestion.marks
      );
    };
    reader.readAsDataURL(file);
  };

  // Generate synthetic paper solution sample photo if user wants quick mock photo capture
  const handleCapturePaperPhoto = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 500;
    canvas.height = 650;
    const ctx = canvas.getContext('2d');

    // Paper sheet background
    ctx.fillStyle = '#fefefe';
    ctx.fillRect(0, 0, 500, 650);

    // Blue lined paper margins
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let y = 50; y < 650; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(500, y);
      ctx.stroke();
    }
    // Red margin line
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(60, 0);
    ctx.lineTo(60, 650);
    ctx.stroke();

    // Handwritten mock text
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 16px cursive, sans-serif';
    ctx.fillText(`PRAKASH ACADEMY - ANSWER SHEET`, 80, 40);
    ctx.fillText(`Student: ${student.name}`, 80, 75);
    ctx.fillText(`Question #${currentIndex + 1}: ${currentQuestion.subject}`, 80, 105);
    ctx.fillText(`Handwritten Solution Proof & Derivation:`, 80, 165);
    ctx.fillText(`1. Let F = q(E + v x B) be Lorentz force...`, 80, 200);
    ctx.fillText(`2. Substituting into Maxwell equations:`, 80, 230);
    ctx.fillText(`   ∇ · E = ρ / ε₀`, 100, 265);
    ctx.fillText(`   ∇ · B = 0`, 100, 295);
    ctx.fillText(`   ∇ x E = -∂B/∂t`, 100, 325);
    ctx.fillText(`   ∇ x B = μ₀J + μ₀ε₀(∂E/∂t) [Proved]`, 100, 355);

    const mockPhotoUrl = canvas.toDataURL('image/png');
    const prevData = paperUploads[currentQuestion.id] || {};
    const updatedData = { ...prevData, fileUrl: mockPhotoUrl, fileName: 'handwritten_paper_solution.png' };
    setPaperUploads(prev => ({ ...prev, [currentQuestion.id]: updatedData }));
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: updatedData }));

    recordQuestionAnswer(
      student.id,
      currentQuestion.id,
      updatedData,
      currentIndex,
      true,
      currentQuestion.marks
    );
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const toggleMarkForReview = () => {
    setMarkedForReview(prev => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id]
    }));
  };

  const handleFinalSubmit = () => {
    let totalScore = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unattemptedCount = 0;

    questions.forEach(q => {
      const selected = answers[q.id];
      if (!selected) {
        unattemptedCount++;
      } else if (q.type === 'mcq') {
        if (selected === q.correctOptionId) {
          correctCount++;
          totalScore += q.marks;
        } else {
          wrongCount++;
          totalScore -= q.negativeMarks;
        }
      } else {
        // Paper question submitted
        correctCount++;
        totalScore += q.marks;
      }
    });

    const result = {
      totalScore,
      correctCount,
      wrongCount,
      unattemptedCount,
      totalQuestions: questions.length,
      percentage: Math.round((correctCount / questions.length) * 100)
    };

    setFinalResult(result);
    setIsSubmitted(true);
    submitFinalExam(student.id, totalScore);

    try {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}

    if (onExamFinished) onExamFinished(result);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const subjects = ['All', ...new Set(questions.map(q => q.subject))];

  if (isSubmitted) {
    return (
      <div style={{ maxWidth: '650px', margin: '3rem auto', padding: '0 1rem' }}>
        <div className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #00f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: '#0b0f19', boxShadow: '0 0 25px rgba(16, 185, 129, 0.4)' }}>
            <CheckCircle2 size={44} strokeWidth={2.5} />
          </div>

          <span className="badge badge-green" style={{ fontSize: '0.85rem', marginBottom: '1rem', padding: '0.4rem 1rem' }}>
            TEST SUCCESSFULLY SUBMITTED
          </span>

          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Thank you, {student.name}!
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
            Your test paper responses and uploaded handwritten answer sheets have been submitted to Prakash Academy Admin for evaluation.
          </p>

          <div style={{ background: 'var(--bg-input)', padding: '1.25rem', borderRadius: '12px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Candidate:</span>
              <strong style={{ color: 'white' }}>{student.name} ({student.phone})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Board & Class:</span>
              <strong style={{ color: '#00f2fe' }}>{student.board} - {student.className}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Passcode Used:</span>
              <strong>{student.accessCode}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Submission Status:</span>
              <span style={{ color: '#10b981', fontWeight: 700 }}>RECEIVED BY ADMIN 🟢</span>
            </div>
          </div>

        </div>
      </div>
    );
  }

  const currentPaperAnswer = paperUploads[currentQuestion.id] || {};

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1rem 3rem' }}>
      
      {/* Security Warning Modal */}
      {showWarningModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ maxWidth: '480px', padding: '2rem', textAlign: 'center', border: '2px solid #ef4444' }}>
            <AlertTriangle size={48} color="#ef4444" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.4rem', color: '#ef4444', marginBottom: '0.5rem' }}>
              PROCTOR WARNING #{tabSwitchCount}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'white', marginBottom: '1.5rem' }}>
              You navigated away from the exam window! Sent to Prakash Academy Admin in real-time.
            </p>
            <button onClick={() => setShowWarningModal(false)} className="btn btn-danger" style={{ width: '100%', padding: '0.85rem' }}>
              I Understand & Return to Exam
            </button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="glass-panel" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '10px', overflow: 'hidden', border: '2px solid var(--primary)', flexShrink: 0 }}>
            <img src={student.webcamSnapshot} alt={student.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '1rem' }}>{student.name}</strong>
              <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>
                WEBCAM PROCTORED
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Phone: {student.phone} | Roll No: {student.rollNo}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(0, 242, 254, 0.1)', border: '1px solid rgba(0, 242, 254, 0.3)', padding: '0.5rem 1.25rem', borderRadius: '12px' }}>
            <Clock size={20} color="#00f2fe" />
            <div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>TIME REMAINING</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: timeLeft < 300 ? '#ef4444' : '#00f2fe' }}>
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTabSwitchCount(prev => {
                const nextCount = prev + 1;
                recordTabSwitch(student.id || student.phone);
                return nextCount;
              });
              setShowWarningModal(true);
            }}
            className="btn btn-secondary"
            style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.4)', padding: '0.5rem 0.85rem', fontSize: '0.8rem' }}
          >
            <AlertTriangle size={15} /> Test Anti-Cheating Warning
          </button>

          <button onClick={handleFinalSubmit} className="btn btn-success" style={{ padding: '0.7rem 1.25rem' }}>
            Submit Exam <Send size={16} />
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        
        {/* Left Area: Question Display */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge badge-cyan" style={{ fontSize: '0.8rem' }}>
                  QUESTION {currentIndex + 1} OF {questions.length} ({currentQuestion.subject})
                </span>
                
                <span className={`badge ${currentQuestion.type === 'paper' ? 'badge-warning' : 'badge-green'}`} style={{ fontSize: '0.7rem' }}>
                  {currentQuestion.type === 'paper' ? '📄 WRITE ON PAPER & UPLOAD PHOTO' : '⚡ MCQ SYSTEM SELECTION'}
                </span>
              </div>

              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Marks: <strong style={{ color: '#10b981' }}>+{currentQuestion.marks}</strong>
              </div>
            </div>

            {/* Question Title */}
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, lineHeight: '1.6', marginBottom: '1.75rem' }}>
              {currentQuestion.question}
            </h3>

            {/* QUESTION TYPE 1: SYSTEM MCQ OPTIONS */}
            {currentQuestion.type === 'mcq' || (currentQuestion.options && currentQuestion.options.length > 0) ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {currentQuestion.options.map((opt) => {
                  const isSelected = answers[currentQuestion.id] === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelectOption(opt.id)}
                      style={{
                        padding: '1rem 1.25rem',
                        borderRadius: '12px',
                        background: isSelected ? 'rgba(0, 242, 254, 0.12)' : 'var(--bg-input)',
                        border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        transition: 'all 0.2s ease',
                        boxShadow: isSelected ? '0 0 15px rgba(0, 242, 254, 0.2)' : 'none'
                      }}
                    >
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: isSelected ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                        color: isSelected ? '#0b0f19' : 'white',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {opt.id.toUpperCase()}
                      </div>
                      <span style={{ fontSize: '1rem', color: 'white', fontWeight: isSelected ? 600 : 400 }}>
                        {opt.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* QUESTION TYPE 2: HANDWRITTEN PAPER UPLOAD / SYSTEM WRITE MODE */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
                
                <div style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px border-active', padding: '1.25rem', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#f59e0b', marginBottom: '0.5rem' }}>
                    <FileText size={18} />
                    Candidate Answering Instructions:
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    Write down the step-by-step derivation on a physical paper sheet. Then, click <strong>"Upload Answer Paper Photo"</strong> or <strong>"Capture Paper Snapshot"</strong> below to send your paper solution directly to the Prakash Academy Admin!
                  </p>
                </div>

                {/* File Upload & Camera Snapshot Buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  
                  {/* File Upload Button */}
                  <label className="btn btn-secondary" style={{ cursor: 'pointer', padding: '1rem', flexDirection: 'column', gap: '0.35rem', textTransform: 'none' }}>
                    <UploadCloud size={24} color="#00f2fe" />
                    <span style={{ fontWeight: 700, color: 'white' }}>Upload Paper File / Photo</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Supports JPG, PNG, PDF</span>
                    <input type="file" accept="image/*,.pdf" onChange={handlePaperFileUpload} style={{ display: 'none' }} />
                  </label>

                  {/* Camera Snapshot Demo Button */}
                  <button type="button" onClick={handleCapturePaperPhoto} className="btn btn-secondary" style={{ padding: '1rem', flexDirection: 'column', gap: '0.35rem' }}>
                    <Camera size={24} color="#10b981" />
                    <span style={{ fontWeight: 700, color: 'white' }}>Capture Paper Snapshot</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Auto-scan paper solution</span>
                  </button>

                </div>

                {/* Uploaded Paper Solution Thumbnail Preview */}
                {currentPaperAnswer.fileUrl && (
                  <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #10b981' }}>
                    <div style={{ width: '80px', height: '100px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)', background: 'white', flexShrink: 0 }}>
                      <img src={currentPaperAnswer.fileUrl} alt="Uploaded Answer Paper" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontWeight: 700, fontSize: '0.9rem' }}>
                        <CheckCircle2 size={16} /> Paper Solution Uploaded!
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {currentPaperAnswer.fileName || 'handwritten_paper_sheet.png'}
                      </p>
                      <span className="badge badge-green" style={{ fontSize: '0.65rem', marginTop: '6px' }}>
                        Real-time synced to Admin
                      </span>
                    </div>
                  </div>
                )}

                {/* Alternative: System Text Writer Input */}
                <div className="input-group">
                  <label className="input-label">OR Type Detailed Solution directly in System:</label>
                  <textarea
                    rows={4}
                    placeholder="Type step-by-step proof or notes here if not uploading paper photo..."
                    className="input-field"
                    value={currentPaperAnswer.textContent || ''}
                    onChange={(e) => handlePaperTextChange(e.target.value)}
                    style={{ resize: 'vertical' }}
                  />
                </div>

              </div>
            )}

            {/* Realtime Submission Indicator */}
            <div style={{ fontSize: '0.75rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></span>
              Real-time response live synced to Prakash Academy Admin
            </div>
          </div>

          {/* Navigation Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
            <button
              onClick={toggleMarkForReview}
              className={`btn ${markedForReview[currentQuestion.id] ? 'btn-danger' : 'btn-secondary'}`}
              style={{ fontSize: '0.85rem' }}
            >
              <Bookmark size={15} />
              {markedForReview[currentQuestion.id] ? 'Marked for Review' : 'Mark for Review'}
            </button>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={handlePrev} disabled={currentIndex === 0} className="btn btn-secondary">
                <ChevronLeft size={18} /> Previous
              </button>

              <button onClick={handleNext} disabled={currentIndex === questions.length - 1} className="btn btn-primary">
                Save & Next <ChevronRight size={18} />
              </button>
            </div>
          </div>

        </div>

        {/* Right Area: Palette & Live Proctor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.75rem' }}>
              <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>
                ● LIVE PROCTOR
              </span>
              <span style={{ color: tabSwitchCount > 0 ? '#ef4444' : 'var(--text-muted)', fontWeight: 600 }}>
                Warnings: {tabSwitchCount}
              </span>
            </div>
            
            <div style={{ width: '100%', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-color)', background: '#000000', position: 'relative' }}>
              <LiveCameraBroadcaster student={student} showPreview={true} />
            </div>
          </div>

          {/* Palette */}
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>
              Question Palette
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.6rem', marginBottom: '1.25rem' }}>
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = Boolean(answers[q.id]);
                const isReview = Boolean(markedForReview[q.id]);

                let bg = 'var(--bg-input)';
                let color = 'white';
                let border = '1px solid var(--border-color)';

                if (isCurrent) {
                  border = '2px solid var(--primary)';
                  bg = 'rgba(0, 242, 254, 0.2)';
                } else if (isAnswered) {
                  bg = '#10b981';
                  color = '#0b0f19';
                } else if (isReview) {
                  bg = '#f59e0b';
                  color = '#0b0f19';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    style={{
                      height: '40px',
                      borderRadius: '8px',
                      background: bg,
                      color: color,
                      border: border,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontSize: '0.85rem'
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
