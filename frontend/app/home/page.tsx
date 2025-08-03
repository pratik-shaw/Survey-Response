'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Clock, CheckCircle, ArrowRight } from 'lucide-react';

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
    question: "How do you currently communicate with your child's school?",
    options: ["Phone calls", "WhatsApp/SMS", "Email", "In-person visits"]
  },
  {
    id: 2,
    question: "What's your biggest challenge in tracking your child's academic progress?",
    options: ["Getting timely updates", "Understanding grades", "Homework tracking", "Teacher communication"]
  },
  {
    id: 3,
    question: "How often do you wish you could see real-time updates about your child?",
    options: ["Daily", "Weekly", "During exams only", "Not important to me"]
  },
  {
    id: 4,
    question: "Would you use a mobile app to stay connected with your child's school?",
    options: ["Definitely yes", "Probably yes", "Maybe", "Prefer current methods"]
  },
  {
    id: 5,
    question: "What school information is most important to you?",
    options: ["Attendance & grades", "Homework & assignments", "School announcements", "Fee payments"]
  },
  {
    id: 6,
    question: "How satisfied are you with current parent-school communication?",
    options: ["Very satisfied", "Somewhat satisfied", "Needs improvement", "Very unsatisfied"]
  },
  {
    id: 7,
    question: "Would you pay for a premium school communication app?",
    options: ["Yes, if it saves time", "Yes, if reasonably priced", "Only if free", "No, not interested"]
  },
  {
    id: 8,
    question: "What device do you primarily use for school-related tasks?",
    options: ["Smartphone", "Tablet", "Laptop/Computer", "I don't use technology"]
  },
  {
    id: 9,
    question: "How likely are you to recommend this solution to other parents?",
    options: ["Very likely", "Somewhat likely", "Not sure", "Unlikely"]
  },
  {
    id: 10,
    question: "What would motivate you most to try this school management system?",
    options: ["Free trial period", "Recommendation from school", "Other parents' reviews", "Demo from school"]
  }
];

