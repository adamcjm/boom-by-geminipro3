import React from 'react';

const Countdown = ({ timeLeft, isCritical }) => {
  const formatTime = (ms) => {
    if (ms < 0) ms = 0;
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10); // Centiseconds

    return {
      h: String(h).padStart(2, '0'),
      m: String(m).padStart(2, '0'),
      s: String(s).padStart(2, '0'),
      cs: String(cs).padStart(2, '0'),
    };
  };

  const time = formatTime(timeLeft);

  return (
    <div className={`font-digital text-center p-8 border-8 rounded-xl shadow-2xl transition-colors duration-300 ${
      isCritical ? 'border-red-600 bg-red-900/20 text-red-500 animate-pulse-fast' : 'border-gray-700 bg-black text-red-600'
    }`}>
      <div className="flex items-end justify-center space-x-4">
        <div className="flex flex-col items-center">
          <span className="text-8xl md:text-9xl font-bold tracking-widest text-shadow-glow">{time.h}</span>
          <span className="text-sm text-gray-500 uppercase mt-2">Hours</span>
        </div>
        <span className="text-6xl md:text-8xl mb-4 text-gray-600">:</span>
        <div className="flex flex-col items-center">
          <span className="text-8xl md:text-9xl font-bold tracking-widest text-shadow-glow">{time.m}</span>
          <span className="text-sm text-gray-500 uppercase mt-2">Minutes</span>
        </div>
        <span className="text-6xl md:text-8xl mb-4 text-gray-600">:</span>
        <div className="flex flex-col items-center">
          <span className="text-8xl md:text-9xl font-bold tracking-widest text-shadow-glow">{time.s}</span>
          <span className="text-sm text-gray-500 uppercase mt-2">Seconds</span>
        </div>
        
        {/* Milliseconds/Centiseconds - Smaller */}
        <div className="flex flex-col items-center pb-2">
           <span className="text-4xl md:text-5xl font-bold text-red-400 opacity-80">{time.cs}</span>
        </div>
      </div>
    </div>
  );
};

export default Countdown;
