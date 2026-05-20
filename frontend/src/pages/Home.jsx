// import React, { useContext, useEffect, useState, useRef } from 'react'
// import { userDataContext } from '../context/UserContext'
// import { useNavigate } from 'react-router-dom'
// import axios from 'axios'

// const Home = () => {
//   const { userData, setUserData, serverUrl, getGeminiResponse } = useContext(userDataContext)
//   const navigate = useNavigate()
//   const [latestAssistant, setLatestAssistant] = useState(null)
//   const [transcript, setTranscript] = useState("")
//   const [responseText, setResponseText] = useState("")
//   const [isListening, setIsListening] = useState(true)
//   const [isThinking, setIsThinking] = useState(false)
//   const [isSpeaking, setIsSpeaking] = useState(false)
//   const recognitionRef = useRef(null)
//   const shouldRestartRef = useRef(true)
//   const isSpeakingRef = useRef(false)

//   const speak = (text) => {
//     window.speechSynthesis.cancel()
//     setIsSpeaking(true)
//     isSpeakingRef.current = true
    
//     if (recognitionRef.current && isListening) {
//       try {
//         recognitionRef.current.stop()
//         setIsListening(false)
//       } catch (e) {}
//     }
    
//     const utterance = new SpeechSynthesisUtterance(text)
//     utterance.lang = 'en-US'
//     utterance.rate = 0.9
    
//     utterance.onend = () => {
//       setIsSpeaking(false)
//       isSpeakingRef.current = false
      
//       if (shouldRestartRef.current && recognitionRef.current) {
//         setTimeout(() => {
//           try {
//             recognitionRef.current.start()
//             setIsListening(true)
//           } catch (e) {}
//         }, 500)
//       }
//     }
    
//     utterance.onerror = () => {
//       setIsSpeaking(false)
//       isSpeakingRef.current = false
//     }
    
//     window.speechSynthesis.speak(utterance)
//     setResponseText(text)
//   }

//   const handleAction = (type, userInput) => {
//     if (type === "instagram_open") {
//       window.open('https://www.instagram.com/', '_blank')
//     } else if (type === "facebook_open") {
//       window.open('https://www.facebook.com/', '_blank')
//     } else if (type === "google_search") {
//       let query = userInput?.replace(/search|google/gi, '').trim() || "search"
//       window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank')
//     } else if (type === "youtube_search" || type === "youtube_play") {
//       let query = userInput?.replace(/play|search|youtube/gi, '').trim() || "music"
//       window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, '_blank')
//     } else if (type === "weather-show") {
//       let location = userInput?.replace(/weather|show|in/gi, '').trim() || "your city"
//       window.open(`https://www.google.com/search?q=weather+${encodeURIComponent(location)}`, '_blank')
//     } else if (type === "calculator_open") {
//       window.open('https://www.calculator.net/', '_blank')
//     }
//   }

//   const handleResponse = async (command) => {
//     try {
//       console.log("🚀 Sending command to assistant:", command);
//       setIsThinking(true)
//       setResponseText("")
      
//       const response = await getGeminiResponse(command)
//       console.log("🤖 Assistant response:", response)
      
//       setIsThinking(false)
      
//       if (response.response) {
//         speak(response.response)
//       } else {
//         speak("I didn't understand that. Can you please repeat?")
//       }
      
//       if (response.type && !["general", "get_date", "get_time", "get_day", "get_month"].includes(response.type)) {
//         setTimeout(() => {
//           handleAction(response.type, response.userInput || command)
//         }, 1000)
//       }
      
//     } catch (error) {
//       console.error("Error in handleResponse:", error)
//       setIsThinking(false)
//       speak("Sorry, I'm having trouble connecting.")
//     }
//   }

