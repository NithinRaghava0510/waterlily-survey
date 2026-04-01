import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from '../api'

interface Question {
    id: number;
    title: string;
    description: string;
    type: string;
}

export default function Survey() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const[answers, setAnswers] = useState<Record<number, string>>({});
    const [submitted, setSubmitted] = useState(false);
    const [reviewData, setReviewData] = useState<any[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const email = localStorage.getItem('email');

    useEffect(() => {
        api.get('/survey/questions')
            .then(r=> setQuestions(r.data))
            .catch(()=> navigate('/'));
    }, []);

    const question = questions[currentIndex];
    const isLast = currentIndex === questions.length - 1;
    const progress = questions.length ? ((currentIndex + 1)/ questions.length) * 100 : 0;
    const currentAnswer = question ? answers[question.id] || '' : '';

    const handleNext = () => {
        if (!currentAnswer.trim()) return setError('Please answer this question to continue');
        setError('');
        setCurrentIndex( i => i+1)
    };

    const handleBack = () => {
        setError('');
        setCurrentIndex( i => i-1);
    }

    const handleSubmit = async () => {
        if(!currentAnswer.trim()) return setError('Please answer this question before submitting');
        setError('');
        setLoading(true);
        try{
            const responses = Object.entries(answers).map(([qid, answer]) => ({
                question_id: parseInt(qid),
                answer
            }));
            await api.post('/survey/responses', {responses});
            const review = await api.get('/survey/responses/me');
            setReviewData(review.data);
            setSubmitted(true);
        }catch{
            setError('Failed to submit. Please try again.');
        }finally{
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.clear();
        navigate('/');
    };

    if(!questions.length){
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                <p className="text-gray-500 text-lg">Loading survey...</p>
            </div>
        );
    }

    if (submitted) {
        return(
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-10">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 text-center">
                        <div className="text-6xl mb-4">🎉</div>
                        <h1 className="text-2xl font-bold text-indigo-700">Survey Submitted!</h1>
                        <p className="text-gray-500 mt-2">Thank you, {email}. Here are your responses:</p>
                    </div>
                    <div className="space-y-4">
                        {reviewData.map((item, i) => (
                            <div key={i} className="bg-white rounded-xl shadow p-6">
                                <p className="text-xs text-indigo-500 font-semibold uppercase tracking-wide mb-1">
                                    Question {i + 1}
                                </p>
                                <p className="font-semibold text-gray-800">{item.title}</p>
                                <p className="text-gray-400 text-sm mb-3">{item.description}</p>
                                <p className="text-gray-700 bg-indigo-50 rounded-lg px-4 py-2">{item.answer}</p>
                            </div>
                        ))}
                    </div>
                    <button
                        onClick={logout}
                        className="mt-8 w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-xl transition"
                    >
                        Sign Out
                    </button>
                    </div>
                </div>
        );
    }

    return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <span className="text-indigo-700 font-bold text-lg">Waterlily Survey</span>
          <button onClick={logout} className="text-sm text-gray-400 hover:text-gray-600">Sign out</button>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Question {currentIndex + 1} of {questions.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-2">{question.title}</h2>
          <p className="text-gray-500 text-sm">{question.description}</p>
        </div>

        {/* Input */}
        {question.type === 'textarea' ? (
          <textarea
            rows={4}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            placeholder="Type your answer here..."
            value={currentAnswer}
            onChange={e => setAnswers(prev => ({ ...prev, [question.id]: e.target.value }))}
          />
        ) : (
          <input
            type={question.type === 'number' ? 'number' : 'text'}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            placeholder="Type your answer here..."
            value={currentAnswer}
            onChange={e => setAnswers(prev => ({ ...prev, [question.id]: e.target.value }))}
          />
        )}

        {/* Error */}
        {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

        {/* Navigation */}
        <div className="flex gap-3 mt-6">
          {currentIndex > 0 && (
            <button
              onClick={handleBack}
              className="flex-1 border border-gray-300 text-gray-600 font-semibold py-3 rounded-xl hover:bg-gray-50 transition"
            >
              ← Back
            </button>
          )}
          {isLast ? (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition"
            >
              {loading ? 'Submitting...' : 'Submit Survey ✓'}
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition"
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}