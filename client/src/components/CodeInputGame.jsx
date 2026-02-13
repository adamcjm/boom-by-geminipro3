import React, { useState, useEffect } from 'react';

const CodeInputGame = ({ onComplete, onMistake }) => {
  const [code, setCode] = useState('');
  const [input, setInput] = useState('');
  const [showCode, setShowCode] = useState(true);
  const [timeLeft, setTimeLeft] = useState(10); // 10 seconds to solve

  useEffect(() => {
    // Generate 4 digit code
    const newCode = Math.floor(1000 + Math.random() * 9000).toString();
    setCode(newCode);

    // Hide code after 1.5 seconds
    const hideTimer = setTimeout(() => {
      setShowCode(false);
    }, 2000);

    return () => clearTimeout(hideTimer);
  }, []);

  useEffect(() => {
    if (showCode) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          onMistake(); // Time out treated as mistake
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [showCode, onMistake]);

  const handleNumClick = (num) => {
    if (showCode) return;
    
    const newInput = input + num;
    setInput(newInput);

    if (newInput.length === 4) {
      if (newInput === code) {
        onComplete();
      } else {
        setInput('');
        onMistake();
      }
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg border-2 border-gray-600 w-full max-w-xs shadow-xl flex flex-col items-center">
       <h2 className="text-xl font-bold mb-4 text-blue-400">AUTHORIZATION REQUIRED</h2>
       
       <div className="bg-black text-green-500 font-digital text-4xl px-8 py-4 mb-4 rounded border border-gray-700 tracking-widest w-full text-center h-16">
         {showCode ? code : input.padEnd(4, '_')}
       </div>

       {/* Progress Bar */}
       {!showCode && (
         <div className="w-full h-1 bg-gray-700 mb-4 rounded overflow-hidden">
           <div 
             className="h-full bg-blue-500 transition-all duration-100 ease-linear"
             style={{ width: `${(timeLeft / 10) * 100}%` }}
           ></div>
         </div>
       )}

       <div className="grid grid-cols-3 gap-2 w-full">
         {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
           <button
             key={num}
             onClick={() => handleNumClick(num)}
             className="bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white font-bold py-3 rounded transition-colors"
           >
             {num}
           </button>
         ))}
         <button className="col-start-2 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white font-bold py-3 rounded" onClick={() => handleNumClick(0)}>0</button>
       </div>
    </div>
  );
};

export default CodeInputGame;
