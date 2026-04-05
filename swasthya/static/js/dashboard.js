// Dashboard functionality
class Dashboard {
    constructor() {
        this.init();
    }

    init() {
        this.loadDashboardData();
        this.setupEventListeners();
    }

    loadDashboardData() {
        this.updateUserEmail();
        this.loadSymptomHistory();
        this.loadReminders();
        this.updateStats();
    }

    updateUserEmail() {
        const userEmail = localStorage.getItem('userEmail');
        const userEmailElements = document.querySelectorAll('#userEmail');
        userEmailElements.forEach(element => {
            if (element) element.textContent = userEmail || 'Guest';
        });
    }

    loadSymptomHistory() {
        const symptomHistory = document.getElementById('symptomHistory');
        const history = JSON.parse(localStorage.getItem('symptomHistory') || '[]');
        
        if (history.length === 0) {
            symptomHistory.innerHTML = '<p class="no-data">No symptom checks yet</p>';
            return;
        }

        const recentHistory = history.slice(-3).reverse();
        symptomHistory.innerHTML = recentHistory.map(item => `
            <div class="history-item">
                <div class="history-date">${new Date(item.timestamp).toLocaleDateString()}</div>
                <div class="history-symptoms">${item.symptoms.substring(0, 100)}...</div>
                <div class="history-severity severity-${item.severity.toLowerCase()}">${item.severity}</div>
            </div>
        `).join('');
    }

    loadReminders() {
        const reminderList = document.getElementById('reminderList');
        const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
        
        const activeReminders = reminders.filter(r => r.active !== false);
        
        if (activeReminders.length === 0) {
            reminderList.innerHTML = '<p class="no-data">No reminders set</p>';
            return;
        }

        reminderList.innerHTML = activeReminders.slice(0, 3).map(reminder => `
            <div class="reminder-item">
                <div class="reminder-info">
                    <div class="reminder-medicine">${reminder.medicineName}</div>
                    <div class="reminder-time">${reminder.time} - ${reminder.dosage}</div>
                </div>
                <div class="reminder-actions">
                    <button onclick="toggleReminder('${reminder.id}')" class="btn btn-sm btn-secondary">
                        ${reminder.active ? 'Pause' : 'Resume'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateStats() {
        const history = JSON.parse(localStorage.getItem('symptomHistory') || '[]');
        const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
        const consultations = JSON.parse(localStorage.getItem('consultationHistory') || '[]');
        
        document.getElementById('totalChecks').textContent = history.length;
        document.getElementById('activeReminders').textContent = reminders.filter(r => r.active !== false).length;
        document.getElementById('consultations').textContent = consultations.length;
    }

    setupEventListeners() {
        // Auto-refresh dashboard data every 30 seconds
        setInterval(() => {
            this.updateStats();
        }, 30000);
    }
}

// Toggle reminder status
function toggleReminder(reminderId) {
    const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    const reminder = reminders.find(r => r.id === reminderId);
    
    if (reminder) {
        reminder.active = !reminder.active;
        localStorage.setItem('reminders', JSON.stringify(reminders));
        location.reload(); // Simple refresh to update UI
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Only initialize dashboard if on dashboard page
    if (document.getElementById('dashboardSection')) {
        new Dashboard();
    }
});
