'use client';

import { useState, useRef } from 'react';

interface Question {
  id: number;
  question: string;
  options: string[];
}

interface Answer {
  questionId: number;
  question: string;
  selectedOption: string;
}

interface StudentData {
  studentName: string;
  parentName: string;
  schoolName: string;
  className: string;
}

const questions: Question[] = [
  {
    id: 1,
    question: "What was the main topic discussed in the video?",
    options: ["Technology", "Business", "Education", "Health"]
  },
  {
    id: 2,
    question: "How would you rate the content quality?",
    options: ["Excellent", "Good", "Average", "Poor"]
  },
  {
    id: 3,
    question: "What did you find most interesting about the presentation?",
    options: ["Visual effects", "Speaker's delivery", "Content depth", "Examples used"]
  },
  {
    id: 4,
    question: "Would you recommend this video to others?",
    options: ["Definitely yes", "Probably yes", "Probably no", "Definitely no"]
  },
  {
    id: 5,
    question: "How well did the presenter explain the concepts?",
    options: ["Very clear", "Mostly clear", "Somewhat unclear", "Very unclear"]
  },
  {
    id: 6,
    question: "What is your experience level with this topic?",
    options: ["Expert", "Intermediate", "Beginner", "No prior knowledge"]
  },
  {
    id: 7,
    question: "How long was the video content?",
    options: ["Too long", "Just right", "Too short", "Perfect length"]
  },
  {
    id: 8,
    question: "How relevant is this content to your interests?",
    options: ["Very relevant", "Somewhat relevant", "Not very relevant", "Not relevant at all"]
  },
  {
    id: 9,
    question: "Would you watch similar content in the future?",
    options: ["Definitely", "Probably", "Maybe", "Unlikely"]
  },
  {
    id: 10,
    question: "Overall satisfaction with the video?",
    options: ["Very satisfied", "Satisfied", "Neutral", "Dissatisfied"]
  }
];

export default function VideoAssessment() {
  const [videoCompleted, setVideoCompleted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selectedOption, setSelectedOption] = useState('');
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [studentData, setStudentData] = useState<StudentData>({
    studentName: '',
    parentName: '',
    schoolName: '',
    className: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  // Backend URL - Update this to your deployed backend URL
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

  const handleVideoEnd = () => {
    setVideoCompleted(true);
  };

  const handleAnswerSubmit = () => {
    if (selectedOption) {
      const newAnswer: Answer = {
        questionId: questions[currentQuestion].id,
        question: questions[currentQuestion].question,
        selectedOption: selectedOption
      };

      const updatedAnswers = [...answers, newAnswer];
      setAnswers(updatedAnswers);
      setSelectedOption('');

      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        setShowStudentForm(true);
      }
    }
  };

  const handleStudentDataSubmit = () => {
    const { studentName, parentName, schoolName, className } = studentData;
    
    if (studentName.trim() && parentName.trim() && schoolName.trim() && className.trim()) {
      handleFinalSubmit();
    } else {
      alert('Please fill in all student information fields.');
    }
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      const submissionData = {
        studentData: studentData,
        responses: answers,
        timestamp: new Date().toISOString(),
        sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      const response = await fetch(`${BACKEND_URL}/api/submit-assessment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      const result = await response.json();

      if (response.ok) {
        setIsComplete(true);
        setShowStudentForm(false);
      } else {
        console.error('Failed to submit responses:', result.error);
        setSubmitError(result.error || 'Failed to submit responses. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting responses:', error);
      setSubmitError('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    setSelectedOption(''); // Clear selection when skipping
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowStudentForm(true);
    }
  };

  const resetQuiz = () => {
    setVideoCompleted(false);
    setCurrentQuestion(0);
    setAnswers([]);
    setSelectedOption('');
    setShowStudentForm(false);
    setStudentData({
      studentName: '',
      parentName: '',
      schoolName: '',
      className: ''
    });
    setIsComplete(false);
    setSubmitError('');
    setIsSubmitting(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-green-500 text-6xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Assessment Complete!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for completing the video learning assessment. Your responses have been submitted successfully and sent via email.
          </p>
          <button
            onClick={resetQuiz}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
          >
            Start New Assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          Video Learning Assessment
        </h1>

        {/* Student Information Modal */}
        {showStudentForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                Student Information
              </h2>
              <p className="text-gray-600 mb-6 text-center">
                Please provide your details to complete the assessment.
              </p>
              
              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  <p className="text-sm">{submitError}</p>
                </div>
              )}
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    value={studentData.studentName}
                    onChange={(e) => setStudentData({...studentData, studentName: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter student name"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Parent/Guardian Name *
                  </label>
                  <input
                    type="text"
                    value={studentData.parentName}
                    onChange={(e) => setStudentData({...studentData, parentName: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter parent/guardian name"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    School Name *
                  </label>
                  <input
                    type="text"
                    value={studentData.schoolName}
                    onChange={(e) => setStudentData({...studentData, schoolName: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter school name"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Class/Grade *
                  </label>
                  <input
                    type="text"
                    value={studentData.className}
                    onChange={(e) => setStudentData({...studentData, className: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter class (e.g., Grade 5, Class 10)"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowStudentForm(false)}
                  className="flex-1 px-4 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleStudentDataSubmit}
                  disabled={isSubmitting}
                  className={`flex-1 px-4 py-3 rounded-lg transition-colors font-medium ${
                    isSubmitting
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
                </button>
              </div>
            </div>
          </div>
        )}

        {!videoCompleted ? (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Watch the Learning Video
            </h2>
            <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4">
              <video
                ref={videoRef}
                className="w-full h-full"
                controls
                onEnded={handleVideoEnd}
              >
                <source src="/sample-video.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 text-center font-medium">
                📹 Please watch the complete video to proceed with the assessment questions.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-gray-800">
                  Question {currentQuestion + 1} of {questions.length}
                </h2>
                <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  Progress: {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                <div 
                  className="bg-blue-500 h-3 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-medium text-gray-800 mb-6">
                {questions[currentQuestion].question}
              </h3>

              <div className="space-y-3">
                {questions[currentQuestion].options.map((option, index) => (
                  <label
                    key={index}
                    className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all hover:bg-gray-50 ${
                      selectedOption === option
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="question"
                      value={option}
                      checked={selectedOption === option}
                      onChange={(e) => setSelectedOption(e.target.value)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${
                      selectedOption === option
                        ? 'border-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedOption === option && (
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                      )}
                    </div>
                    <span className="text-gray-700 font-medium">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={handleSkip}
                className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Skip Question
              </button>
              
              <button
                onClick={handleAnswerSubmit}
                disabled={!selectedOption}
                className={`px-6 py-3 rounded-lg transition-colors font-medium ${
                  selectedOption
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {currentQuestion === questions.length - 1 
                  ? 'Complete Assessment' 
                  : 'Next Question'
                }
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}