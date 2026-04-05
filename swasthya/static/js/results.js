// Results page functionality
class ResultsPage {
    constructor() {
        this.init();
    }

    init() {
        this.checkAuth();
        this.loadResults();
        this.setupEventListeners();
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

    loadResults() {
        const resultsData = sessionStorage.getItem('analysisResults');
        
        if (!resultsData) {
            // No results found, redirect back to symptoms page
            window.location.href = '/symptoms';
            return;
        }

        const data = JSON.parse(resultsData);
        this.displayAnalysisResults(data);
        this.displayHospitalResults(data);
    }

    displayAnalysisResults(data) {
        const analysisResults = document.getElementById('analysisResults');
        const analysis = data.analysis;

        const severityClass = `severity-${analysis.severity.toLowerCase()}`;
        
        analysisResults.innerHTML = `
            <div class="analysis-summary">
                <div class="symptoms-display">
                    <h3>Your Symptoms</h3>
                    <p>${data.symptoms}</p>
                </div>
                
                <div class="severity-assessment">
                    <h3>Severity Assessment</h3>
                    <div class="${severityClass}">Severity: ${analysis.severity}</div>
                </div>
                
                <div class="possible-conditions">
                    <h3>Possible Conditions</h3>
                    <ul>
                        ${analysis.conditions.map(condition => `<li>${condition}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="reasoning">
                    <h3>AI Analysis</h3>
                    <p>${analysis.reasoning}</p>
                </div>
                
                <div class="next-steps">
                    <h3>Recommended Next Steps</h3>
                    <ol>
                        ${analysis.next_steps.map(step => `<li>${step}</li>`).join('')}
                    </ol>
                </div>
                
                <div class="disclaimer">
                    <p><strong>Disclaimer:</strong> This AI analysis is for informational purposes only and should not replace professional medical advice. Please consult a healthcare provider for proper diagnosis and treatment.</p>
                </div>
            </div>
        `;
    }

    displayHospitalResults(data) {
        const hospitalResults = document.getElementById('hospitalResults');
        const hospitals = data.hospitals;

        hospitalResults.innerHTML = `
            <div class="hospital-list">
                ${hospitals.map(hospital => `
                    <div class="hospital-item">
                        <div class="hospital-name">${hospital.name}</div>
                        <div class="hospital-info">
                            <div>📍 ${hospital.address}</div>
                            <div>📞 ${hospital.phone}</div>
                            <div>📏 Distance: ${hospital.distance} km</div>
                        </div>
                        <div class="hospital-actions">
                            <button onclick="callHospital('${hospital.phone}')" class="btn btn-sm btn-primary">Call</button>
                            <button onclick="getDirections('${hospital.name}')" class="btn btn-sm btn-secondary">Directions</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    setupEventListeners() {
        // Additional event listeners if needed
    }
}

// Hospital interaction functions
function callHospital(phone) {
    // Remove any non-digit characters for tel: protocol
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    window.open(`tel:${cleanPhone}`, '_blank');
}

function getDirections(hospitalName) {
    // Open Google Maps with hospital name
    const query = encodeURIComponent(hospitalName + ' Delhi');
    window.open(`https://www.google.com/maps/search/${query}`, '_blank');
}

// Save results function
function saveResults() {
    const resultsData = sessionStorage.getItem('analysisResults');
    if (resultsData) {
        const data = JSON.parse(resultsData);
        
        // Save to permanent storage
        const savedResults = JSON.parse(localStorage.getItem('savedResults') || '[]');
        savedResults.push({
            ...data,
            savedAt: new Date().toISOString()
        });
        localStorage.setItem('savedResults', JSON.stringify(savedResults));
        
        alert('Results saved successfully!');
    }
}

// Print function
function printResults() {
    window.print();
}

// Initialize results page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('analysisResults')) {
        new ResultsPage();
    }
});
