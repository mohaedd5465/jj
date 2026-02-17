import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, User, Lock, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

const LoginPage = () => {
    const { login, register, t } = useApp();
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: '',
        name: ''
    });
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        if (!formData.username || !formData.password) {
            setError('يرجى إدخال اسم المستخدم وكلمة المرور');
            return;
        }

        if (!isLogin) {
            if (formData.password !== formData.confirmPassword) {
                setError('كلمات المرور غير متطابقة');
                return;
            }
            if (!formData.name) {
                setError('يرجى إدخال الاسم');
                return;
            }
        }

        let result;
        if (isLogin) {
            result = await login(formData.username, formData.password);
        } else {
            result = await register(formData.username, formData.password, formData.name);
        }

        if (result.success) {
            if (!isLogin) {
                setSuccessMsg('تم إنشاء الحساب بنجاح! جاري تحويلك...');
            }
            setTimeout(() => {
                if (result.user.role === 'admin') {
                    navigate('/admin');
                } else {
                    navigate('/dashboard');
                }
            }, 1000);
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-primary">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="container"
            >
                <div className="row justify-content-center">
                    <div className="col-md-5">
                        <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="card-body p-5">
                                <div className="text-center mb-4">
                                    <div className="bg-primary-custom bg-opacity-10 rounded-circle d-inline-flex p-3 mb-3">
                                        <LogIn size={40} className="text-primary-custom" />
                                    </div>
                                    <h2 className="fw-bold mb-2">{isLogin ? t('login') : t('createAccount')}</h2>
                                    <p className="text-secondary">مرحباً بك في متتبع المهام الشهري</p>
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="alert alert-danger d-flex align-items-center gap-2 mb-4"
                                    >
                                        <AlertCircle size={20} />
                                        <span>{error}</span>
                                    </motion.div>
                                )}

                                {successMsg && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="alert alert-success d-flex align-items-center gap-2 mb-4"
                                    >
                                        <AlertCircle size={20} />
                                        <span>{successMsg}</span>
                                    </motion.div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    {!isLogin && (
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">الاسم</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="الاسم الكامل"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                required={!isLogin}
                                            />
                                        </div>
                                    )}

                                    <div className="mb-3">
                                        <label className="form-label fw-bold">
                                            <User size={18} className="me-2" />
                                            اسم المستخدم
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="أدخل اسم المستخدم"
                                            value={formData.username}
                                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-bold">
                                            <Lock size={18} className="me-2" />
                                            كلمة المرور
                                        </label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="أدخل كلمة المرور"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            required
                                        />
                                    </div>

                                    {!isLogin && (
                                        <div className="mb-4">
                                            <label className="form-label fw-bold">تأكيد كلمة المرور</label>
                                            <input
                                                type="password"
                                                className="form-control"
                                                placeholder="أعد إدخال كلمة المرور"
                                                value={formData.confirmPassword}
                                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                                required={!isLogin}
                                            />
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        className="btn btn-primary-custom btn-lg w-100 d-flex align-items-center justify-content-center gap-2 mb-3"
                                    >
                                        <LogIn size={20} />
                                        {isLogin ? t('login') : 'إنشاء حساب'}
                                    </button>

                                    <div className="text-center">
                                        <button
                                            type="button"
                                            className="btn btn-link text-decoration-none"
                                            onClick={() => {
                                                setIsLogin(!isLogin);
                                                setError('');
                                                setSuccessMsg('');
                                                setFormData({ username: '', password: '', confirmPassword: '', name: '' });
                                            }}
                                        >
                                            {isLogin ? t('noAccount') : 'لديك حساب بالفعل؟ تسجيل الدخول'}
                                        </button>
                                    </div>
                                </form>

                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
