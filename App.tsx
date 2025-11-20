import React, { useState, useEffect, useRef } from 'react';
import { ANIMALS } from './constants';
import { GameState, FeedbackType } from './types';
import { generateAnimalImage } from './services/geminiService';
import { LoadingSpinner } from './components/LoadingSpinner';

const App: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [gameState, setGameState] = useState<GameState>(GameState.LOADING_IMAGE);
  const [userInput, setUserInput] = useState('');
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackType>(FeedbackType.IDLE);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load the image whenever the index changes
  useEffect(() => {
    const loadLevel = async () => {
      if (currentIndex >= ANIMALS.length) {
        setGameState(GameState.COMPLETED);
        return;
      }

      setGameState(GameState.LOADING_IMAGE);
      setFeedback(FeedbackType.IDLE);
      setUserInput('');
      setCurrentImage(null);

      const animal = ANIMALS[currentIndex];
      const imageUrl = await generateAnimalImage(animal.name);
      
      setCurrentImage(imageUrl);
      setGameState(GameState.PLAYING);
      
      // Auto-focus input when game is ready
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    };

    loadLevel();
  }, [currentIndex]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserInput(e.target.value);
    if (feedback !== FeedbackType.IDLE) {
      setFeedback(FeedbackType.IDLE); // Reset feedback when user types
    }
  };

  const checkAnswer = (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (gameState !== GameState.PLAYING) return;

    const currentAnimal = ANIMALS[currentIndex];
    const normalizedInput = userInput.trim().toLowerCase();
    const normalizedTarget = currentAnimal.name.toLowerCase();

    if (normalizedInput === normalizedTarget) {
      setFeedback(FeedbackType.CORRECT);
      // Delay before moving to next question
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 1500);
    } else {
      setFeedback(FeedbackType.INCORRECT);
      // Shake animation logic could go here via CSS classes based on feedback state
    }
  };

  const restartGame = () => {
    setCurrentIndex(0);
    setGameState(GameState.LOADING_IMAGE);
  };

  // Completion Screen
  if (gameState === GameState.COMPLETED) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-400 to-blue-500 p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center space-y-6 transform scale-100 transition-all">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-4xl font-bold text-green-600 mb-2">Lesson Completed!</h1>
          <p className="text-gray-600 text-xl">You did a great job!</p>
          <button
            onClick={restartGame}
            className="w-full py-4 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold rounded-xl text-xl shadow-lg transition-transform hover:scale-105 active:scale-95"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-indigo-50 flex flex-col items-center py-10 px-4">
      <header className="mb-8 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-indigo-600 tracking-wider">
          Spelling Adventure
        </h1>
        <div className="mt-2 flex justify-center gap-2">
          {ANIMALS.map((_, idx) => (
            <div 
              key={idx}
              className={`h-3 w-3 rounded-full transition-colors duration-300 ${
                idx < currentIndex ? 'bg-green-500' : idx === currentIndex ? 'bg-blue-500 scale-125' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </header>

      <main className="w-full max-w-lg relative">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-b-8 border-indigo-100">
          
          {/* Image Area */}
          <div className="aspect-square w-full bg-gray-100 relative flex items-center justify-center overflow-hidden">
            {gameState === GameState.LOADING_IMAGE ? (
              <LoadingSpinner />
            ) : (
              currentImage && (
                <img 
                  src={currentImage} 
                  alt="Mystery Animal" 
                  className="w-full h-full object-cover animate-fadeIn transition-all duration-500 hover:scale-105"
                />
              )
            )}
            
            {/* Thai Hint Badge */}
            {gameState === GameState.PLAYING && (
              <div className="absolute top-4 right-4 bg-yellow-300 text-yellow-900 px-4 py-2 rounded-full font-bold text-xl shadow-md transform rotate-3 border-2 border-white">
                {ANIMALS[currentIndex].thaiName}
              </div>
            )}
          </div>

          {/* Interaction Area */}
          <div className="p-8 space-y-6">
            <div className="text-center">
              <p className="text-gray-500 font-medium mb-2">Type the English name:</p>
            </div>

            <form onSubmit={checkAnswer} className="space-y-4">
              <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={handleInputChange}
                disabled={gameState !== GameState.PLAYING || feedback === FeedbackType.CORRECT}
                className={`w-full text-center text-3xl font-bold p-4 rounded-2xl border-4 outline-none transition-all shadow-inner
                  ${feedback === FeedbackType.INCORRECT 
                    ? 'border-red-400 bg-red-50 text-red-600 animate-[shake_0.5s_ease-in-out]' 
                    : feedback === FeedbackType.CORRECT
                      ? 'border-green-400 bg-green-50 text-green-600'
                      : 'border-indigo-200 focus:border-indigo-400 bg-white text-indigo-900'
                  }`}
                placeholder="?"
                autoComplete="off"
                autoFocus
              />

              {/* Feedback Message / Button */}
              <div className="h-16 flex items-center justify-center">
                {feedback === FeedbackType.CORRECT ? (
                  <div className="text-green-500 text-2xl font-bold flex items-center gap-2 animate-bounce">
                    <span>✨ Excellent!</span>
                  </div>
                ) : feedback === FeedbackType.INCORRECT ? (
                  <p className="text-red-500 font-bold text-xl">Oops! Try Again.</p>
                ) : (
                  <button
                    type="submit"
                    disabled={gameState !== GameState.PLAYING || !userInput}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-xl font-bold text-lg shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    Check Answer
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </main>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
};

export default App;
