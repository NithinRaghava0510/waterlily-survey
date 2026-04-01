import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from '../api'

export default function Login(){
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async () => {
        if (!email|| !password) return setError('Please fill in all fields');
        setLoading(true);
        setError('');

        try{
            const res = await api.post('/auth/login', {email, password});
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('email', res.data.email);
            navigate('/survey');
        } catch (e: any){
            setError(e.response?.data?.error || 'Login failed. Please try again.');
        } finally{
            setLoading(false);
        }
    };

    return (
        <div className = "min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex item-center justify-center px-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-indigo-700"> WaterLily</h1>
                    <p className="text-gray-500 mt-1">Sign in to continue</p>
                </div>
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 mb-4 text-sm">
                        {error}
                    </div>
                )}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                            type="email"
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            placeholder="you@example.com"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleLogin()}
                        />
                    </div>
                    <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                    type="password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleLogin()}
                />
                </div>
                <button
                    onClick={handleLogin}
                    disabled={loading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition"
                >
                    {loading ? 'Signing in...' : 'Sign In'}
                </button>
            </div>
            <p className="text-center text-sm text-gray-500 mt-6">
                Don't have an account?{' '}
                <Link to="/register" className="text-indigo-600 font-semibold hover:underline">
                    Register
                </Link>
            </p>
        </div>
    </div>
    )
}