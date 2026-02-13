import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';

// Components
import Countdown from './components/Countdown';
import WireCutGame from './components/WireCutGame';
import CodeInputGame from './components/CodeInputGame';

const socket = io('http://localhost:4006');

function App() {
  const [gameState, setGameState] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [activeGame, setActiveGame] = useState(null); // 'wire', 'code', etc.
  const [gameStatus, setGameStatus] = useState('playing'); // playing, exploded, defused
  const [shake, setShake] = useState(false);

  // Define handlers first to avoid used-before-define issues
  const handleExplode = () => {
    setGameStatus('exploded');
    socket.emit('explode');
  };

  const handleMistake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
    socket.emit('mistake', 300); // 5 minutes penalty
  };

  const handleGameComplete = () => {
    setActiveGame(null);
  };

  const handleDefuse = () => {
    setGameStatus('defused');
    socket.emit('defuse');
  };

  useEffect(() => {
    socket.on('gameState', (state) => {
      setGameState(state);
      if (state.isExploded) setGameStatus('exploded');
      if (state.isDefused) setGameStatus('defused');
    });

    return () => {
      socket.off('gameState');
    };
  }, []);

  useEffect(() => {
    if (!gameState) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const end = gameState.endTime;
      const penalty = gameState.penaltySeconds * 1000;
      
      const realRemaining = end - now;
      const effectiveRemaining = realRemaining - penalty;

      if (effectiveRemaining <= 0) {
        setTimeLeft(0);
        if (gameStatus === 'playing') {
           if (realRemaining <= 1000) { // Tolerance of 1s
               handleDefuse();
           } else {
               handleExplode();
           }
        }
      } else {
        setTimeLeft(effectiveRemaining);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [gameState, gameStatus]); // handleExplode is stable enough or can be added to deps if wrapped in useCallback

  // Randomly trigger mini-games
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const randomTrigger = setInterval(() => {
      if (!activeGame && Math.random() > 0.7) { // 30% chance every 10s
        const games = ['wire', 'code'];
        const nextGame = games[Math.floor(Math.random() * games.length)];
        setActiveGame(nextGame);
        setShake(true);
        setTimeout(() => setShake(false), 500);
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(randomTrigger);
  }, [activeGame, gameStatus]);

  if (!gameState) return <div className="text-white text-center mt-20">Loading Bomb...</div>;

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-500 ${
      gameStatus === 'exploded' ? 'bg-red-900' : 
      gameStatus === 'defused' ? 'bg-green-900' : 
      timeLeft < 3600000 ? 'bg-gray-900' : 'bg-black'
    }`}>
      
      {/* Background Pulse */}
      {gameStatus === 'playing' && timeLeft < 300000 && ( // Last 5 mins
        <div className="absolute inset-0 bg-red-500 opacity-20 animate-pulse pointer-events-none"></div>
      )}

      {/* Main Content */}
      <div className={`z-10 flex flex-col items-center w-full max-w-4xl p-8 ${shake ? 'animate-shake' : ''}`}>
        
        <h1 className="text-4xl font-bold mb-8 text-gray-400 tracking-widest uppercase">
          {gameStatus === 'playing' ? 'SYSTEM CRITICAL' : 
           gameStatus === 'exploded' ? 'TERMINATED' : 'SAFE'}
        </h1>

        <Countdown timeLeft={timeLeft} isCritical={timeLeft < 300000} />

        <div className="mt-12 w-full h-64 flex items-center justify-center">
          <AnimatePresence mode='wait'>
            {gameStatus === 'playing' && activeGame === 'wire' && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                key="wire"
              >
                <WireCutGame onComplete={handleGameComplete} onMistake={handleMistake} />
              </motion.div>
            )}

            {gameStatus === 'playing' && activeGame === 'code' && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                key="code"
              >
                <CodeInputGame onComplete={handleGameComplete} onMistake={handleMistake} />
              </motion.div>
            )}

            {gameStatus === 'playing' && !activeGame && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key="idle"
                className="text-center"
              >
                <p className="text-green-500 font-mono text-xl animate-pulse">SYSTEM STABLE... WAITING FOR INPUT</p>
                <p className="text-gray-500 text-sm mt-2">Target: 18:00:00</p>
                
                {/* Secret Defuse for testing: Click the target time 5 times? Nah, let's add a hidden button */}
                <button 
                    onClick={handleDefuse} 
                    className="mt-4 opacity-0 hover:opacity-10 text-xs text-green-800"
                >
                    Manual Defuse Override
                </button>
              </motion.div>
            )}

             {gameStatus === 'exploded' && (
              <motion.div 
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 1 }}
                className="text-center"
              >
                <div className="text-9xl">💥</div>
                <p className="text-red-500 font-bold text-4xl mt-4">GAME OVER</p>
                <p className="text-white mt-4">You failed to survive until 6 PM.</p>
              </motion.div>
            )}

            {gameStatus === 'defused' && (
              <motion.div 
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center"
              >
                <div className="text-9xl">🎉</div>
                <p className="text-green-500 font-bold text-4xl mt-4">BOMB DEFUSED</p>
                <p className="text-white mt-4">Happy Chinese New Year!</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Decorative Elements */}
      <div className="absolute top-4 left-4 text-xs text-gray-600 font-mono">
        <div>ID: 8492-AX</div>
        <div>LOC: SERVER-ROOM-3</div>
      </div>
      
      {/* Test Controls */}
      <div className="absolute bottom-4 right-4 opacity-20 hover:opacity-100 transition-opacity flex">
        <button onClick={() => setActiveGame('wire')} className="bg-gray-800 p-2 text-xs mr-2 rounded text-white">Test Wire</button>
        <button onClick={() => setActiveGame('code')} className="bg-gray-800 p-2 text-xs rounded text-white">Test Code</button>
      </div>

    </div>
  );
}

export default App;
