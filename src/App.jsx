import { useState, useEffect, useCallback, useRef } from 'react'

// Generate new question based on selected multipliers
const generateQuestion = (selectedMultipliers) => {
  const multiplier = selectedMultipliers[Math.floor(Math.random() * selectedMultipliers.length)]
  const num2 = Math.floor(Math.random() * 11) // 0-10
  return { num1: multiplier, num2, answer: multiplier * num2 }
}

// Sound effects using Web Audio API
const playFartSound = () => {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)()
  const oscillator = audioContext.createOscillator()
  const gainNode = audioContext.createGain()
  
  oscillator.connect(gainNode)
  gainNode.connect(audioContext.destination)
  
  oscillator.type = 'sawtooth'
  oscillator.frequency.setValueAtTime(80, audioContext.currentTime)
  oscillator.frequency.exponentialRampToValueAtTime(40, audioContext.currentTime + 0.3)
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4)
  
  oscillator.start(audioContext.currentTime)
  oscillator.stop(audioContext.currentTime + 0.4)
}

const playWrongSound = () => {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)()
  
  // First "uh"
  const osc1 = audioContext.createOscillator()
  const gain1 = audioContext.createGain()
  osc1.connect(gain1)
  gain1.connect(audioContext.destination)
  osc1.type = 'sine'
  osc1.frequency.setValueAtTime(300, audioContext.currentTime)
  osc1.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.15)
  gain1.gain.setValueAtTime(0.3, audioContext.currentTime)
  gain1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)
  osc1.start(audioContext.currentTime)
  osc1.stop(audioContext.currentTime + 0.2)
  
  // Second "oh"
  const osc2 = audioContext.createOscillator()
  const gain2 = audioContext.createGain()
  osc2.connect(gain2)
  gain2.connect(audioContext.destination)
  osc2.type = 'sine'
  osc2.frequency.setValueAtTime(250, audioContext.currentTime + 0.25)
  osc2.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.45)
  gain2.gain.setValueAtTime(0.01, audioContext.currentTime)
  gain2.gain.setValueAtTime(0.3, audioContext.currentTime + 0.25)
  gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
  osc2.start(audioContext.currentTime + 0.25)
  osc2.stop(audioContext.currentTime + 0.5)
}

// Fun emojis for decoration
const decorativeEmojis = ['🌟', '🎈', '🎨', '🚀', '🦄', '🌈', '🎪', '🎠', '🍭', '🎁']

