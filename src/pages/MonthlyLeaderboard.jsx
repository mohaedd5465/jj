import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { Trophy, Medal, TrendingUp, TrendingDown, Award, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

const MonthlyLeaderboard = () => {
    const { t, currentUser } = useApp();
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [weekCount, setWeekCount] = useState(0);
    const [month, setMonth] = useState('');

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/leaderboard/monthly');
            const data = await res.json();
            if (data.success) {
                setLeaderboard(data.leaderboard);
                setWeekCount(data.weekCount);
                setMonth(data.month);
            }
        } catch (err) {
            console.error('Error fetching leaderboard:', err);
        } finally {
            setLoading(false);
        }
    };

    const getRankIcon = (rank) => {
        if (rank === 1) return <Trophy className="text-warning" size={24} />;
        if (rank === 2) return <Medal className="text-secondary" size={24} />;
        if (rank === 3) return <Award className="text-danger" size={24} />;
        return <span className="fw-bold text-secondary">#{rank}</span>;
    };

    const getRankClass = (rank) => {
        if (rank === 1) return 'bg-warning bg-opacity-10 border-warning';
        if (rank === 2) return 'bg-secondary bg-opacity-10 border-secondary';
        if (rank === 3) return 'bg-danger bg-opacity-10 border-danger';
        return '';
    };

    const getMotivationalMessage = (rank, total) => {
        if (rank === 1) return '🏆 بطل الشهر! أداء استثنائي!';
        if (rank === 2) return '🥈 ممتاز! أنت قريب من القمة!';
        if (rank === 3) return '🥉 أداء رائع! استمر هكذا!';
        if (rank <= total / 2) return '💪 أداء جيد! حافظ على تقدمك!';
        if (rank > total - 3) return '⚠️ يجب التحسين في الشهر القادم!';
        return '📈 يمكنك تحقيق المزيد!';
    };

    if (loading) {
        return (
            <Layout title="النتائج الشهرية">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary-custom" role="status">
                        <span className="visually-hidden">جاري التحميل...</span>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="النتائج الشهرية">
            <div className="row justify-content-center">
                <div className="col-md-10">
                    <div className="custom-card mb-4">
                        <div className="text-center">
                            <Trophy size={48} className="text-warning mb-3" />
                            <h3 className="fw-bold">النتائج الشهرية</h3>
                            <div className="d-flex justify-content-center align-items-center gap-2 text-secondary">
                                <Calendar size={18} />
                                <p className="m-0">{month}</p>
                            </div>
                            <p className="text-secondary mt-2">
                                عدد الأسابيع: {weekCount}
                            </p>
                        </div>
                    </div>

                    {leaderboard.length === 0 ? (
                        <div className="text-center py-5 text-secondary">
                            <p>لا توجد نتائج متاحة حالياً</p>
                        </div>
                    ) : (
                        <div className="row g-3">
                            {leaderboard.map((user, index) => {
                                const rank = index + 1;
                                const isCurrentUser = currentUser && user.id === currentUser.id;
                                const isTop3 = rank <= 3;
                                const isBottom3 = rank > leaderboard.length - 3;

                                return (
                                    <motion.div
                                        key={user.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="col-12"
                                    >
                                        <div className={`card border-2 ${getRankClass(rank)} ${isCurrentUser ? 'border-primary-custom shadow' : 'border'}`}>
                                            <div className="card-body p-3">
                                                <div className="d-flex align-items-center justify-content-between">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div className="d-flex align-items-center justify-content-center" style={{ width: '50px' }}>
                                                            {getRankIcon(rank)}
                                                        </div>
                                                        <div>
                                                            <div className="d-flex justify-content-between align-items-center mb-1">
                                                                <h6 className="m-0 fw-bold">
                                                                    {user.name}
                                                                    {user.role === 'admin' && <span className="badge bg-danger ms-2" style={{ fontSize: '10px' }}>أدمن</span>}
                                                                    {isCurrentUser && <span className="badge bg-primary-custom ms-2" style={{ fontSize: '10px' }}>أنت</span>}
                                                                </h6>
                                                                <span className="text-primary-custom fw-bold">{user.score} نقطة</span>
                                                            </div>
                                                            <div className="d-flex gap-2 mb-2 small text-secondary">
                                                                <span>{user.points} من المهام</span>
                                                                {user.bonus > 0 && <span className="text-success">+{user.bonus} مكافأة</span>}
                                                            </div>
                                                            <div className="progress-custom">
                                                                <div className="progress-bar-custom" style={{ width: `${user.percentage}%` }}></div>
                                                            </div>
                                                            <div className="d-flex justify-content-between mt-1 small text-secondary">
                                                                <span>{user.percentage}% {t('completed')}</span>
                                                                <span>{user.completedTasks}/{user.totalTasks} {t('tasks')}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="text-end">
                                                        <div className="d-flex align-items-center gap-3">
                                                            <div>
                                                                <div className="text-secondary small">المهام المكتملة</div>
                                                                <div className="fw-bold">{user.completedTasks} / {user.totalTasks}</div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className={`display-6 fw-bold ${isTop3 ? 'text-success' : isBottom3 ? 'text-danger' : 'text-primary-custom'}`}>
                                                                    {user.percentage}%
                                                                </div>
                                                                {isTop3 && <TrendingUp className="text-success" size={20} />}
                                                                {isBottom3 && <TrendingDown className="text-danger" size={20} />}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {isCurrentUser && (
                                                    <div className={`alert ${isTop3 ? 'alert-success' : isBottom3 ? 'alert-warning' : 'alert-info'} mt-3 mb-0`}>
                                                        {getMotivationalMessage(rank, leaderboard.length)}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default MonthlyLeaderboard;
