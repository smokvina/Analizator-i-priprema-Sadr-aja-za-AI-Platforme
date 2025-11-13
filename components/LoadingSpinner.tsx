import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center p-8">
      <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
        <p className="text-lg text-slate-600 dark:text-slate-400">Analiziram sadržaj i generiram izvještaj...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;