function App() {
  const [selectedMultipliers, setSelectedMultipliers] = useState([])
  const [gameState, setGameState] = useState('select') // 'select', 'playing'
  const [question, setQuestion] = useState(null)
  const [userAnswer, setUserAnswer] = useState('')
  const [score, setScore] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [triesLeft, setTriesLeft] = useState(3)
  const [feedback, setFeedback] = useState(null) // 'correct', 'wrong', 'failed'
  const [timer, setTimer] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const inputRef = useRef(null)

  const isPlaying = gameState === 'playing'

  // Timer effect
  useEffect(() => {
    let interval
    if (isPlaying) {
      interval = setInterval(() => {
        setTimer(t => t + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isPlaying])

  // Format timer
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Toggle multiplier selection
  const toggleMultiplier = (num) => {
    setSelectedMultipliers(prev => 
      prev.includes(num) 
        ? prev.filter(n => n !== num)
        : [...prev, num].sort((a, b) => a - b)
    )
  }

  // Select all multipliers
  const selectAll = () => {
    setSelectedMultipliers([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  }

  // Clear all multipliers
  const clearAll = () => {
    setSelectedMultipliers([])
  }

  // Start game
  const startGame = () => {
    if (selectedMultipliers.length === 0) return
    setGameState('playing')
    setScore(0)
    setTotalQuestions(0)
    setTimer(0)
    setQuestion(generateQuestion(selectedMultipliers))
    setTriesLeft(3)
    setFeedback(null)
    setUserAnswer('')
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  // End game and go back to selection
  const endGame = () => {
    setGameState('select')
    setQuestion(null)
  }

  // Handle answer submission
  const handleSubmit = useCallback((e) => {
    e?.preventDefault()
    
    if (!isPlaying || userAnswer === '') return

    const numAnswer = parseInt(userAnswer, 10)
    
    if (numAnswer === question.answer) {
      // Correct!
      playFartSound()
      setFeedback('correct')
      setScore(s => s + 1)
      setTotalQuestions(t => t + 1)
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 1500)
      
      // Next question after delay
      setTimeout(() => {
        setQuestion(generateQuestion(selectedMultipliers))
        setTriesLeft(3)
        setFeedback(null)
        setUserAnswer('')
        inputRef.current?.focus()
      }, 1500)
    } else {
      // Wrong
      playWrongSound()
      const newTries = triesLeft - 1
      setTriesLeft(newTries)
      
      if (newTries === 0) {
        // Failed all tries
        setFeedback('failed')
        setTotalQuestions(t => t + 1)
        
        setTimeout(() => {
          setQuestion(generateQuestion(selectedMultipliers))
          setTriesLeft(3)
          setFeedback(null)
          setUserAnswer('')
          inputRef.current?.focus()
        }, 2500)
      } else {
        setFeedback('wrong')
        setUserAnswer('')
        setTimeout(() => {
          setFeedback(null)
          inputRef.current?.focus()
        }, 1000)
      }
    }
  }, [isPlaying, userAnswer, question?.answer, triesLeft, selectedMultipliers])

  // Keyboard enter to submit
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-400 to-orange-300 relative overflow-hidden">
      {/* Animated background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {decorativeEmojis.map((emoji, i) => (
          <div
            key={i}
            className="absolute text-4xl md:text-6xl opacity-20 animate-float"
            style={{
              left: `${(i * 10) % 90}%`,
              top: `${(i * 15) % 85}%`,
              animationDelay: `${i * 0.3}s`,
            }}
          >
            {emoji}
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-3 sm:p-4">
        {/* Header with score and timer */}
        <div className="w-full max-w-2xl mb-4 sm:mb-6">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl p-3 sm:p-4 flex justify-between items-center">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-2xl sm:text-3xl">⏱️</span>
              <span className="text-xl sm:text-2xl font-bold text-purple-600">{formatTime(timer)}</span>
            </div>
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="text-center">
                <div className="text-xs sm:text-sm text-gray-500">ניקוד</div>
                <div className="text-2xl sm:text-3xl font-black text-green-500">{score}</div>
              </div>
              <div className="text-center">
                <div className="text-xs sm:text-sm text-gray-500">שאלות</div>
                <div className="text-2xl sm:text-3xl font-black text-blue-500">{totalQuestions}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Multiplier selection screen */}
        {gameState === 'select' && (
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8 md:p-12 text-center w-full max-w-2xl animate-bounce-in mx-2">
            <div className="text-5xl sm:text-6xl mb-3 sm:mb-4">🧮</div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-3 sm:mb-4">
              משחק הכפל!
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-4 sm:mb-6">
              בחרו אילו מכפילים לתרגל:
            </p>
            
            {/* Multiplier selection grid */}
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-3 mb-6 justify-items-center">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                <button
                  key={num}
                  onClick={() => toggleMultiplier(num)}
                  className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-xl sm:text-2xl md:text-3xl font-black rounded-xl transition-all duration-200 transform active:scale-95 hover:scale-110 ${
                    selectedMultipliers.includes(num)
                      ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>

            {/* Select/Clear all buttons */}
            <div className="flex justify-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <button
                onClick={selectAll}
                className="bg-blue-100 text-blue-600 font-bold py-2 px-3 sm:px-4 rounded-xl hover:bg-blue-200 active:scale-95 transition-all text-sm sm:text-base"
              >
                ✅ בחר הכל
              </button>
              <button
                onClick={clearAll}
                className="bg-gray-100 text-gray-600 font-bold py-2 px-3 sm:px-4 rounded-xl hover:bg-gray-200 active:scale-95 transition-all text-sm sm:text-base"
              >
                ❌ נקה הכל
              </button>
            </div>

            {/* Selected multipliers display */}
            {selectedMultipliers.length > 0 && (
              <div className="bg-purple-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6">
                <div className="text-xs sm:text-sm text-purple-600 mb-2">מכפילים שנבחרו:</div>
                <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                  {selectedMultipliers.map(num => (
                    <span key={num} className="bg-purple-200 text-purple-800 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full font-bold text-sm sm:text-base">
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-yellow-100 rounded-xl sm:rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6 text-right">
              <div className="text-base sm:text-lg font-bold text-yellow-800 mb-2">📋 חוקי המשחק:</div>
              <ul className="text-yellow-700 space-y-1 text-sm sm:text-base">
                <li>✨ יש לכם 3 ניסיונות לכל שאלה</li>
                <li>🏆 על כל תשובה נכונה מקבלים נקודה</li>
                <li>💪 תנו את הכל!</li>
              </ul>
            </div>
            <button
              onClick={startGame}
              disabled={selectedMultipliers.length === 0}
              className={`text-white text-xl sm:text-2xl font-bold py-3 sm:py-4 px-8 sm:px-10 rounded-full shadow-lg transform transition-all duration-200 active:scale-95 ${
                selectedMultipliers.length === 0
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-400 to-green-600 hover:shadow-xl hover:scale-105 animate-pulse-glow'
              }`}
            >
              🚀 התחל לשחק!
            </button>
          </div>
        )}

        {/* Game screen */}
        {isPlaying && question && (
          <div className="w-full max-w-2xl px-1">
            {/* Question card */}
            <div className={`bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-6 md:p-10 text-center relative ${feedback === 'wrong' ? 'animate-shake' : ''}`}>
              {/* Confetti effect */}
              {showConfetti && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute text-3xl animate-confetti"
                      style={{
                        left: `${10 + (i * 7)}%`,
                        top: '50%',
                        animationDelay: `${i * 0.05}s`,
                      }}
                    >
                      {['🎉', '⭐', '🌟', '✨', '🎊'][i % 5]}
                    </div>
                  ))}
                  {/* Rotating success image */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <img 
                      src="./yael_nose.png" 
                      alt="Success!" 
                      className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 object-contain animate-spin-zoom"
                    />
                  </div>
                </div>
              )}

              {/* Tries indicator */}
              <div className="flex justify-center gap-1.5 sm:gap-2 mb-4 sm:mb-6">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-lg sm:text-xl transition-all duration-300 ${
                      i < triesLeft
                        ? 'bg-yellow-400 scale-100'
                        : 'bg-gray-200 scale-75'
                    }`}
                  >
                    {i < triesLeft ? '❤️' : '🖤'}
                  </div>
                ))}
                <span className="mr-2 text-gray-500 self-center text-sm sm:text-base">ניסיונות:</span>
              </div>

              {/* Question display */}
              <div className="mb-6 sm:mb-8">
                <div className="flex items-center justify-center gap-2 sm:gap-4 md:gap-6 text-4xl sm:text-5xl md:text-7xl font-black">
                  <span className="text-purple-600 bg-purple-100 px-3 sm:px-4 py-1 sm:py-2 rounded-xl sm:rounded-2xl">
                    {question.num1}
                  </span>
                  <span className="text-pink-500">×</span>
                  <span className="text-blue-600 bg-blue-100 px-3 sm:px-4 py-1 sm:py-2 rounded-xl sm:rounded-2xl">
                    {question.num2}
                  </span>
                  <span className="text-gray-400">=</span>
                  <span className="text-green-600">?</span>
                </div>
              </div>

              {/* Answer input */}
              <form onSubmit={handleSubmit} className="flex flex-col items-center gap-3 sm:gap-4">
                <input
                  ref={inputRef}
                  type="number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={feedback === 'correct' || feedback === 'failed'}
                  className="w-32 sm:w-40 md:w-52 text-center text-4xl sm:text-5xl md:text-6xl font-black border-4 border-purple-300 rounded-xl sm:rounded-2xl py-2 sm:py-3 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-200 transition-all bg-white disabled:bg-gray-100"
                  placeholder="?"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  disabled={feedback === 'correct' || feedback === 'failed' || userAnswer === ''}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl sm:text-2xl font-bold py-2.5 sm:py-3 px-6 sm:px-8 rounded-full shadow-lg hover:shadow-xl transform active:scale-95 hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  ✓ בדוק
                </button>
              </form>

              {/* Feedback */}
              {feedback && (
                <div className={`mt-4 sm:mt-6 p-3 sm:p-4 rounded-xl sm:rounded-2xl text-lg sm:text-2xl font-bold animate-bounce-in ${
                  feedback === 'correct'
                    ? 'bg-green-100 text-green-600'
                    : feedback === 'wrong'
                    ? 'bg-orange-100 text-orange-600'
                    : 'bg-red-100 text-red-600'
                }`}>
                  {feedback === 'correct' && (
                    <span>🎉 מעולה! תשובה נכונה!</span>
                  )}
                  {feedback === 'wrong' && (
                    <span>😅 לא נכון, נסו שוב!</span>
                  )}
                  {feedback === 'failed' && (
                    <span>
                      😔 התשובה הנכונה היא: 
                      <span className="text-2xl sm:text-3xl mx-2 bg-white px-3 py-1 rounded-xl">{question.answer}</span>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Stats bar */}
            <div className="mt-4 sm:mt-6 bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 flex justify-around items-center">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl mb-1">
                  {score === 0 ? '🌱' : score < 5 ? '🌿' : score < 10 ? '🌳' : '🏆'}
                </div>
                <div className="text-xs sm:text-sm text-gray-600">רמה</div>
              </div>
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-purple-600">
                  {totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0}%
                </div>
                <div className="text-xs sm:text-sm text-gray-600">אחוז הצלחה</div>
              </div>
              <button
                onClick={endGame}
                className="bg-red-100 text-red-600 font-bold py-1.5 sm:py-2 px-3 sm:px-4 rounded-lg sm:rounded-xl hover:bg-red-200 active:scale-95 transition-all text-sm sm:text-base"
              >
                🏠 סיום
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-white/80 text-center">
          <div className="text-2xl mb-2">
            {['🌟', '🎯', '📚', '🧠', '💫'][Math.floor(timer / 10) % 5]}
          </div>
          <p className="text-sm">תרגול עושה מושלם! 💪</p>
        </div>
      </div>
    </div>
  )
}

export default App