//   useEffect(() => {
//     if (userData?.arrayOfAssistants && userData.arrayOfAssistants.length > 0) {
//       const latest = userData.arrayOfAssistants[userData.arrayOfAssistants.length - 1]
//       setLatestAssistant(latest)
//       console.log("✅ Latest assistant loaded:", latest.assistantName);
//     } else {
//       console.log("⚠️ No assistants found for this user");
//       setLatestAssistant(null)
//     }
//   }, [userData])

//   const handleLogOut = async () => {
//     shouldRestartRef.current = false
//     if (recognitionRef.current) {
//       try {
//         recognitionRef.current.stop()
//       } catch (e) {}
//     }
//     try {
//       await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true })
//     } catch (error) {}
//     setUserData(null)
//     localStorage.removeItem('token')
//     localStorage.removeItem('userData')
//     navigate("/signin")
//   }

//   useEffect(() => {
//     const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
//     if (!SpeechRecognition) {
//       console.log("Speech recognition not supported")
//       return
//     }

//     const recognition = new SpeechRecognition()
//     recognition.continuous = true
//     recognition.lang = 'en-US'
//     recognition.interimResults = true

//     recognition.onstart = () => {
//       console.log("🎤 Listening...")
//       setIsListening(true)
//     }

//     recognition.onend = () => {
//       console.log("🎤 Stopped listening")
//       setIsListening(false)
//       if (!isSpeakingRef.current && shouldRestartRef.current && latestAssistant) {
//         setTimeout(() => {
//           try {
//             recognition.start()
//             setIsListening(true)
//           } catch (e) {}
//         }, 500)
//       }
//     }

//     recognition.onresult = async (event) => {
//       if (isSpeakingRef.current) return
      
//       const result = event.results[event.results.length - 1]
      
//       if (result.isFinal) {
//         const heardText = result[0].transcript.trim()
//         console.log("👂 Heard:", heardText)
//         setTranscript(heardText)

//         if (!latestAssistant) {
//           console.log("❌ No assistant created.");
//           speak("Please create an assistant first.");
//           return;
//         }

//         const wakeWord = latestAssistant.assistantName.toLowerCase()
//         const heardLower = heardText.toLowerCase()
        
//         console.log(`🔍 Wake word: "${wakeWord}"`);
//         console.log(`🔍 Heard text: "${heardLower}"`);
        
//         if (heardLower.includes(wakeWord)) {
//           console.log(`✅ Wake word "${wakeWord}" detected!`)
          
//           // Extract command after wake word
//           let command = heardLower;
          
//           // Find position of wake word
//           const wakeIndex = command.indexOf(wakeWord);
//           if (wakeIndex !== -1) {
//             command = command.substring(wakeIndex + wakeWord.length);
//           }
          
//           // Clean up the command
//           command = command
//             .replace(/^hey\s*/i, '')
//             .replace(/^,\s*/, '')
//             .replace(/,/g, '')
//             .replace(/\s+/g, ' ')
//             .trim();
          
//           console.log(`📝 Cleaned command: "${command}"`)
          
//           if (command && command.length > 0) {
//             await handleResponse(command)
//           } else {
//             speak(`Yes? How can I help you?`)
//           }
//         } else {
//           console.log(`⏸️ Ignoring - wake word "${wakeWord}" not detected`);
//         }
//       }
//     }

//     recognition.onerror = (e) => {
//       console.log("❌ Error:", e.error)
//       setIsListening(false)
//     }

//     recognitionRef.current = recognition
    
//     try {
//       recognition.start()
//     } catch (e) {
//       console.log("Start error:", e)
//     }

//     return () => {
//       shouldRestartRef.current = false
//       if (recognitionRef.current) {
//         try {
//           recognitionRef.current.stop()
//         } catch (e) {}
//       }
//       window.speechSynthesis.cancel()
//     }
//   }, [latestAssistant])

//   return (
//     <div className="h-screen w-full bg-gradient-to-t from-black to-[#020253] flex flex-col items-center justify-center">
      
