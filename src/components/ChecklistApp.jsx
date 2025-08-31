// ChecklistApp.jsx
import React, { useState, useEffect } from 'react';
import { Check, Plus, Edit2, Trash2, RotateCcw, Trophy, Target, Sparkles } from 'lucide-react';

const ChecklistApp = () => {
  const defaultTasks = {
    morning: [
      { id: 1, text: "ตื่นนอน 05:30", points: 10, completed: false },
      { id: 2, text: "ดื่มน้ำ 1 แก้วใหญ่", points: 5, completed: false },
      { id: 3, text: "ออกกำลังกาย 20-30 นาที", points: 15, completed: false },
      { id: 4, text: "ฝึกภาษาอังกฤษ 20 นาที", points: 10, completed: false }
    ],
    evening: [
      { id: 5, text: "ทำโปรเจกต์ Dev (วันคู่)", points: 20, completed: false },
      { id: 6, text: "Commit/Push GitHub (วันคู่)", points: 10, completed: false },
      { id: 7, text: "ฝึก Speaking/Writing (วันคี่)", points: 15, completed: false },
      { id: 8, text: "อ่าน Cybersecurity (วันคี่)", points: 15, completed: false }
    ],
    night: [
      { id: 9, text: "Reflection วันนี้", points: 5, completed: false },
      { id: 10, text: "เตรียมของพรุ่งนี้", points: 5, completed: false },
      { id: 11, text: "เข้านอน 23:00", points: 10, completed: false }
    ],
    weekly: [
      { id: 12, text: "เสาร์: ออกกำลัง 1 ชม. + ฝึกขับรถ", points: 25, completed: false },
      { id: 13, text: "เสาร์: ฝึก React/Frontend", points: 20, completed: false },
      { id: 14, text: "อาทิตย์: Mock Speaking Test", points: 20, completed: false },
      { id: 15, text: "อาทิตย์: System Design + สรุป", points: 20, completed: false }
    ]
  };

  const [tasks, setTasks] = useState(defaultTasks);
  const [totalScore, setTotalScore] = useState(0);
  const [allTimeScore, setAllTimeScore] = useState(0);
  const [showAddForm, setShowAddForm] = useState(null);
  const [newTask, setNewTask] = useState({ text: '', points: 10 });
  const [editingTask, setEditingTask] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [lastAddedPoints, setLastAddedPoints] = useState(0);

  // Load saved data from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('checklistTasks');
    const savedAllTimeScore = localStorage.getItem('allTimeScore');
    
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
    if (savedAllTimeScore) {
      setAllTimeScore(parseInt(savedAllTimeScore));
    }
  }, []);

  // Save to localStorage when tasks or allTimeScore change
  useEffect(() => {
    localStorage.setItem('checklistTasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('allTimeScore', allTimeScore.toString());
  }, [allTimeScore]);

  // Calculate daily score
  useEffect(() => {
    const dailyScore = Object.values(tasks).flat()
      .filter(task => task.completed)
      .reduce((sum, task) => sum + task.points, 0);
    setTotalScore(dailyScore);
  }, [tasks]);

  const toggleTask = (category, taskId) => {
    const updatedTasks = { ...tasks };
    const task = updatedTasks[category].find(t => t.id === taskId);
    const wasCompleted = task.completed;
    task.completed = !task.completed;
    
    if (!wasCompleted) {
      setAllTimeScore(prev => prev + task.points);
      setLastAddedPoints(task.points);
      setShowAnimation(true);
      setTimeout(() => setShowAnimation(false), 1000);
    } else {
      setAllTimeScore(prev => Math.max(0, prev - task.points));
    }
    
    setTasks(updatedTasks);
  };

  const addTask = (category) => {
    if (newTask.text.trim()) {
      const updatedTasks = { ...tasks };
      const newId = Math.max(...Object.values(tasks).flat().map(t => t.id)) + 1;
      updatedTasks[category].push({
        id: newId,
        text: newTask.text,
        points: parseInt(newTask.points) || 10,
        completed: false
      });
      setTasks(updatedTasks);
      setNewTask({ text: '', points: 10 });
      setShowAddForm(null);
    }
  };

  const deleteTask = (category, taskId) => {
    const updatedTasks = { ...tasks };
    const taskIndex = updatedTasks[category].findIndex(t => t.id === taskId);
    const task = updatedTasks[category][taskIndex];
    
    if (task.completed) {
      setAllTimeScore(prev => Math.max(0, prev - task.points));
    }
    
    updatedTasks[category].splice(taskIndex, 1);
    setTasks(updatedTasks);
  };

  const updateTask = (category, taskId) => {
    if (editingTask.text.trim()) {
      const updatedTasks = { ...tasks };
      const task = updatedTasks[category].find(t => t.id === taskId);
      
      if (task.completed) {
        setAllTimeScore(prev => prev - task.points + parseInt(editingTask.points));
      }
      
      task.text = editingTask.text;
      task.points = parseInt(editingTask.points) || 10;
      setTasks(updatedTasks);
      setEditingTask(null);
    }
  };

  const resetDailyTasks = () => {
    const resetTasks = { ...tasks };
    Object.keys(resetTasks).forEach(category => {
      resetTasks[category] = resetTasks[category].map(task => ({
        ...task,
        completed: false
      }));
    });
    setTasks(resetTasks);
  };

  const resetAllTimeScore = () => {
    if (window.confirm('คุณแน่ใจหรือไม่ที่จะรีเซตคะแนนสะสมทั้งหมด?')) {
      setAllTimeScore(0);
    }
  };

  const TaskSection = ({ title, category, icon, bgColor }) => (
    <div className={`${bgColor} rounded-xl p-6 shadow-lg backdrop-blur-sm`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          {icon} {title}
        </h2>
        <button
          onClick={() => setShowAddForm(category)}
          className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-all"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
      
      {showAddForm === category && (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-4">
          <input
            type="text"
            placeholder="เพิ่ม task ใหม่..."
            value={newTask.text}
            onChange={(e) => setNewTask({ ...newTask, text: e.target.value })}
            onKeyPress={(e) => e.key === 'Enter' && addTask(category)}
            className="w-full px-3 py-2 rounded-lg bg-white/90 text-gray-800 placeholder-gray-500 mb-2"
          />
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="คะแนน"
              value={newTask.points}
              onChange={(e) => setNewTask({ ...newTask, points: e.target.value })}
              className="w-24 px-3 py-2 rounded-lg bg-white/90 text-gray-800"
            />
            <button
              onClick={() => addTask(category)}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              เพิ่ม
            </button>
            <button
              onClick={() => setShowAddForm(null)}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}
      
      <div className="space-y-2">
        {tasks[category].map(task => (
          <div key={task.id} className="group">
            {editingTask?.id === task.id ? (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <input
                  type="text"
                  value={editingTask.text}
                  onChange={(e) => setEditingTask({ ...editingTask, text: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/90 text-gray-800 mb-2"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={editingTask.points}
                    onChange={(e) => setEditingTask({ ...editingTask, points: e.target.value })}
                    className="w-24 px-3 py-2 rounded-lg bg-white/90 text-gray-800"
                  />
                  <button
                    onClick={() => updateTask(category, task.id)}
                    className="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                  >
                    บันทึก
                  </button>
                  <button
                    onClick={() => setEditingTask(null)}
                    className="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`flex items-center justify-between p-3 rounded-lg transition-all cursor-pointer hover:bg-white/10 ${
                  task.completed ? 'bg-white/20' : 'bg-white/5'
                }`}
              >
                <div 
                  className="flex items-center gap-3 flex-1"
                  onClick={() => toggleTask(category, task.id)}
                >
                  <div className={`w-6 h-6 rounded-md border-2 border-white/50 flex items-center justify-center transition-all ${
                    task.completed ? 'bg-white' : ''
                  }`}>
                    {task.completed && <Check className="w-4 h-4 text-gray-800" />}
                  </div>
                  <span className={`text-white ${task.completed ? 'line-through opacity-70' : ''}`}>
                    {task.text}
                  </span>
                  <span className="px-2 py-1 bg-white/20 rounded-full text-xs text-white font-semibold">
                    +{task.points} pts
                  </span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditingTask({ id: task.id, text: task.text, points: task.points })}
                    className="p-1.5 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-white" />
                  </button>
                  <button
                    onClick={() => deleteTask(category, task.id)}
                    className="p-1.5 bg-red-500/50 rounded-lg hover:bg-red-500/70 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      {showAnimation && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 animate-bounce">
          <div className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-full font-bold text-2xl shadow-xl">
            +{lastAddedPoints} Points! ⭐
          </div>
        </div>
      )}
      
      <div className="max-w-6xl mx-auto">
        {/* Score Board */}
        <div className="bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 rounded-2xl p-6 mb-6 shadow-2xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
                <Trophy className="w-8 h-8" />
                Daily Progress Tracker
              </h1>
              <p className="text-white/80">พัฒนาตัวเองทุกวัน สะสมคะแนนสู่เป้าหมาย!</p>
            </div>
            
            <div className="flex gap-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                <div className="text-white/80 text-sm mb-1">คะแนนวันนี้</div>
                <div className="text-3xl font-bold text-white flex items-center gap-2">
                  <Target className="w-6 h-6" />
                  {totalScore}
                </div>
              </div>
              
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                <div className="text-white/80 text-sm mb-1">คะแนนสะสม</div>
                <div className="text-3xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-6 h-6" />
                  {allTimeScore.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 mt-4 pt-4 border-t border-white/20">
            <button
              onClick={resetDailyTasks}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              รีเซตวันนี้
            </button>
            <button
              onClick={resetAllTimeScore}
              className="px-4 py-2 bg-red-500/50 hover:bg-red-500/70 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              รีเซตคะแนนสะสม
            </button>
          </div>
        </div>

        {/* Task Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TaskSection
            title="🌅 ภารกิจเช้า"
            category="morning"
            icon="☀️"
            bgColor="bg-gradient-to-br from-yellow-500/80 to-orange-500/80"
          />
          
          <TaskSection
            title="🌙 หลังเลิกงาน"
            category="evening"
            icon="🌆"
            bgColor="bg-gradient-to-br from-purple-500/80 to-pink-500/80"
          />
          
          <TaskSection
            title="🌃 ก่อนนอน"
            category="night"
            icon="🌛"
            bgColor="bg-gradient-to-br from-blue-500/80 to-indigo-500/80"
          />
          
          <TaskSection
            title="📅 ภารกิจรายสัปดาห์"
            category="weekly"
            icon="📆"
            bgColor="bg-gradient-to-br from-green-500/80 to-teal-500/80"
          />
        </div>

        {/* Progress Bar */}
        <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex justify-between text-white mb-2">
            <span className="text-sm">เป้าหมาย: 1,000,000 คะแนน</span>
            <span className="text-sm font-bold">{((allTimeScore / 1000000) * 100).toFixed(2)}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-green-400 to-blue-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((allTimeScore / 1000000) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChecklistApp;