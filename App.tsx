
import React, { useState } from 'react';
import Home from './pages/Home';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';

type Role = 'HOME' | 'TEACHER' | 'STUDENT';

const App: React.FC = () => {
  const [role, setRole] = useState<Role>('HOME');

  const renderContent = () => {
    switch (role) {
      case 'TEACHER':
        return <TeacherDashboard />;
      case 'STUDENT':
        return <StudentDashboard />;
      case 'HOME':
      default:
        return <Home onSelectRole={setRole} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-gray-800 font-sans">
      {renderContent()}
    </div>
  );
};

export default App;