export default function ParentSurvey() {
  const [videoStarted, setVideoStarted] = useState(false);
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
  const [timeLeft, setTimeLeft] = useState(30);
  const [videoProgress, setVideoProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Backend URL - Update this to your deployed backend URL
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

  // Video timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (videoStarted && !videoCompleted && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setVideoCompleted(true);
            return 0;
          }
          return prev - 1;
        });
        setVideoProgress((30 - timeLeft) / 30 * 100);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [videoStarted, videoCompleted, timeLeft]);

  const handleVideoStart = () => {
    setVideoStarted(true);
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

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
      alert('Please fill in all fields to submit your responses.');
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
        setSubmitError(result.error || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting responses:', error);
      setSubmitError('Please check your internet connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };



  const resetQuiz = () => {
    setVideoStarted(false);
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
    setTimeLeft(30);
    setVideoProgress(0);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full text-center">
          <div className="text-4xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Thank You!
          </h2>
          <p className="text-gray-600 mb-6 text-sm leading-relaxed">
            Your responses have been submitted successfully! Our team will contact you within 24 hours with a personalized demo for your school.
          </p>
          <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-4 mb-6">
            <div className="text-2xl mb-1">✨</div>
            <p className="text-green-800 font-bold text-sm">
              You qualify for a 30-day trial!
            </p>
          </div>
          <button
            onClick={resetQuiz}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-semibold text-sm w-full"
          >
            Help Another Parent 🤝
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Mobile-optimized container */}
      <div className="max-w-md mx-auto min-h-screen bg-white relative shadow-xl">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white p-4 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative z-10">
            <h1 className="text-2xl font-bold mb-1">SchoolConnect</h1>
            <p className="text-blue-100 text-sm font-medium">Smart Parent-School Communication</p>
          </div>
        </div>

        {/* Student Information Modal */}
        {showStudentForm && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">📝</div>
                <h2 className="text-xl font-bold text-gray-800 mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Submit Your Response
                </h2>
                <p className="text-gray-600 text-sm">
                  Help us understand your needs better
                </p>
              </div>
              
              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl mb-4 text-xs">
                  {submitError}
                </div>
              )}
              
              <div className="space-y-3">
                <input
                  type="text"
                  value={studentData.parentName}
                  onChange={(e) => setStudentData({...studentData, parentName: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Your name"
                  disabled={isSubmitting}
                />
                
                <input
                  type="text"
                  value={studentData.studentName}
                  onChange={(e) => setStudentData({...studentData, studentName: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Your child's name"
                  disabled={isSubmitting}
                />
                
                <input
                  type="text"
                  value={studentData.schoolName}
                  onChange={(e) => setStudentData({...studentData, schoolName: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="School name"
                  disabled={isSubmitting}
                />
                
                <input
                  type="text"
                  value={studentData.className}
                  onChange={(e) => setStudentData({...studentData, className: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Class/Grade (e.g., Grade 5)"
                  disabled={isSubmitting}
                />
              </div>
              
              <button
                onClick={handleStudentDataSubmit}
                disabled={isSubmitting}
                className={`w-full mt-6 px-6 py-3 rounded-xl font-semibold text-sm ${
                  isSubmitting
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-blue-500 text-white hover:from-green-600 hover:to-blue-600 shadow-lg'
                }`}
              >
                {isSubmitting ? 'Submitting...' : '✨ Submit Response'}
              </button>
            </div>
          </div>
        )}

        {!videoStarted ? (
          // Video Landing Screen
          <div className="p-6">
            <div className="text-center mb-8">
              <div className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 text-white px-4 py-2 rounded-full inline-block text-sm font-bold mb-4 shadow-md">
                ⚡ 30-Second Demo
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3 leading-tight">
                See How Easy School Communication Can Be
              </h2>
              <p className="text-gray-600 mb-6 text-sm leading-relaxed">
                Watch real parents discover how SchoolConnect saves them hours every week
              </p>
            </div>

            {/* Video Preview */}
            <div className="relative aspect-video bg-gradient-to-br from-blue-900 to-indigo-900 rounded-2xl overflow-hidden mb-6 shadow-lg">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                poster="/api/placeholder/400/225"
                muted
                preload="metadata"
              >
                <source src="/sample-video.mp4" type="video/mp4" />
              </video>
              
              {/* Play Button */}
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40">
                <button
                  onClick={handleVideoStart}
                  className="bg-white bg-opacity-95 hover:bg-opacity-100 text-blue-600 rounded-full p-4 transition-all transform hover:scale-110 shadow-lg"
                >
                  <Play className="w-8 h-8 ml-1" fill="currentColor" />
                </button>
              </div>
              
              {/* Timer Badge */}
              <div className="absolute top-3 right-3 bg-white bg-opacity-95 text-gray-800 px-3 py-1 rounded-full text-sm font-bold flex items-center shadow-md">
                <Clock className="w-3 h-3 mr-1" />
                0:30
              </div>
            </div>

            <button
              onClick={handleVideoStart}
              className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 transition-all shadow-lg"
            >
              ▶️ Watch Demo & Share Your Opinion
            </button>
          </div>
        ) : !videoCompleted ? (
          // Video Playing Screen
          <div className="p-6">
            <div className="text-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Watch & Discover</h3>
              <p className="text-gray-600 text-sm">See how SchoolConnect transforms parent-school communication</p>
            </div>

            <div className="relative aspect-video bg-black rounded-2xl overflow-hidden mb-4 shadow-lg">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                autoPlay
                muted
                onEnded={handleVideoEnd}
              >
                <source src="/sample-video.mp4" type="video/mp4" />
              </video>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-gray-700">Progress</span>
                <span className="text-sm text-blue-600 font-bold bg-blue-50 px-2 py-1 rounded-full">{timeLeft}s remaining</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 h-3 rounded-full transition-all duration-1000"
                  style={{ width: `${videoProgress}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
              <p className="text-blue-800 text-center text-sm font-semibold">
                🎯 Great! You&rsquo;ll get questions about what you just saw
              </p>
            </div>
          </div>
        ) : (
          // Questions Screen
          <div className="p-6">
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-xl font-bold text-gray-800">
                  Question {currentQuestion + 1}/{questions.length}
                </h2>
                <div className="text-xs text-gray-600 bg-gradient-to-r from-green-100 to-blue-100 px-3 py-1 rounded-full font-semibold">
                  {Math.round(((currentQuestion + 1) / questions.length) * 100)}% Complete
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div 
                  className="bg-gradient-to-r from-green-400 via-blue-500 to-purple-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 leading-tight">
                {questions[currentQuestion].question}
              </h3>

              <div className="space-y-3">
                {questions[currentQuestion].options.map((option, index) => (
                  <label
                    key={index}
                    className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      selectedOption === option
                        ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md'
                        : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50'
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
                    <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center transition-all ${
                      selectedOption === option
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedOption === option && (
                        <CheckCircle className="w-5 h-5 text-white" fill="currentColor" />
                      )}
                    </div>
                    <span className="text-gray-700 font-medium text-sm leading-tight flex-1">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              
              <button
                onClick={handleAnswerSubmit}
                disabled={!selectedOption}
                className={`flex-2 px-6 py-3 rounded-xl transition-all font-semibold text-sm flex items-center justify-center gap-2 ${
                  selectedOption
                    ? 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white hover:from-blue-600 hover:via-indigo-600 hover:to-purple-600 shadow-lg'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {currentQuestion === questions.length - 1 
                  ? <>📝 Submit Responses</> 
                  : <>Next <ArrowRight className="w-4 h-4" /></>
                }
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}