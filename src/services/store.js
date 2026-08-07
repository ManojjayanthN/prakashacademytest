// Prakash Academy Store & Exam Paper Manager
const STORAGE_KEY = 'prakash_academy_state_v5';
const CHANNEL_NAME = 'prakash_academy_proctor_channel_v5';

export const DEFAULT_ADMIN_USERS = [
  { id: 'admin_master', name: 'Prakash Academy Super Admin', username: 'admin', password: 'prakash2026', role: 'Super Admin', createdAt: 'System Default' }
];

export const DEFAULT_EXAM_PAPERS = [
  {
    id: 'paper_icse_10_phy',
    title: 'ICSE Class 10 Physics Mid-Term Examination',
    board: 'ICSE',
    className: 'Class 10',
    subject: 'Physics',
    accessCode: 'ICSE10',
    durationMinutes: 30,
    questions: [
      {
        id: 'q_icse_1',
        subject: 'Physics (Handwritten Paper Solution)',
        type: 'paper',
        question: 'State and derive Snell’s Law of Refraction. Draw a neat ray diagram on paper showing refraction of light through a glass prism and upload a photo of your handwritten solution sheet.',
        options: [],
        marks: 10,
        negativeMarks: 0,
        explanation: 'Student must write derivation and draw prism diagram on paper sheet and upload photo.'
      },
      {
        id: 'q_icse_2',
        subject: 'Physics MCQ',
        type: 'mcq',
        question: 'Which of the following colors of white light undergoes maximum deviation when passing through a triangular glass prism?',
        options: [
          { id: 'a', text: 'Red' },
          { id: 'b', text: 'Violet' },
          { id: 'c', text: 'Green' },
          { id: 'd', text: 'Yellow' }
        ],
        correctOptionId: 'b',
        marks: 4,
        negativeMarks: 1,
        explanation: 'Violet light has maximum deviation.'
      }
    ]
  }
];

const initialState = {
  adminUsers: DEFAULT_ADMIN_USERS,
  examPapers: DEFAULT_EXAM_PAPERS,
  students: [],
  logs: [
    { id: 'l1', timestamp: new Date().toLocaleTimeString(), type: 'info', message: 'Prakash Academy Exam Portal ready with Admin Multi-User support.' }
  ]
};

const listeners = new Set();

export function getStoreState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialState));
      return initialState;
    }
    const parsed = JSON.parse(raw);
    if (!parsed.adminUsers || parsed.adminUsers.length === 0) {
      parsed.adminUsers = DEFAULT_ADMIN_USERS;
    }
    if (!parsed.examPapers) {
      parsed.examPapers = DEFAULT_EXAM_PAPERS;
    }
    return parsed;
  } catch (err) {
    return initialState;
  }
}

export function saveStoreState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    notifyListeners(state);
    broadcastMessage({ type: 'STATE_UPDATED', payload: state });
  } catch (err) {
    console.error('Save error:', err);
  }
}

function notifyListeners(state) {
  listeners.forEach(cb => {
    try { cb(state); } catch (e) {}
  });
}

let channel = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = (e) => {
    if (e.data && e.data.type === 'STATE_UPDATED') {
      notifyListeners(e.data.payload);
    }
  };
}

function broadcastMessage(msg) {
  if (channel) {
    channel.postMessage(msg);
  }
}

export function subscribeToStore(callback) {
  listeners.add(callback);
  const handleStorageChange = (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      callback(JSON.parse(e.newValue));
    }
  };
  window.addEventListener('storage', handleStorageChange);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', handleStorageChange);
  };
}

// Admin Authentication Check against stored admin users
export function validateAdminLogin(username, password) {
  const state = getStoreState();
  const foundAdmin = state.adminUsers.find(
    a => a.username.trim().toLowerCase() === username.trim().toLowerCase() && a.password === password
  );
  return foundAdmin || null;
}

// Add New Admin Account
export function addAdminUser({ name, username, password, role }) {
  const state = getStoreState();
  const usernameLower = username.trim().toLowerCase();
  
  const existing = state.adminUsers.find(a => a.username.toLowerCase() === usernameLower);
  if (existing) {
    throw new Error(`Admin username "${username}" already exists.`);
  }

  const newAdmin = {
    id: 'admin_' + Date.now(),
    name: name.trim(),
    username: username.trim(),
    password,
    role: role || 'Proctor Admin',
    createdAt: new Date().toLocaleDateString()
  };

  state.adminUsers.unshift(newAdmin);
  state.logs.unshift({
    id: 'log_' + Date.now(),
    timestamp: new Date().toLocaleTimeString(),
    type: 'info',
    message: `New Admin Account Created: ${newAdmin.name} (@${newAdmin.username}) [Role: ${newAdmin.role}]`
  });

  saveStoreState(state);
  return newAdmin;
}

// Delete Admin Account
export function deleteAdminUser(adminId) {
  const state = getStoreState();
  const target = state.adminUsers.find(a => a.id === adminId);
  if (target && target.username === 'admin') {
    throw new Error('Default Master Super Admin cannot be deleted.');
  }

  state.adminUsers = state.adminUsers.filter(a => a.id !== adminId);
  state.logs.unshift({
    id: 'log_' + Date.now(),
    timestamp: new Date().toLocaleTimeString(),
    type: 'warning',
    message: `Admin Account Revoked/Deleted: ${target?.name} (@${target?.username})`
  });

  saveStoreState(state);
}

