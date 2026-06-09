import React, { useState } from 'react';
import { FaGoogle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { manualLogin, register } from '../services/api';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleGoogleLogin = () => {
        // Redirect to backend Google Auth
        window.location.href = 'http://localhost:5000/api/auth/google';
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError(''); // Clear error when user types
    };

    const handleManualAuth = async (e) => {
        e.preventDefault();
        
        if (!formData.email || !formData.password || (!isLogin && !formData.name)) {
            setError('Please fill in all fields');
            return;
        }

        setLoading(true);
        setError('');

        try {
            let response;
            if (isLogin) {
                response = await manualLogin(formData.email, formData.password);
            } else {
                response = await register(formData.name, formData.email, formData.password);
            }
            
            if (response.data.success) {
                // Store JWT token in localStorage
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                
                // Redirect to dashboard
                navigate('/dashboard');
            } else {
                setError(response.data.message || 'Authentication failed');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred during authentication');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="glass-card" style={{ padding: '2rem', maxWidth: '360px' }}>
                <div className="login-header" style={{ marginBottom: '1.25rem' }}>
                    <h1 style={{ fontSize: '1.8rem', marginBottom: '0.2rem' }}>SmartInventory</h1>
                    <p style={{ fontSize: '0.85rem' }}>{isLogin ? 'Sign in to your account' : 'Create your free account'}</p>
                </div>

                <div className="auth-form" style={{ gap: '0.75rem' }}>
                    <button
                        onClick={handleGoogleLogin}
                        className="btn btn-google"
                        style={{ height: '45px', fontSize: '0.9rem' }}
                    >
                        <FaGoogle style={{ marginRight: '0.75rem' }} />
                        Continue with Google
                    </button>

                    <div className="divider" style={{ margin: '0.75rem 0', fontSize: '0.8rem' }}>or</div>

                    <form onSubmit={handleManualAuth}>
                        {!isLogin && (
                            <input
                                type="text"
                                name="name"
                                className="form-control input-glass"
                                placeholder="Full name"
                                style={{ height: '42px', fontSize: '0.9rem' }}
                                value={formData.name}
                                onChange={handleInputChange}
                                disabled={loading}
                            />
                        )}

                        <input
                            type="email"
                            name="email"
                            className="form-control input-glass"
                            placeholder="Email address"
                            style={{ height: '42px', fontSize: '0.9rem', marginTop: isLogin ? '0' : '0.5rem' }}
                            value={formData.email}
                            onChange={handleInputChange}
                            disabled={loading}
                        />

                        <input
                            type="password"
                            name="password"
                            className="form-control input-glass"
                            placeholder="Password"
                            style={{ height: '42px', fontSize: '0.9rem', marginTop: '0.5rem' }}
                            value={formData.password}
                            onChange={handleInputChange}
                            disabled={loading}
                        />

                        {error && (
                            <div style={{ 
                                color: '#ef4444', 
                                fontSize: '0.8rem', 
                                marginTop: '0.5rem',
                                textAlign: 'center'
                            }}>
                                {error}
                            </div>
                        )}

                        <button 
                            type="submit"
                            className="btn btn-primary" 
                            style={{ 
                                width: '100%', 
                                height: '45px', 
                                marginTop: '0.5rem',
                                opacity: loading ? 0.7 : 1,
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                            disabled={loading}
                        >
                            {loading ? (isLogin ? 'Signing In...' : 'Creating Account...') : (isLogin ? 'Sign In' : 'Sign Up')}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: '1rem', color: '#94a3b8', fontSize: '0.8rem' }}>
                        {isLogin ? "Need an account?" : "Already a member?"}
                        <span
                            onClick={() => setIsLogin(!isLogin)}
                            style={{ color: 'var(--secondary-color)', cursor: 'pointer', marginLeft: '0.4rem', fontWeight: '600' }}
                        >
                            {isLogin ? 'Sign Up' : 'Login'}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
