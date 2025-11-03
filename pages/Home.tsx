
import React from 'react';

interface HomeProps {
  onSelectRole: (role: 'TEACHER' | 'STUDENT') => void;
}

const Home: React.FC<HomeProps> = ({ onSelectRole }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
          LAN Video Call System
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Designed for Classroom Monitoring
        </p>
      </div>
      <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold text-center text-gray-700">Choose Your Role</h2>
        <div className="flex flex-col space-y-4">
          <button
            onClick={() => onSelectRole('TEACHER')}
            className="w-full px-4 py-3 text-lg font-semibold text-white bg-[#3B82F6] rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-colors duration-200 ease-in-out"
          >
            I am a Teacher
          </button>
          <button
            onClick={() => onSelectRole('STUDENT')}
            className="w-full px-4 py-3 text-lg font-semibold text-white bg-gray-700 rounded-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 transition-colors duration-200 ease-in-out"
          >
            I am a Classroom
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
