import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import PhoneLogin from './components/student/PhoneLogin';
import WebcamTester from './components/student/WebcamTester';
import ApprovalPendingScreen from './components/student/ApprovalPendingScreen';
import ExamInterface from './components/student/ExamInterface';
import AdminDashboard from './components/admin/AdminDashboard';
import { addStudentRegistration, resetAllData, subscribeToStore, getStoreState } from './services/store';

export default function App() {
  const [activeRole, setActiveRole] = useState('student'); // 'student' | 'admin'
  const [studentStep, setStudentStep] = useState('phone'); // 'phone' | 'webcam' | 'pending' | 'exam' | 'finished'
  const [currentStudent, setCurrentStudent] = useState(null);

  // Subscribe to real-time store updates to sync student approval status immediately
  useEffect(() => {
    const handleStoreChange = (newState) => {
      if (currentStudent && currentStudent.phone) {
        const found = newState.students.find(s => s.phone === currentStudent.phone || s.id === currentStudent.id);
        if (found) {
          setCurrentStudent(found);
          if (found.status === 'approved' && studentStep === 'pending') {
            setStudentStep('exam');
          }
        }
      }
    };

    const unsubscribe = subscribeToStore(handleStoreChange);
    return () => unsubscribe();
  }, [currentStudent, studentStep]);

  // Step 1: Handle Phone & Name registration success
  const handlePhoneSuccess = (info) => {
    setCurrentStudent(info);
    setStudentStep('webcam');
  };

  // Step 2: Handle Webcam hardware test submission
  const handleWebcamSubmit = (fullInfo) => {
    const registeredStudent = addStudentRegistration(fullInfo);
    setCurrentStudent(registeredStudent);
    setStudentStep('pending');
  };

  // Step 3: Handle Admin Approval callback
  const handleApproved = (approvedStudent) => {
    setCurrentStudent(approvedStudent);
    setStudentStep('exam');
  };

  // Step 4: Handle Exam completion
  const handleExamFinished = (result) => {
    setStudentStep('finished');
  };

  const handleResetData = () => {
    if (window.confirm('Reset all demo candidate registrations and logs?')) {
      resetAllData();
      setStudentStep('phone');
      setCurrentStudent(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Navbar Header */}
      <Navbar
        activeRole={activeRole}
        setActiveRole={setActiveRole}
        currentStudent={currentStudent}
        onResetData={handleResetData}
      />

      {/* Main Content Area */}
      <main style={{ flex: 1 }}>
        {activeRole === 'admin' ? (
          <AdminDashboard />
        ) : (
          <div>
            {studentStep === 'phone' && (
              <PhoneLogin onLoginSuccess={handlePhoneSuccess} />
            )}

            {studentStep === 'webcam' && currentStudent && (
              <WebcamTester
                studentInfo={currentStudent}
                onSubmitForApproval={handleWebcamSubmit}
              />
            )}

            {studentStep === 'pending' && currentStudent && (
              <ApprovalPendingScreen
                student={currentStudent}
                onApproved={handleApproved}
              />
            )}

            {(studentStep === 'exam' || studentStep === 'finished') && currentStudent && (
              <ExamInterface
                student={currentStudent}
                onExamFinished={handleExamFinished}
              />
            )}
          </div>
        )}
      </main>

      {/* Prakash Academy Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '1.5rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
        <div>
          © 2026 <strong>Prakash Academy Examination Portal</strong>. All rights reserved.
        </div>
        <div style={{ fontSize: '0.75rem', marginTop: '4px' }}>
          Integrated System Hardware Proctoring Engine | Powered by webcam.org/test architecture
        </div>
      </footer>

    </div>
  );
}
