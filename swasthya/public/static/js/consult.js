// Doctor Consultation functionality
class ConsultSystem {
    constructor() {
        this.recognition = null;
        this.init();
    }

    init() {
        this.checkAuth();
        this.loadConsultationHistory();
        this.setupEventListeners();
        this.initVoiceRecognition();
        this.addWelcomeMessage();
    }

    checkAuth() {
        if (!localStorage.getItem('userLoggedIn')) {
            window.location.href = '/';
            return;
        }
        this.updateUserEmail();
    }

    updateUserEmail() {
        const userEmail = localStorage.getItem('userEmail');
        const userEmailElements = document.querySelectorAll('#userEmail');
        userEmailElements.forEach(element => {
            if (element) element.textContent = userEmail || 'Guest';
        });
    }

    setupEventListeners() {
        const chatInput = document.getElementById('chatInput');
        const sendBtn = document.getElementById('sendBtn');
        const voiceChatBtn = document.getElementById('voiceChatBtn');

        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }

        if (sendBtn) {
            sendBtn.addEventListener('click', () => {
                this.sendMessage();
            });
        }

        if (voiceChatBtn) {
            voiceChatBtn.addEventListener('click', () => {
                this.toggleVoiceChat();
            });
        }
    }

    initVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-IN';

            this.recognition.onstart = () => {
                const voiceBtn = document.getElementById('voiceChatBtn');
                if (voiceBtn) {
                    voiceBtn.classList.add('recording');
                    voiceBtn.innerHTML = '<span class="icon">🔴</span>';
                }
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const chatInput = document.getElementById('chatInput');
                if (chatInput) {
                    chatInput.value = transcript;
                    this.sendMessage();
                }
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.stopVoiceRecording();
            };

            this.recognition.onend = () => {
                this.stopVoiceRecording();
            };
        }
    }

    toggleVoiceChat() {
        if (this.recognition) {
            if (this.recognition.isRecognizing) {
                this.recognition.stop();
            } else {
                this.recognition.start();
            }
        }
    }

    stopVoiceRecording() {
        const voiceBtn = document.getElementById('voiceChatBtn');
        if (voiceBtn) {
            voiceBtn.classList.remove('recording');
            voiceBtn.innerHTML = '<span class="icon">🎤</span>';
        }
    }

    addWelcomeMessage() {
        // Welcome message is already in HTML, but we can add timestamp
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages && chatMessages.children.length === 1) {
            const timestamp = new Date().toLocaleTimeString();
            const firstMessage = chatMessages.children[0];
            const timeDiv = document.createElement('div');
            timeDiv.className = 'message-time';
            timeDiv.textContent = timestamp;
            firstMessage.appendChild(timeDiv);
        }
    }

    sendMessage() {
        const chatInput = document.getElementById('chatInput');
        const message = chatInput.value.trim();

        if (!message) {
            return;
        }

        // Add user message
        this.addMessage(message, 'user');
        
        // Clear input
        chatInput.value = '';

        // Save to history
        this.saveToHistory(message);

        // Simulate AI response (in real app, this would call an AI service)
        setTimeout(() => {
            const response = this.generateAIResponse(message);
            this.addMessage(response, 'bot');
        }, 1000 + Math.random() * 1000); // Random delay 1-2 seconds
    }

    addMessage(message, sender) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = sender === 'user' ? '👤' : '🤖';
        
        const content = document.createElement('div');
        content.className = 'message-content';
        
        const messageText = document.createElement('p');
        messageText.textContent = message;
        content.appendChild(messageText);
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = new Date().toLocaleTimeString();
        content.appendChild(timeDiv);
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    generateAIResponse(userMessage) {
        const message = userMessage.toLowerCase();
        
        // Simple rule-based responses for demo
        if (message.includes('headache')) {
            return "Headaches can be caused by various factors including stress, dehydration, lack of sleep, or medical conditions. For mild headaches, try resting in a quiet room, drinking water, and taking over-the-counter pain relievers if appropriate. If headaches are severe, frequent, or accompanied by other symptoms, please consult a healthcare provider.";
        } else if (message.includes('fever')) {
            return "Fever is your body's natural response to infection. For adults, a temperature above 100.4°F (38°C) is considered a fever. Stay hydrated, rest, and consider over-the-counter fever reducers. Seek medical attention if fever is very high (above 103°F/39.4°C), lasts more than 3 days, or is accompanied by severe symptoms.";
        } else if (message.includes('stomach') || message.includes('pain')) {
            return "Stomach pain can have many causes, from indigestion to more serious conditions. Try to identify any patterns with food intake, stress, or activities. For mild pain, rest and avoid heavy foods. Seek immediate medical attention if pain is severe, persistent, or accompanied by fever, vomiting, or other concerning symptoms.";
        } else if (message.includes('diabetes')) {
            return "Diabetes is a chronic condition affecting how your body processes blood sugar. Key management includes regular monitoring of blood glucose, maintaining a healthy diet, regular exercise, and taking medications as prescribed. Regular check-ups with your healthcare provider are essential for proper management.";
        } else if (message.includes('hypertension') || message.includes('blood pressure')) {
            return "Hypertension (high blood pressure) often has no symptoms but can lead to serious health issues. Management includes a low-sodium diet, regular exercise, stress management, maintaining a healthy weight, and taking prescribed medications. Regular monitoring is crucial for effective management.";
        } else if (message.includes('nutrition') || message.includes('diet')) {
            return "Good nutrition is fundamental to health. Focus on a balanced diet rich in fruits, vegetables, whole grains, lean proteins, and healthy fats. Limit processed foods, sugar, and excessive salt. Stay hydrated and practice portion control. Consider consulting a registered dietitian for personalized advice.";
        } else if (message.includes('exercise')) {
            return "Regular exercise provides numerous health benefits including improved cardiovascular health, better mood, stronger muscles and bones, and weight management. Aim for at least 150 minutes of moderate aerobic activity or 75 minutes of vigorous activity weekly, plus strength training twice a week. Always consult your healthcare provider before starting a new exercise program.";
        } else if (message.includes('mental health')) {
            return "Mental health is as important as physical health. Practice stress management through mindfulness, meditation, or yoga. Maintain social connections, get adequate sleep, and don't hesitate to seek professional help if you're experiencing persistent anxiety, depression, or other mental health concerns.";
        } else if (message.includes('vaccination') || message.includes('vaccine')) {
            return "Vaccinations are crucial for preventing serious infectious diseases. Keep your immunizations up to date including flu shots, COVID-19 boosters, and other recommended vaccines based on your age and health conditions. Consult your healthcare provider about your specific vaccination needs.";
        } else if (message.includes('emergency') || message.includes('urgent')) {
            return "For medical emergencies, please call 108 (Indian emergency number) or go to the nearest emergency department immediately. Don't wait for online consultation if you experience chest pain, difficulty breathing, severe bleeding, loss of consciousness, or other life-threatening symptoms.";
        } else {
            return "Thank you for your question. Based on the information you've provided, I recommend consulting with a healthcare professional for personalized medical advice. While I can provide general health information, I'm not a substitute for professional medical care. Is there a specific health topic you'd like to know more about?";
        }
    }

    saveToHistory(message) {
        const history = JSON.parse(localStorage.getItem('consultationHistory') || '[]');
        history.push({
            userMessage: message,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 10 consultations
        if (history.length > 10) {
            history.shift();
        }
        
        localStorage.setItem('consultationHistory', JSON.stringify(history));
        this.updateConsultationHistory();
    }

    loadConsultationHistory() {
        const history = JSON.parse(localStorage.getItem('consultationHistory') || '[]');
        this.updateConsultationHistory(history);
    }

    updateConsultationHistory(history = null) {
        const historyDiv = document.getElementById('consultationHistory');
        if (!historyDiv) return;

        if (!history) {
            history = JSON.parse(localStorage.getItem('consultationHistory') || '[]');
        }

        if (history.length === 0) {
            historyDiv.innerHTML = '<p class="no-data">No previous consultations</p>';
            return;
        }

        const recentHistory = history.slice(-5).reverse();
        historyDiv.innerHTML = recentHistory.map(consultation => `
            <div class="history-item">
                <div class="history-message">${consultation.userMessage.substring(0, 50)}...</div>
                <div class="history-time">${new Date(consultation.timestamp).toLocaleDateString()}</div>
            </div>
        `).join('');
    }
}

// Quick message function
function sendQuickMessage(message) {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.value = message;
        const consultSystem = new ConsultSystem();
        consultSystem.sendMessage();
    }
}

// Initialize consult system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('chatMessages')) {
        new ConsultSystem();
    }
});

// Make sendQuickMessage available globally
window.sendQuickMessage = sendQuickMessage;