//       <div className="absolute top-5 right-5 flex gap-3">
//         <button 
//           onClick={() => navigate('/dashboard')}
//           className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30"
//         >
//           Dashboard
//         </button>
//         <button 
//           onClick={handleLogOut}
//           className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30"
//         >
//           Logout
//         </button>
//       </div>
      
//       <div className="absolute top-5 left-5">
//         <div className={`px-3 py-1 rounded-full text-sm ${
//           isListening ? 'bg-green-500/20 text-green-400' : 
//           isSpeaking ? 'bg-yellow-500/20 text-yellow-400' :
//           isThinking ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-500/20 text-gray-400'
//         }`}>
//           {isListening ? '🎤 Listening...' : 
//            isSpeaking ? '🔊 Speaking...' : 
//            isThinking ? '🤔 Thinking...' : 'Idle'}
//         </div>
//       </div>
      
//       <div className={`w-[300px] h-[400px] rounded-2xl overflow-hidden shadow-2xl bg-white/10 backdrop-blur-sm transition-all ${
//         isListening ? 'ring-2 ring-green-500' : 
//         isSpeaking ? 'ring-2 ring-yellow-500' : 
//         isThinking ? 'ring-2 ring-purple-500' : ''
//       }`}>
//         {latestAssistant?.assistantImage ? (
//           <img 
//             src={latestAssistant.assistantImage} 
//             alt="Assistant" 
//             className="h-full w-full object-cover"
//           />
//         ) : (
//           <div className="h-full w-full flex items-center justify-center text-6xl">
//             🤖
//           </div>
//         )}
//       </div>
      
//       <h1 className='text-white text-2xl font-bold mt-6'>
//         {latestAssistant?.assistantName || "No Assistant Created"}
//       </h1>
      
//       {latestAssistant && (
//         <p className="text-gray-400 text-sm mt-2">
//           Say <span className="text-blue-400 font-bold">"{latestAssistant.assistantName}"</span> then your command
//         </p>
//       )}
      
//       {(responseText || isThinking) && (
//         <div className="mt-6 w-full max-w-md px-4">
//           <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl">
//             <p className="text-blue-300 text-sm font-semibold mb-1">
//               {isThinking ? '🤔 Thinking...' : 'Assistant says:'}
//             </p>
//             {!isThinking && (
//               <p className="text-white text-base">{responseText}</p>
//             )}
//           </div>
//         </div>
//       )}
      
//       {transcript && !isThinking && (
//         <div className="mt-4 w-full max-w-md px-4">
//           <div className="p-4 bg-gray-500/10 border border-gray-500/30 rounded-2xl">
//             <p className="text-gray-400 text-sm font-semibold mb-1">You said:</p>
//             <p className="text-white text-base">{transcript}</p>
//           </div>
//         </div>
//       )}
      
//       {!latestAssistant && (
//         <button
//           onClick={() => navigate('/customize')}
//           className="mt-6 px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600"
//         >
//           Create Your Assistant
//         </button>
//       )}
//     </div>
//   )
// }

// export default Home



