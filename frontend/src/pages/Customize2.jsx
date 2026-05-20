

import React, { useContext, useState } from 'react'
import { userDataContext } from '../context/UserContext'
import { useNavigate } from 'react-router-dom'
import { MdKeyboardBackspace } from "react-icons/md";
import axios from 'axios';

const Customize2 = () => {
  const { 
    userData, 
    setUserData, 
    serverUrl,
    selectedImage,
    frontendImage,
    backendImage
  } = useContext(userDataContext);
  
  const [assistantName, setAssistantName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const handleCreateAssistant = async () => {
    // Validation
    if (!assistantName.trim()) {
      setError("Please enter your assistant's name!")
      return
    }
    
    if (assistantName.length < 2) {
      setError("Assistant name must be at least 2 characters!")
      return
    }
    
    if (!selectedImage && !frontendImage && !backendImage) {
      setError("Please select an image first!")
      setTimeout(() => navigate('/customize'), 1500)
      return
    }
    
    setError("")
    setIsLoading(true);

    try {
      let formData = new FormData()
      formData.append("assistantName", assistantName.trim())
      
      // Determine if we should send a file or a URL
      const isUploadedImage = selectedImage && selectedImage.startsWith('blob:');
      
      if (isUploadedImage && backendImage) {
        // It's a custom uploaded image
        formData.append("assistantImage", backendImage)
        console.log("📤 Sending uploaded file")
      } else if (selectedImage) {
        // It's a gallery image (send URL as string)
        formData.append("assistantImageUrl", selectedImage)
        console.log("🔗 Sending gallery image URL")
      } else {
        setError("Please select an image first")
        setIsLoading(false)
        return
      }
      
      const token = localStorage.getItem('token')
      
      const result = await axios.post(`${serverUrl}/api/user/upload`, formData, {
        withCredentials: true,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        timeout: 30000 // 30 second timeout
      })

      console.log("API Response:", result.data)
      
      if (result.data.user) {
        setUserData(result.data.user)
        localStorage.setItem('userData', JSON.stringify(result.data.user))
      }
      
      // Success message
      alert(`✨ Assistant "${assistantName}" created successfully!`)
      navigate('/')
      
    } catch(error) {
      console.error("❌ Full Error Object:", error)
      
      let errorMessage = "Error creating assistant. Please try again."
      
      if (error.response) {
        // Server responded with an error
        console.log("Error response data:", error.response.data)
        console.log("Error status:", error.response.status)
        errorMessage = error.response.data.message || error.response.data.error || `Server Error (${error.response.status})`
      } else if (error.request) {
        // Request was made but no response received
        console.log("Error request:", error.request)
        errorMessage = "No response from server. Please check if your backend is running."
      } else {
        // Something else happened
        console.log("Error message:", error.message)
        errorMessage = error.message
      }
      
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  };
  
  return (
    <div className="h-screen w-full bg-gradient-to-t from-black to-[#020253] flex flex-col items-center justify-center overflow-hidden relative">
      <MdKeyboardBackspace 
        className='absolute top-[30px] left-[30px] text-white cursor-pointer w-[25px] h-[25px] hover:text-blue-400 transition' 
        onClick={() => navigate("/customize")}
      />
      
      <h1 className="text-white mb-[40px] text-[30px] text-center">
       Enter Your <span className="text-blue-400"> Assistant Name</span>
      </h1>
      
      <input
        type="text"
        placeholder="eg: Jarvis, Alexa, etc."
        className="w-full max-w-lg h-14 outline-none border-2 border-white bg-transparent 
          text-white placeholder-gray-300 px-5 rounded-full text-lg text-center
          focus:border-blue-400 transition duration-300"
        onChange={(e) => {
          setAssistantName(e.target.value)
          if (error) setError("")
        }} 
        value={assistantName}
        autoFocus
        disabled={isLoading}
      />
      
      {/* Error Message */}
      {error && (
        <div className="mt-4 px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm text-center max-w-lg">
          ⚠️ {error}
        </div>
      )}
      
      {/* Character Count */}
      {assistantName && (
        <p className="text-gray-500 text-xs mt-2">
          {assistantName.length} characters
        </p>
      )}
      
      {assistantName && (
        <button 
          className={`min-w-[300px] h-[60px] mt-[30px] 
            text-black font-semibold cursor-pointer bg-white 
            rounded-full text-[19px] hover:bg-gray-200 transition 
            disabled:opacity-50 disabled:cursor-not-allowed
            flex items-center justify-center gap-2`}
          onClick={handleCreateAssistant}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              Creating...
            </>
          ) : (
            '✨ Finally Create Your Assistant →'
          )}
        </button>
      )}
      
      {/* Preview Section */}
      {selectedImage && (
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-center">
          <p className="text-gray-400 text-xs mb-2">Selected Image Preview</p>
          <img 
            src={selectedImage} 
            alt="Preview" 
            className="w-16 h-16 rounded-lg object-cover border-2 border-blue-400"
          />
        </div>
      )}
    </div>
  )
}

export default Customize2