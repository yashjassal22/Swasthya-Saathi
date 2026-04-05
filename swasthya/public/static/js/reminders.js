// Medication Reminders functionality
class ReminderSystem {
    constructor() {
        this.init();
    }

    init() {
        this.checkAuth();
        this.loadReminders();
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

    setupEventListeners() {
        const reminderForm = document.getElementById('reminderForm');
        if (reminderForm) {
            reminderForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addReminder();
            });
        }
    }

    loadReminders() {
        const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
        this.displayReminders(reminders);
        this.displayReminderHistory(reminders);
    }

    displayReminders(reminders) {
        const remindersList = document.getElementById('remindersList');
        const activeReminders = reminders.filter(r => r.active !== false);

        if (activeReminders.length === 0) {
            remindersList.innerHTML = '<p class="no-data">No reminders set</p>';
            return;
        }

        remindersList.innerHTML = activeReminders.map(reminder => `
            <div class="reminder-item" data-id="${reminder.id}">
                <div class="reminder-info">
                    <div class="reminder-medicine">${reminder.medicineName} - ${reminder.dosage}</div>
                    <div class="reminder-time">⏰ ${reminder.time}</div>
                    <div class="reminder-phone">📱 ${reminder.phoneNumber}</div>
                    ${reminder.notes ? `<div class="reminder-notes">📝 ${reminder.notes}</div>` : ''}
                </div>
                <div class="reminder-actions">
                    <button onclick="sendReminderNow('${reminder.id}')" class="btn btn-sm btn-primary">Send Now</button>
                    <button onclick="toggleReminder('${reminder.id}')" class="btn btn-sm btn-secondary">
                        ${reminder.active ? 'Pause' : 'Resume'}
                    </button>
                    <button onclick="deleteReminder('${reminder.id}')" class="btn btn-sm btn-danger">Delete</button>
                </div>
            </div>
        `).join('');
    }

    displayReminderHistory(reminders) {
        const historyDiv = document.getElementById('reminderHistory');
        const history = reminders
            .filter(r => r.sentHistory && r.sentHistory.length > 0)
            .sort((a, b) => new Date(b.lastSent) - new Date(a.lastSent))
            .slice(0, 5);

        if (history.length === 0) {
            historyDiv.innerHTML = '<p class="no-data">No reminder history</p>';
            return;
        }

        historyDiv.innerHTML = history.map(reminder => `
            <div class="history-item">
                <div class="history-medicine">${reminder.medicineName}</div>
                <div class="history-time">Last sent: ${new Date(reminder.lastSent).toLocaleString()}</div>
                <div class="history-count">Sent ${reminder.sentHistory.length} times</div>
            </div>
        `).join('');
    }

    addReminder() {
        const medicineName = document.getElementById('medicineName').value.trim();
        const dosage = document.getElementById('dosage').value.trim();
        const time = document.getElementById('reminderTime').value;
        const phoneNumber = document.getElementById('phoneNumber').value.trim();
        const notes = document.getElementById('notes').value.trim();

        if (!medicineName || !dosage || !time || !phoneNumber) {
            alert('Please fill in all required fields');
            return;
        }

        const reminder = {
            id: Date.now().toString(),
            medicineName,
            dosage,
            time,
            phoneNumber,
            notes,
            active: true,
            createdAt: new Date().toISOString(),
            sentHistory: []
        };

        const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
        reminders.push(reminder);
        localStorage.setItem('reminders', JSON.stringify(reminders));

        // Clear form
        document.getElementById('reminderForm').reset();
        
        // Refresh display
        this.loadReminders();
        
        alert('Reminder added successfully!');
    }

    async sendReminderNow(reminderId) {
        const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
        const reminder = reminders.find(r => r.id === reminderId);
        
        if (!reminder) {
            alert('Reminder not found');
            return;
        }

        const message = `Medication Reminder: ${reminder.medicineName} (${reminder.dosage}) - Time: ${reminder.time}${reminder.notes ? '\nNotes: ' + reminder.notes : ''}`;

        try {
            const response = await fetch('/api/send-sms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    to: reminder.phoneNumber,
                    message: message
                })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Update reminder history
                reminder.sentHistory.push({
                    sentAt: new Date().toISOString(),
                    messageId: data.message_id || 'demo'
                });
                reminder.lastSent = new Date().toISOString();
                
                // Save updated reminders
                localStorage.setItem('reminders', JSON.stringify(reminders));
                
                // Refresh display
                this.loadReminders();
                
                alert('SMS reminder sent successfully!');
            } else {
                alert('Failed to send SMS: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error sending SMS:', error);
            alert('Network error. Please try again.');
        }
    }

    toggleReminder(reminderId) {
        const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
        const reminder = reminders.find(r => r.id === reminderId);
        
        if (reminder) {
            reminder.active = !reminder.active;
            localStorage.setItem('reminders', JSON.stringify(reminders));
            this.loadReminders();
        }
    }

    deleteReminder(reminderId) {
        if (!confirm('Are you sure you want to delete this reminder?')) {
            return;
        }

        const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
        const filteredReminders = reminders.filter(r => r.id !== reminderId);
        localStorage.setItem('reminders', JSON.stringify(filteredReminders));
        this.loadReminders();
    }
}

// Test SMS function
async function testSMS() {
    const phoneNumber = prompt('Enter phone number to test SMS (include country code, e.g., +91XXXXXXXXXX):');
    
    if (!phoneNumber) {
        return;
    }

    const testMessage = 'This is a test SMS from Swasthya Saathi medication reminder system.';

    try {
        const response = await fetch('/api/send-sms', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                to: phoneNumber,
                message: testMessage
            })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            alert('Test SMS sent successfully!');
        } else {
            alert('Test SMS failed: ' + (data.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error sending test SMS:', error);
        alert('Network error. Please try again.');
    }
}

// Modal functions for SMS confirmation
function showSMSModal(reminderId) {
    const modal = document.getElementById('smsModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.dataset.reminderId = reminderId;
    }
}

function closeSMSModal() {
    const modal = document.getElementById('smsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function sendSMSNow() {
    const modal = document.getElementById('smsModal');
    const reminderId = modal.dataset.reminderId;
    
    if (reminderId) {
        const reminderSystem = new ReminderSystem();
        reminderSystem.sendReminderNow(reminderId);
    }
    
    closeSMSModal();
}

// Global functions for HTML onclick handlers
window.sendReminderNow = function(reminderId) {
    const reminderSystem = new ReminderSystem();
    reminderSystem.sendReminderNow(reminderId);
};

window.toggleReminder = function(reminderId) {
    const reminderSystem = new ReminderSystem();
    reminderSystem.toggleReminder(reminderId);
};

window.deleteReminder = function(reminderId) {
    const reminderSystem = new ReminderSystem();
    reminderSystem.deleteReminder(reminderId);
};

window.testSMS = testSMS;

// Initialize reminder system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('reminderForm')) {
        new ReminderSystem();
    }
});