// Student Registration Action
export function addStudentRegistration({ name, phone, board, className, accessCode, examPaperId, webcamSnapshot, deviceInfo }) {
  const state = getStoreState();
  const phoneFormatted = phone.startsWith('+91') ? phone : `+91 ${phone}`;
  const existingIndex = state.students.findIndex(s => s.phone === phoneFormatted);
  
  const studentData = {
    id: existingIndex >= 0 ? state.students[existingIndex].id : 'std_' + Date.now(),
    name,
    phone: phoneFormatted,
    board: board || 'ICSE',
    className: className || 'Class 10',
    accessCode: accessCode || '',
    examPaperId: examPaperId || 'paper_icse_10_phy',
    rollNo: `PA-${board.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    webcamSnapshot: webcamSnapshot || '',
    liveWebcamFrame: webcamSnapshot || '',
    status: 'pending',
    currentQuestionIndex: 0,
    answers: {},
    tabSwitches: 0,
    score: 0,
    submitted: false,
    deviceInfo: deviceInfo || 'Chrome Desktop',
    registeredAt: new Date().toLocaleTimeString()
  };

  if (existingIndex >= 0) {
    state.students[existingIndex] = { ...state.students[existingIndex], ...studentData };
  } else {
    state.students.unshift(studentData);
  }

  state.logs.unshift({
    id: 'log_' + Date.now(),
    timestamp: new Date().toLocaleTimeString(),
    type: 'info',
    message: `${name} (${phoneFormatted}) registered for ${board} ${className} [Code: ${accessCode}]. Pending Admin approval.`
  });

  saveStoreState(state);
  return studentData;
}

export function updateStudentApproval(studentId, status) {
  const state = getStoreState();
  const student = state.students.find(s => s.id === studentId || s.phone === studentId);
  if (student) {
    student.status = status;
    state.logs.unshift({
      id: 'log_' + Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      type: status === 'approved' ? 'success' : 'danger',
      message: `⚡ Admin ${status.toUpperCase()} entry for ${student.name} (${student.phone}) [${student.board} ${student.className}].`
    });
    saveStoreState(state);
  }
}

export function updateLiveCameraFrame(studentId, frameDataUrl) {
  if (!frameDataUrl) return;
  const state = getStoreState();
  const student = state.students.find(s => s.id === studentId || s.phone === studentId);
  if (student) {
    student.liveWebcamFrame = frameDataUrl;
    if (!student.webcamSnapshot) {
      student.webcamSnapshot = frameDataUrl;
    }
    saveStoreState(state);
  }
}

export function recordQuestionAnswer(studentId, questionId, optionOrData, questionIndex, isCorrect, marksGained) {
  const state = getStoreState();
  const student = state.students.find(s => s.id === studentId || s.phone === studentId);
  if (student) {
    student.answers = { ...student.answers, [questionId]: optionOrData };
    student.currentQuestionIndex = Math.max(student.currentQuestionIndex, questionIndex);
    
    let answerText = typeof optionOrData === 'string' ? `Option ${optionOrData.toUpperCase()}` : 'Handwritten Answer Sheet Uploaded';
    state.logs.unshift({
      id: 'log_' + Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      type: 'answer',
      message: `${student.name} (${student.phone}) answered Q#${questionIndex + 1}: ${answerText}`
    });
    saveStoreState(state);
  }
}

export function recordTabSwitch(studentId) {
  const state = getStoreState();
  const student = state.students.find(s => s.id === studentId || s.phone === studentId);
  if (student) {
    student.tabSwitches = (student.tabSwitches || 0) + 1;
    state.logs.unshift({
      id: 'log_' + Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      type: 'warning',
      message: `⚠️ SECURITY ALERT: ${student.name} switched browser tab! (Warning #${student.tabSwitches})`
    });
    saveStoreState(state);
  }
}

export function submitFinalExam(studentId, finalScore) {
  const state = getStoreState();
  const student = state.students.find(s => s.id === studentId || s.phone === studentId);
  if (student) {
    student.submitted = true;
    student.score = finalScore;
    student.completedAt = new Date().toLocaleTimeString();
    state.logs.unshift({
      id: 'log_' + Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      type: 'success',
      message: `🎉 ${student.name} finished & submitted exam. Score: ${finalScore} pts`
    });
    saveStoreState(state);
  }
}

export function createNewExamPaper(paperData) {
  const state = getStoreState();
  const newPaper = {
    id: 'paper_' + Date.now(),
    title: paperData.title,
    board: paperData.board || 'ICSE',
    className: paperData.className || 'Class 10',
    subject: paperData.subject || 'General',
    accessCode: (paperData.accessCode || `CODE-${Math.floor(100 + Math.random() * 900)}`).toUpperCase(),
    durationMinutes: Number(paperData.durationMinutes) || 30,
    questions: paperData.questions || []
  };

  state.examPapers.unshift(newPaper);
  state.logs.unshift({
    id: 'log_' + Date.now(),
    timestamp: new Date().toLocaleTimeString(),
    type: 'info',
    message: `Admin created new test paper: "${newPaper.title}" [Passcode: ${newPaper.accessCode}]`
  });

  saveStoreState(state);
  return newPaper;
}

export function resetAllData() {
  localStorage.removeItem(STORAGE_KEY);
  saveStoreState(initialState);
}