import React, { useContext, useEffect, useState, useRef } from 'react'
import { userDataContext } from '../context/UserContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const Home = () => {
  const { userData, setUserData, serverUrl, getGeminiResponse } = useContext(userDataContext)
  const navigate = useNavigate()
  const [latestAssistant, setLatestAssistant] = useState(null)
  const [transcript, setTranscript] = useState("")
  const [responseText, setResponseText] = useState("")
  const [isListening, setIsListening] = useState(true)
  const [isThinking, setIsThinking] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isImageSmall, setIsImageSmall] = useState(false)
  const recognitionRef = useRef(null)
  const shouldRestartRef = useRef(true)

  const handleAction = (type, userInput) => {
    if (type === "instagram_open") {
      window.open('https://www.instagram.com/', '_blank')
    } else if (type === "facebook_open") {
      window.open('https://www.facebook.com/', '_blank')
    } else if (type === "google_search") {
      let query = userInput?.replace(/search|google/gi, '').trim() || "search"
      window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank')
    } else if (type === "youtube_search" || type === "youtube_play") {
      let query = userInput?.replace(/play|search|youtube/gi, '').trim() || "music"
      window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, '_blank')
    } else if (type === "weather-show") {
      let location = userInput?.replace(/weather|show|in/gi, '').trim() || "your city"
      window.open(`https://www.google.com/search?q=weather+${encodeURIComponent(location)}`, '_blank')
    } else if (type === "calculator_open") {
      window.open('https://www.calculator.net/', '_blank')
    }
  }

  const speak = (text) => {
    window.speechSynthesis.cancel()
    setIsSpeaking(true)
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.9
    
    utterance.onend = () => {
      setIsSpeaking(false)
      // Restart listening after speaking
      if (recognitionRef.current && shouldRestartRef.current) {
        try {
          recognitionRef.current.start()
          setIsListening(true)
          console.log("🎤 Listening restarted")
        } catch (e) {
          console.log("Restart error:", e)
        }
      }
    }
    
    window.speechSynthesis.speak(utterance)
    setResponseText(text)
  }

  const handleResponse = async (command) => {
    try {
      console.log("🚀 Command:", command);
      setIsThinking(true)
      setIsImageSmall(true)
      
      const response = await getGeminiResponse(command)
      console.log("🤖 Response:", response)
      
      setIsThinking(false)
      
      if (response.response) {
        speak(response.response)
      } else {
        speak("I didn't understand that. Can you please repeat?")
      }
      
      if (response.type && !["general", "get_date", "get_time", "get_day", "get_month"].includes(response.type)) {
        setTimeout(() => {
          handleAction(response.type, response.userInput || command)
        }, 1000)
      }
      
    } catch (error) {
      console.error("Error:", error)
      setIsThinking(false)
      speak("Sorry, I'm having trouble connecting.")
    }
  }

  const handleLogOut = async () => {
    shouldRestartRef.current = false
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch (e) {}
    }
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true })
    } catch (error) {}
    setUserData(null)
    localStorage.removeItem('token')
    localStorage.removeItem('userData')
    navigate("/signin")
  }

  useEffect(() => {
    if (userData?.arrayOfAssistants && userData.arrayOfAssistants.length > 0) {
      const latest = userData.arrayOfAssistants[userData.arrayOfAssistants.length - 1]
      setLatestAssistant(latest)
      console.log("✅ Assistant loaded:", latest.assistantName);
    } else {
      setLatestAssistant(null)
    }
  }, [userData])

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (!SpeechRecognition) {
      console.log("Speech recognition not supported")
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.lang = 'en-US'
    recognition.interimResults = true

    recognition.onstart = () => {
      console.log("🎤 Listening...")
      setIsListening(true)
    }

    recognition.onend = () => {
      console.log("🎤 Stopped")
      setIsListening(false)
      
      // Auto restart if not speaking and should restart
      if (!isSpeaking && shouldRestartRef.current && latestAssistant) {
        setTimeout(() => {
          if (!isSpeaking && shouldRestartRef.current) {
            try {
              recognition.start()
              console.log("🎤 Auto-restarted")
            } catch (e) {}
          }
        }, 500)
      }
    }

    recognition.onresult = async (event) => {
      if (isSpeaking) return
      
      const result = event.results[event.results.length - 1]
      
      if (result.isFinal) {
        const heardText = result[0].transcript.trim()
        console.log("👂 Heard:", heardText)
        setTranscript(heardText)

        if (!latestAssistant) {
          speak("Please create an assistant first.");
          return;
        }

        const wakeWord = latestAssistant.assistantName.toLowerCase()
        const heardLower = heardText.toLowerCase()
        
        if (heardLower.includes(wakeWord)) {
          console.log(`✅ Wake word "${wakeWord}" detected!`)
          
          // Stop listening while processing
          recognition.stop()
          setIsListening(false)
          
          // Reset image size for next command
          setIsImageSmall(false)
          
          // Extract command
          let command = heardLower.substring(heardLower.indexOf(wakeWord) + wakeWord.length)
          command = command.replace(/^(hey|,\s*)/i, '').trim()
          
          console.log(`📝 Command: "${command}"`)
          
          if (command && command.length > 0) {
            await handleResponse(command)
          } else {
            speak(`Yes? How can I help you?`)
          }
        }
      }
    }

    recognition.onerror = (e) => {
      console.log("❌ Error:", e.error)
      if (e.error === 'no-speech') {
        // Just continue listening
        setIsListening(true)
      }
    }

    recognitionRef.current = recognition
    
    // Start listening
    recognition.start()

    return () => {
      shouldRestartRef.current = false
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (e) {}
      }
      window.speechSynthesis.cancel()
    }
  }, [latestAssistant])

  return (
    <div className="h-screen w-full bg-gradient-to-t from-black to-[#020253] flex flex-col items-center justify-center">
      
      <div className="absolute top-5 right-5 flex gap-3">
        <button 
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30"
        >
          Dashboard
        </button>
        <button 
          onClick={handleLogOut}
          className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30"
        >
          Logout
        </button>
      </div>
      
      <div className="absolute top-5 left-5">
        <div className={`px-3 py-1 rounded-full text-sm ${
          isListening ? 'bg-green-500/20 text-green-400' : 
          isSpeaking ? 'bg-yellow-500/20 text-yellow-400' :
          isThinking ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-500/20 text-gray-400'
        }`}>
          {isListening ? '🎤 Listening...' : 
           isSpeaking ? '🔊 Speaking...' : 
           isThinking ? '🤔 Thinking...' : '⏸️ Idle'}
        </div>
      </div>
      
      {/* Image Container - changes size when speaking */}
      <div className={`transition-all duration-500 ${
        isImageSmall ? 'scale-75' : 'scale-100'
      }`}>
        <div className={`w-[300px] h-[400px] rounded-2xl overflow-hidden shadow-2xl bg-white/10 backdrop-blur-sm transition-all ${
          isListening ? 'ring-2 ring-green-500' : 
          isSpeaking ? 'ring-2 ring-yellow-500' : 
          isThinking ? 'ring-2 ring-purple-500' : ''
        }`}>
          {latestAssistant?.assistantImage ? (
            <img 
              src={latestAssistant.assistantImage} 
              alt="Assistant" 
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-6xl">
              🤖
            </div>
          )}
        </div>
      </div>
      
      <h1 className='text-white text-2xl font-bold mt-6'>
        {latestAssistant?.assistantName || "No Assistant Created"}
      </h1>
      
      {latestAssistant && (
        <p className="text-gray-400 text-sm mt-2">
          Say <span className="text-blue-400 font-bold">"{latestAssistant.assistantName}"</span> then your command
        </p>
      )}
      
      {(responseText || isThinking) && (
        <div className="mt-6 w-full max-w-md px-4">
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl">
            <p className="text-blue-300 text-sm font-semibold mb-1">
              {isThinking ? '🤔 Thinking...' : 'Assistant says:'}
            </p>
            {!isThinking && (
              <p className="text-white text-base">{responseText}</p>
            )}
          </div>
        </div>
      )}
      
      {transcript && !isThinking && (
        <div className="mt-4 w-full max-w-md px-4">
          <div className="p-4 bg-gray-500/10 border border-gray-500/30 rounded-2xl">
            <p className="text-gray-400 text-sm font-semibold mb-1">You said:</p>
            <p className="text-white text-base">{transcript}</p>
          </div>
        </div>
      )}
      
      {!latestAssistant && (
        <button
          onClick={() => navigate('/customize')}
          className="mt-6 px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600"
        >
          Create Your Assistant
        </button>
      )}
    </div>
  )
}

export default Home