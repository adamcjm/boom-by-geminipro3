import React, { useState, useEffect } from 'react';

const COLORS = ['red', 'blue', 'green', 'yellow'];
const INSTRUCTIONS = [
  { type: 'cut', text: 'Cut the {color} wire!' },
  { type: 'dont', text: 'Do NOT cut the {color} wire!' }, // Implies cut any other
];

const WireCutGame = ({ onComplete, onMistake }) => {
  const [wires, setWires] = useState([]);
  const [instruction, setInstruction] = useState(null);
  const [targetColor, setTargetColor] = useState('');

  useEffect(() => {
    // Generate wires
    const newWires = Array(4).fill(null).map((_, i) => ({
      id: i,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      cut: false
    }));
    setWires(newWires);

    // Generate Instruction
    // Ensure the target color actually exists in the wires
    const availableColors = [...new Set(newWires.map(w => w.color))];
    const target = availableColors[Math.floor(Math.random() * availableColors.length)];
    setTargetColor(target);

    const instrTemplate = INSTRUCTIONS[Math.floor(Math.random() * INSTRUCTIONS.length)];
    
    // If "Do NOT cut", we need to make sure there are other wires to cut.
    // Simpler logic: Just use "Cut the [Color] wire" for now to avoid ambiguity in "Cut ANY other".
    // Or let's keep it simple: "CUT THE [COLOR] WIRE" is the only rule for MVP to avoid user confusion.
    // Let's stick to positive instruction for clarity but randomize the color.
    
    setInstruction(`CUT THE ${target.toUpperCase()} WIRE!`);

  }, []);

  const handleCut = (wire) => {
    if (wire.cut) return;

    if (wire.color === targetColor) {
      // Correct!
      const newWires = wires.map(w => w.id === wire.id ? { ...w, cut: true } : w);
      setWires(newWires);
      setTimeout(onComplete, 500); // Slight delay to show cut animation
    } else {
      // Wrong!
      onMistake();
    }
  };

  if (!instruction) return null;

  return (
    <div className="bg-gray-800 p-6 rounded-lg border-2 border-gray-600 w-full max-w-md shadow-xl relative overflow-hidden">
      {/* Timer Bar (Visual Urgency) */}
      <div className="absolute top-0 left-0 h-2 bg-yellow-500 w-full animate-[width_10s_linear_infinite]" style={{ width: '100%' }}></div>

      <h2 className="text-xl font-bold text-center mb-4 text-yellow-400 animate-pulse">{instruction}</h2>
      
      <div className="flex justify-around items-center h-32 relative bg-black/50 rounded-lg p-4">
        {wires.map((wire) => (
          <div key={wire.id} className="relative h-full flex flex-col items-center group cursor-pointer" onClick={() => handleCut(wire)}>
            {/* Wire */}
            <div 
              className={`w-4 h-full transition-all duration-200 ${
                wire.color === 'red' ? 'bg-red-500' :
                wire.color === 'blue' ? 'bg-blue-500' :
                wire.color === 'green' ? 'bg-green-500' : 'bg-yellow-500'
              } ${wire.cut ? 'h-1/2 opacity-50' : 'hover:scale-110 shadow-[0_0_10px_currentColor]'}`}
              style={{
                boxShadow: `0 0 15px ${wire.color}`
              }}
            ></div>
            
            {/* Cut mark */}
            {wire.cut && (
              <div className="absolute top-1/2 w-8 h-1 bg-black -rotate-12 transform -translate-y-1/2"></div>
            )}

            {/* Scissors Icon on Hover */}
            {!wire.cut && (
              <div className="absolute top-1/2 opacity-0 group-hover:opacity-100 text-2xl transition-opacity transform -translate-y-1/2">✂️</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WireCutGame;
