// Symptom Checker functionality
class SymptomChecker {
    constructor() {
        this.currentLocation = { lat: 28.6139, lng: 77.2090 }; // Default Delhi
        this.recognition = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initVoiceRecognition();
        this.checkAuth();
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
        // Symptom form submission
        const symptomForm = document.getElementById('symptomForm');
        if (symptomForm) {
            symptomForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.analyzeSymptoms();
            });
        }

        // Voice input button
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => {
                this.toggleVoiceInput();
            });
        }

        // Location button
        const locationBtn = document.getElementById('locationBtn');
        if (locationBtn) {
            locationBtn.addEventListener('click', () => {
                this.getLocation();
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
                this.updateVoiceStatus('Listening... Speak now');
                document.getElementById('voiceBtn').classList.add('recording');
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const symptomsTextarea = document.getElementById('symptoms');
                symptomsTextarea.value = transcript;
                this.updateVoiceStatus('Voice input captured!');
                setTimeout(() => this.updateVoiceStatus(''), 3000);
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.updateVoiceStatus('Voice input failed. Please try again.');
                setTimeout(() => this.updateVoiceStatus(''), 3000);
            };

            this.recognition.onend = () => {
                document.getElementById('voiceBtn').classList.remove('recording');
            };
        } else {
            console.warn('Speech recognition not supported');
            if (document.getElementById('voiceBtn')) {
                document.getElementById('voiceBtn').style.display = 'none';
            }
        }
    }

    toggleVoiceInput() {
        if (this.recognition) {
            if (this.recognition.isRecognizing) {
                this.recognition.stop();
            } else {
                this.recognition.start();
            }
        }
    }

    updateVoiceStatus(message) {
        const voiceStatus = document.getElementById('voiceStatus');
        if (voiceStatus) {
            voiceStatus.textContent = message;
        }
    }

    getLocation() {
        const locationStatus = document.getElementById('locationStatus');
        const locationBtn = document.getElementById('locationBtn');
        
        locationStatus.textContent = 'Getting location...';
        locationBtn.disabled = true;

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.currentLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    locationStatus.textContent = `Location found: ${this.currentLocation.lat.toFixed(4)}, ${this.currentLocation.lng.toFixed(4)}`;
                    locationBtn.disabled = false;
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    locationStatus.textContent = 'Location denied. Using default (Delhi)';
                    this.currentLocation = { lat: 28.6139, lng: 77.2090 };
                    locationBtn.disabled = false;
                }
            );
        } else {
            locationStatus.textContent = 'Geolocation not supported. Using default (Delhi)';
            this.currentLocation = { lat: 28.6139, lng: 77.2090 };
            locationBtn.disabled = false;
        }
    }

    async analyzeSymptoms() {
        const symptoms = document.getElementById('symptoms').value.trim();
        const language = document.getElementById('language').value;

        if (!symptoms) {
            alert('Please describe your symptoms');
            return;
        }

        this.showLoading(true);

        try {
            const response = await fetch('/triage', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    symptoms: symptoms,
                    language: language,
                    location: this.currentLocation
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Save to history
                this.saveToHistory(data);
                // Redirect to results page
                this.redirectToResults(data);
            } else {
                alert(data.error || 'Analysis failed. Please try again.');
            }
        } catch (error) {
            console.error('Error analyzing symptoms:', error);
            alert('Network error. Please check your connection and try again.');
        } finally {
            this.showLoading(false);
        }
    }

    saveToHistory(data) {
        const history = JSON.parse(localStorage.getItem('symptomHistory') || '[]');
        history.push({
            symptoms: data.symptoms,
            severity: data.analysis.severity,
            timestamp: data.timestamp,
            conditions: data.analysis.conditions
        });
        localStorage.setItem('symptomHistory', JSON.stringify(history));
    }

    redirectToResults(data) {
        // Store results temporarily for results page
        sessionStorage.setItem('analysisResults', JSON.stringify(data));
        window.location.href = '/results';
    }

    showLoading(show) {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.style.display = show ? 'flex' : 'none';
        }
    }
}

// Ayushman eligibility checker
async function checkAyushman() {
    const cardNumber = document.getElementById('ayushmanCard').value.trim();
    const resultDiv = document.getElementById('ayushmanResult');

    if (!cardNumber) {
        resultDiv.innerHTML = '<p style="color: red;">Please enter Ayushman card number</p>';
        return;
    }

    resultDiv.innerHTML = '<p>Checking eligibility...</p>';

    try {
        const response = await fetch('/ayushman/check', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                card_number: cardNumber
            })
        });

        const data = await response.json();

        if (response.ok) {
            if (data.eligible) {
                resultDiv.innerHTML = `
                    <div style="color: green; font-weight: bold;">
                        ✅ ${data.message}
                    </div>
                `;
            } else {
                resultDiv.innerHTML = `
                    <div style="color: red;">
                        ❌ ${data.message}
                    </div>
                `;
            }
        } else {
            resultDiv.innerHTML = `<p style="color: red;">Error: ${data.error}</p>`;
        }
    } catch (error) {
        console.error('Error checking Ayushman eligibility:', error);
        resultDiv.innerHTML = '<p style="color: red;">Network error. Please try again.</p>';
    }
}

// Clear form function
function clearForm() {
    document.getElementById('symptoms').value = '';
    document.getElementById('language').value = 'en';
    document.getElementById('voiceStatus').textContent = '';
    document.getElementById('locationStatus').textContent = '';
}

// Initialize symptom checker when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('symptomForm')) {
        new SymptomChecker();
    }
});
