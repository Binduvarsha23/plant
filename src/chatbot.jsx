import React, { useState, useEffect, useRef } from 'react';
import './chatbot.css'; // Make sure to add the CSS for the floating effect

const Chatbot = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [currentSpeech, setCurrentSpeech] = useState(null);

  const chatContainerRef = useRef(null); // Reference for chatbot container

  // Function to send message to the Flask backend
  async function sendMessage(message) {
    setChatHistory((prevHistory) => [
      ...prevHistory,
      { sender: 'You', text: message }
    ]);

    const response = await fetch("http://127.0.0.1:5000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const result = await response.json();
    setChatHistory((prevHistory) => [
      ...prevHistory,
      { sender: 'AI', text: result.response }
    ]);
    speakText(result.response);
  }

  // Text-to-Speech function
  function speakText(text, lang = "te-IN") {
    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = lang;
    speech.rate = 1;
    setCurrentSpeech(speech);
    window.speechSynthesis.speak(speech);
  }

  // Speech-to-Text (Voice Input)
  function startVoiceInput() {
    const recognitionInstance = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognitionInstance.lang = "te-IN";
    setRecognition(recognitionInstance);

    recognitionInstance.onresult = function(event) {
      const voiceInput = event.results[0][0].transcript;
      setUserInput(voiceInput);
      sendMessage(voiceInput);
    };

    recognitionInstance.start();
  }

  function stopVoiceInput() {
    if (recognition) {
      recognition.stop();
    }
  }

  function stopSpeech() {
    if (currentSpeech) {
      window.speechSynthesis.cancel();
    }
  }

  const handleSend = () => {
    if (userInput) {
      sendMessage(userInput);
      setUserInput('');
    }
  };

  const clearChat = () =>{
    setChatHistory([]);
    }
  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
  };

  // **Detect outside click to close chatbot**
  useEffect(() => {
    function handleClickOutside(event) {
      if (chatContainerRef.current && !chatContainerRef.current.contains(event.target)) {
        setIsChatOpen(false);
      }
    }

    if (isChatOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isChatOpen]);

  return (
    <div>
      <div className="chat-bubble" onClick={toggleChat}>
        💬
      </div>

      {isChatOpen && (
        <div className="chat-container" ref={chatContainerRef}>
          <div className="chatbox">
            {chatHistory.map((message, index) => (
              <p key={index}><strong>{message.sender}:</strong> {message.text}</p>
            ))}
          </div>
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Type or speak your question..."
          />
          <button onClick={handleSend}>Send</button>
          <button onClick={startVoiceInput}>🎤 Speak</button>
          <button onClick={stopSpeech}>Stop Speech</button>
          <button onClick={clearChat}>Clear</button>
          <button onClick={stopVoiceInput}>Stop Voice Input</button>
        </div>
      )}
    </div>
  );
};

export default Chatbot;