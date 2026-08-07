export const SAMPLE_QUESTIONS = [
  {
    id: 'q1',
    subject: 'Mathematics',
    type: 'mcq', // 'mcq' | 'paper'
    question: 'What is the value of ∫ (0 to π/2) sin³(x) dx?',
    options: [
      { id: 'a', text: '1/3' },
      { id: 'b', text: '2/3' },
      { id: 'c', text: '3/4' },
      { id: 'd', text: '1/2' }
    ],
    correctOptionId: 'b',
    marks: 4,
    negativeMarks: 1,
    explanation: 'Using Wallis formula or ∫(1 - cos²x)d(-cosx) = [ -cosx + cos³x/3 ] from 0 to π/2 = 2/3.'
  },
  {
    id: 'q2',
    subject: 'Physics (Handwritten Paper Solution)',
    type: 'paper',
    question: 'Derive Maxwell’s Four Field Equations from fundamental laws of electrodynamics. Write step-by-step derivation on paper with neat diagrams and upload a photo of your paper solution sheet.',
    options: [],
    marks: 10,
    negativeMarks: 0,
    explanation: 'Student must write complete derivation on paper sheet and upload photo or type detailed proof in system.'
  },
  {
    id: 'q3',
    subject: 'Mathematics',
    type: 'mcq',
    question: 'If A and B are square matrices of order 3 such that |A| = 4 and |B| = -2, then what is |2AB| equal to?',
    options: [
      { id: 'a', text: '-64' },
      { id: 'b', text: '-16' },
      { id: 'c', text: '64' },
      { id: 'd', text: '-32' }
    ],
    correctOptionId: 'a',
    marks: 4,
    negativeMarks: 1,
    explanation: '|kAB| = kⁿ |A| |B| where n = 3, so 2³ * 4 * (-2) = -64.'
  },
  {
    id: 'q4',
    subject: 'Chemistry (Handwritten Paper Solution)',
    type: 'paper',
    question: 'Explain the mechanism of SN1 vs SN2 nucleophilic substitution reactions with stereochemical energy profile diagrams. Solve on paper and upload photo of your answer paper.',
    options: [],
    marks: 10,
    negativeMarks: 0,
    explanation: 'Handwritten paper upload question for stereochemistry mechanisms.'
  },
  {
    id: 'q5',
    subject: 'General Aptitude',
    type: 'mcq',
    question: 'Complete the series: 3, 7, 16, 35, 74, ?',
    options: [
      { id: 'a', text: '148' },
      { id: 'b', text: '153' },
      { id: 'c', text: '149' },
      { id: 'd', text: '160' }
    ],
    correctOptionId: 'b',
    marks: 4,
    negativeMarks: 1,
    explanation: 'Pattern: x * 2 + 1, x * 2 + 2, x * 2 + 3, x * 2 + 4, x * 2 + 5. So 74 * 2 + 5 = 153.'
  }
];
