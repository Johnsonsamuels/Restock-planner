import React from 'react';

interface ReportDisplayProps {
  content: string;
}

const ReportDisplay: React.FC<ReportDisplayProps> = ({ content }) => {
  const lines = content.split('\n');
  
  return (
    <div className="bg-white p-10 lg:p-14 rounded-30 shadow-2xl border border-gray-100 text-black leading-relaxed">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-2 h-8 bg-neon rounded-full" />
        <h2 className="text-3xl font-black font-notch uppercase tracking-tighter">AI Executive Summary</h2>
      </div>
      
      <div className="space-y-4">
        {lines.map((line, idx) => {
          // Identify headers
          if (line.trim().startsWith('#') || (line.toUpperCase() === line && line.length > 5 && !line.startsWith('-'))) {
             const cleanLine = line.replace(/^#+\s/, '');
             return <h3 key={idx} className="text-xl font-black font-notch mt-8 mb-4 uppercase text-black border-l-4 border-neon pl-4">{cleanLine}</h3>;
          }
          
          // Identify lists
          if (line.startsWith('- ') || line.startsWith('* ')) {
            return (
              <div key={idx} className="flex gap-4 items-start mb-3 ml-2 group">
                <span className="text-neon font-black mt-1">•</span>
                <p className="font-urbanist text-base text-gray-700 leading-snug">{line.replace(/^[-*]\s/, '')}</p>
              </div>
            );
          }
          
          if (line.trim() === '') return <div key={idx} className="h-2" />;
          
          return <p key={idx} className="font-urbanist text-base text-gray-600 mb-2">{line}</p>;
        })}
      </div>
    </div>
  );
};

export default ReportDisplay;