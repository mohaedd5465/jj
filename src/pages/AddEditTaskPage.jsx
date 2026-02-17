import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useNavigate, useLocation } from 'react-router-dom';
import { Save, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

const AddEditTaskPage = () => {
    const { t, isAdmin, currentUser } = useApp();
    const navigate = useNavigate();
    const location = useLocation();

    // حماية الصفحة - الأدمن فقط
    useEffect(() => {
        if (!currentUser || !isAdmin()) {
            navigate('/tasks');
        }
    }, [currentUser, isAdmin, navigate]);

    // Check if we are editing an existing week passed via state
    const editMode = location.state?.week;

    const [formData, setFormData] = useState({
        id: editMode ? editMode.id : Date.now().toString(),
        title: editMode ? editMode.title : '',
        mainTask: editMode ? editMode.mainTask : '',
        startDate: editMode ? editMode.startDate : '',
        endDate: editMode ? editMode.endDate : '',
        tasks: editMode ? editMode.tasks : [] // Array of {title, done, type: 'side', day}
    });

    const [weeks, setWeeks] = useState([]);
    const [sideTaskInput, setSideTaskInput] = useState('');
    const [selectedDay, setSelectedDay] = useState('السبت');
    const [sideTaskPoints, setSideTaskPoints] = useState('10');
    const [sideTaskFrequency, setSideTaskFrequency] = useState('daily');

    const daysOfWeek = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        fetch(`${API_URL}/tasks`)
            .then(res => res.json())
            .then(data => setWeeks(data));
    }, []);

    const handleAddSideTask = () => {
        if (!sideTaskInput.trim()) return;
        setFormData({
            ...formData,
            tasks: [...formData.tasks, {
                title: sideTaskInput,
                done: false,
                type: 'side',
                day: sideTaskFrequency === 'daily' ? 'يومي' : selectedDay,
                points: parseInt(sideTaskPoints) || 10,
                frequency: sideTaskFrequency
            }]
        });
        setSideTaskInput('');
    };

    const removeSideTask = (index) => {
        const newTasks = [...formData.tasks];
        newTasks.splice(index, 1);
        setFormData({ ...formData, tasks: newTasks });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title || !formData.mainTask || !formData.startDate || !formData.endDate) {
            alert('يرجى ملء جميع الحقول المطلوبة');
            return;
        }

        // التحقق من صحة التواريخ
        if (new Date(formData.startDate) >= new Date(formData.endDate)) {
            alert('تاريخ النهاية يجب أن يكون بعد تاريخ البداية');
            return;
        }

        let updatedWeeks;
        if (editMode) {
            // Update existing week
            updatedWeeks = weeks.map(w => w.id === formData.id ? formData : w);
        } else {
            // Add new week
            updatedWeeks = [...weeks, formData];
        }

        fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedWeeks)
        }).then(() => {
            navigate('/tasks');
        });
    };

    // عدم عرض الصفحة إذا لم يكن أدمن
    if (!currentUser || !isAdmin()) {
        return null;
    }

    return (
        <Layout title={editMode ? t('editWeek') : t('newWeek')}>
            <div className="row justify-content-center">
                <div className="col-md-10">
                    <button className="btn btn-link text-secondary text-decoration-none mb-3 p-0 d-flex align-items-center gap-2" onClick={() => navigate('/tasks')}>
                        <ArrowLeft size={18} /> {t('backToTasks')}
                    </button>

                    <div className="custom-card">
                        <form onSubmit={handleSubmit}>
                            <div className="row">
                                <div className="col-md-12 mb-4">
                                    <label className="form-label fw-bold">{t('weekTitle')}</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="مثال: الأسبوع 1 - الصلاة"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-4">
                                    <label className="form-label fw-bold">تاريخ البداية</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-4">
                                    <label className="form-label fw-bold">تاريخ النهاية</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={formData.endDate}
                                        onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-bold text-primary-custom">{t('mainTask')}</label>
                                <input
                                    type="text"
                                    className="form-control form-control-lg border-primary-custom"
                                    placeholder="مثال: المحافظة على الصلوات الخمس"
                                    value={formData.mainTask}
                                    onChange={e => setFormData({ ...formData, mainTask: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-bold">{t('sideTasks')}</label>
                                <div className="row g-2 mb-2">
                                    <div className="col-md-5">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder={t('enterSideTask')}
                                            value={sideTaskInput}
                                            onChange={e => setSideTaskInput(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddSideTask())}
                                        />
                                    </div>
                                    <div className="col-md-2">
                                        <select
                                            className="form-select"
                                            value={sideTaskFrequency}
                                            onChange={e => setSideTaskFrequency(e.target.value)}
                                        >
                                            <option value="daily">يومي</option>
                                            <option value="weekly">يوم محدد</option>
                                        </select>
                                    </div>
                                    {sideTaskFrequency === 'weekly' && (
                                        <div className="col-md-2">
                                            <select
                                                className="form-select"
                                                value={selectedDay}
                                                onChange={e => setSelectedDay(e.target.value)}
                                            >
                                                {daysOfWeek.map(day => (
                                                    <option key={day} value={day}>{day}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <div className="col-md-2">
                                        <input
                                            type="number"
                                            className="form-control"
                                            placeholder="نقاط"
                                            value={sideTaskPoints}
                                            onChange={e => setSideTaskPoints(e.target.value)}
                                            min="1"
                                        />
                                    </div>
                                    <div className="col-md-1">
                                        <button className="btn btn-outline-secondary w-100" type="button" onClick={handleAddSideTask}>
                                            <Plus size={18} />
                                        </button>
                                    </div>
                                </div>

                                {formData.tasks.length > 0 ? (
                                    <ul className="list-group list-group-flush border rounded">
                                        {formData.tasks.map((task, index) => (
                                            <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                                                <div>
                                                    <span className="fw-bold">{task.title}</span>
                                                    <span className="badge bg-secondary ms-2">{task.day}</span>
                                                    <span className="badge bg-primary-custom bg-primary ms-2">{task.points || 10} نقطة</span>
                                                </div>
                                                <button type="button" className="btn btn-sm text-danger" onClick={() => removeSideTask(index)}>
                                                    <Trash2 size={16} />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-secondary small mt-2">{t('noSideTasks')}</p>
                                )}
                            </div>

                            <div className="d-flex gap-2 justify-content-end">
                                <button type="button" className="btn btn-light" onClick={() => navigate('/tasks')}>
                                    {t('cancel')}
                                </button>
                                <button type="submit" className="btn btn-primary-custom d-flex align-items-center gap-2">
                                    <Save size={18} /> {editMode ? t('saveChanges') : t('createPlan')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default AddEditTaskPage;
