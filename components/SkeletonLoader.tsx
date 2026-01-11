
import React from 'react';

const SkeletonLoader: React.FC = () => {
  return (
    <div className="w-full space-y-8 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <div className="w-full aspect-video bg-slate-800 rounded-2xl"></div>
          <div className="mt-4 h-32 bg-slate-800 rounded-2xl"></div>
        </div>
        <div className="lg:col-span-7 space-y-6">
          <div className="h-12 bg-slate-800 rounded-xl w-3/4"></div>
          <div className="space-y-4">
            <div className="h-4 bg-slate-800 rounded w-1/4"></div>
            <div className="h-24 bg-slate-800 rounded-xl"></div>
          </div>
          <div className="space-y-4">
            <div className="h-4 bg-slate-800 rounded w-1/4"></div>
            <div className="h-16 bg-slate-800 rounded-xl"></div>
            <div className="h-16 bg-slate-800 rounded-xl"></div>
            <div className="h-16 bg-slate-800 rounded-xl"></div>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center space-y-4 pt-12">
        <div className="flex space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
        </div>
        <p className="text-slate-400 text-sm font-medium">ClearShot AI is decoding the pixels...</p>
      </div>
    </div>
  );
};

export default SkeletonLoader;
