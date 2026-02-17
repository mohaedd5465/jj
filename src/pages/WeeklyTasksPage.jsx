import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { ChevronDown, ChevronUp, Plus, Trash2, Edit, Clock, Calendar, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const WeeklyTasksPage = () => {
    const { t, isAdmin, currentUser } = useApp();
    const [weeks, setWeeks] = useState([]);
    const [openWeek, setOpenWeek] = useState(null);
    const [showExpired, setShowExpired] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        if (currentUser) {
            fetchWeeks();
        }
    }, [currentUser]);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchWeeks = () => {
        fetch(`${API_URL}/users/${currentUser.id}/tasks`)
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setWeeks(data.tasks);
                }
                setLoading(false);
            })
            .catch(() => setLoading(false));
    };

    const saveWeeks = (newWeeks) => {
        setWeeks(newWeeks);
        fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newWeeks)
        });
    };

    const toggleWeek = (id) => {
        setOpenWeek(openWeek === id ? null : id);
    };

    const handleTaskCheck = async (weekId, taskTitle, day, points) => {
        try {
            const response = await fetch(`${API_URL}/users/${currentUser.id}/tasks/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ weekId, taskTitle, day, points })
            });
            const data = await response.json();
            if (data.success) {
                // تحديث البيانات محلياً لتجنب إعادة التحميل كاملة
                fetchWeeks();
            }
        } catch (error) {
            console.error('Error toggling task:', error);
        }
    };

    const handleTaskDelete = (weekId, taskIndex) => {
        if (!window.confirm(t('deleteTaskConfirm'))) return;
        const newWeeks = [...weeks];
        const weekIndex = newWeeks.findIndex(w => w.id === weekId);
        if (weekIndex === -1) return;

        newWeeks[weekIndex].tasks.splice(taskIndex, 1);
        saveWeeks(newWeeks);
    };

    const handleDeleteWeek = (weekId) => {
        if (!window.confirm(t('deleteWeekConfirm'))) return;
        const newWeeks = weeks.filter(w => w.id !== weekId);
        saveWeeks(newWeeks);
    };

    const handleEditWeek = (week) => {
        navigate('/add-task', { state: { week } });
    };

    // فلترة الأسابيع حسب التاريخ
    const isWeekExpired = (week) => {
        if (!week.endDate) return false;
        return new Date(week.endDate) < new Date();
    };

    const activeWeeks = weeks.filter(w => !isWeekExpired(w));
    const expiredWeeks = weeks.filter(w => isWeekExpired(w));
    const displayWeeks = showExpired ? expiredWeeks : activeWeeks;

    // حساب الوقت المتبقي
    const getTimeRemaining = (endDate) => {
        if (!endDate) return null;
        const now = new Date();
        const end = new Date(endDate);
        const diff = end - now;

        if (diff < 0) return 'انتهى';

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

        if (days > 0) return `${days} يوم متبقي`;
        if (hours > 0) return `${hours} ساعة متبقية`;
        return 'أقل من ساعة';
    };

    // تجميع المهام حسب اليوم
    const groupTasksByDay = (tasks) => {
        const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
        const grouped = {};

        days.forEach(day => {
            grouped[day] = tasks.filter(t => t.day === day);
        });

        // المهام بدون يوم محدد
        grouped['غير محدد'] = tasks.filter(t => !t.day);

        return grouped;
    };

    if (!currentUser) return <div className="text-center py-5">يرجى تسجيل الدخول...</div>;
    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary-custom" role="status"></div></div>;

    return (
        <Layout title={t('weeklyTasks')}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex gap-2">
                    <button
                        className={`btn ${!showExpired ? 'btn-primary-custom' : 'btn-outline-secondary'}`}
                        onClick={() => setShowExpired(false)}
                    >
                        الأسابيع النشطة ({activeWeeks.length})
                    </button>
                    <button
                        className={`btn ${showExpired ? 'btn-primary-custom' : 'btn-outline-secondary'}`}
                        onClick={() => setShowExpired(true)}
                    >
                        الأسابيع المنتهية ({expiredWeeks.length})
                    </button>
                </div>

                <div className="d-flex gap-2">
                    <Link to="/leaderboard/weekly" className="btn btn-outline-primary d-flex align-items-center gap-2">
                        <Trophy size={18} /> عرض النتائج
                    </Link>
                    {isAdmin() && (
                        <Link to="/add-task" className="btn btn-primary-custom d-flex align-items-center gap-2">
                            <Plus size={18} /> {t('addWeek')}
                        </Link>
                    )}
                </div>
            </div>

            {displayWeeks.length === 0 && (
                <div className="text-center py-5 text-secondary">
                    <p>{showExpired ? 'لا توجد أسابيع منتهية' : t('noWeeks')}</p>
                </div>
            )}

            <div className="accordion" id="weeksAccordion">
                {displayWeeks.map((week, wIdx) => {
                    const weekTasks = week.tasks || [];
                    const completed = weekTasks.length > 0 ? weekTasks.filter(t => t.done).length : 0;
                    const total = weekTasks.length;
                    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
                    const isOpen = openWeek === week.id;
                    const timeRemaining = getTimeRemaining(week.endDate);
                    const expired = isWeekExpired(week);

                    return (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: wIdx * 0.1 }}
                            key={week.id}
                            className={`card mb-3 border-0 shadow-sm overflow-hidden ${expired ? 'opacity-75' : ''}`}
                        >
                            <div
                                className={`card-header bg-white p-3 d-flex justify-content-between align-items-center ${isOpen ? 'border-primary-custom border-bottom' : ''}`}
                            >
                                <div className={`week-theme-${wIdx % 5} ps-3 d-flex align-items-center gap-3 cursor-pointer flex-grow-1`} onClick={() => toggleWeek(week.id)} style={{ cursor: 'pointer' }}>
                                    <div className={`rounded-circle p-2 ${isOpen ? 'bg-primary-custom text-white' : 'bg-light text-secondary'}`}>
                                        {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                    </div>
                                    <div>
                                        <div className="d-flex align-items-center gap-2">
                                            <h5 className="m-0 fw-bold">{week.title}</h5>
                                            {progress === 100 && (
                                                <span className="badge bg-success-custom bg-success rounded-pill small" style={{ fontSize: '10px' }}>مكتمل</span>
                                            )}
                                        </div>
                                        <div className="d-flex gap-3 align-items-center flex-wrap">
                                            <small className="text-secondary">{completed} {t('from')} {total} {t('completed')}</small>
                                            <small className="text-primary-custom fw-bold">+{weekTasks.filter(t => t.done).reduce((acc, t) => acc + (t.points || 10), 0)} نقطة</small>
                                            {week.startDate && week.endDate && (
                                                <>
                                                    <small className="text-secondary d-flex align-items-center gap-1">
                                                        <Calendar size={14} />
                                                        {new Date(week.startDate).toLocaleDateString('ar-EG')} - {new Date(week.endDate).toLocaleDateString('ar-EG')}
                                                    </small>
                                                    {!expired && (
                                                        <small className={`d-flex align-items-center gap-1 ${timeRemaining === 'أقل من ساعة' ? 'text-danger' : 'text-warning'}`}>
                                                            <Clock size={14} />
                                                            {timeRemaining}
                                                        </small>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="d-flex align-items-center gap-3">
                                    <div className="progress-custom d-none d-md-block" style={{ width: '100px' }}>
                                        <div className="progress-bar-custom" style={{ width: `${progress}%` }}></div>
                                    </div>
                                    <span className="fw-bold text-primary-custom">{progress}%</span>

                                    {isAdmin() && (
                                        <div className="d-flex gap-1 ms-3">
                                            <button className="btn btn-sm btn-outline-primary" onClick={() => handleEditWeek(week)} title="تعديل الأسبوع">
                                                <Edit size={16} />
                                            </button>
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteWeek(week.id)} title="حذف الأسبوع">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <AnimatePresence>
                                {isOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="collapse show"
                                    >
                                        <div className="card-body bg-light">
                                            <div className="alert alert-info border-0 d-flex align-items-center gap-2 mb-3">
                                                <strong>{t('mainTask')}:</strong> {week.mainTask}
                                            </div>

                                            {weekTasks.length > 0 ? (
                                                <div>
                                                    {Object.entries(groupTasksByDay(weekTasks)).map(([day, dayTasks]) => {
                                                        if (dayTasks.length === 0) return null;
                                                        return (
                                                            <div key={day} className="mb-3">
                                                                <h6 className="fw-bold text-primary-custom mb-2">{day}</h6>
                                                                <ul className="list-group list-group-flush rounded shadow-sm">
                                                                    {dayTasks.map((task, tIndex) => {
                                                                        const actualIndex = week.tasks.indexOf(task);
                                                                        return (
                                                                            <li key={actualIndex} className="list-group-item d-flex align-items-center justify-content-between p-3">
                                                                                <div className="d-flex align-items-center gap-3">
                                                                                    <input
                                                                                        type="checkbox"
                                                                                        className="form-check-input"
                                                                                        checked={task.done}
                                                                                        onChange={() => handleTaskCheck(week.id, task.title, task.day, task.points)}
                                                                                    />
                                                                                    <div className="d-flex flex-column">
                                                                                        <span className={task.done ? 'text-decoration-line-through text-secondary' : 'fw-medium'}>
                                                                                            {task.title}
                                                                                        </span>
                                                                                        <div className="d-flex gap-2 mt-1">
                                                                                            <span className="badge bg-primary-custom bg-primary" style={{ fontSize: '10px' }}>{task.points || 10} نقطة</span>
                                                                                            {task.frequency === 'weekly' && <span className="badge bg-info text-dark" style={{ fontSize: '10px' }}>أسبوعي</span>}
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                                {isAdmin() && (
                                                                                    <div className="d-flex gap-2 opacity-50 hover-opacity-100">
                                                                                        <button className="btn btn-sm btn-link text-danger p-0" onClick={() => handleTaskDelete(week.id, actualIndex)}>
                                                                                            <Trash2 size={16} />
                                                                                        </button>
                                                                                    </div>
                                                                                )}
                                                                            </li>
                                                                        );
                                                                    })}
                                                                </ul>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <p className="text-secondary small text-center">{t('noSideTasks')}</p>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    );
                })}
            </div>
        </Layout>
    );
};

export default WeeklyTasksPage;
