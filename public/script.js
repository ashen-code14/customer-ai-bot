// DOM Elements
const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const chatMessages = document.getElementById('chatMessages');
const typingIndicator = document.getElementById('typingIndicator');
const clearChatBtn = document.getElementById('clearChat');
const apiStatus = document.getElementById('apiStatus');

// API Configuration
const API_URL = '/api/chat';

// Check API status
async function checkApiStatus() {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: 'test' })
        });
        
        if (response.ok || response.status === 400) {
            apiStatus.textContent = 'Connected';
            apiStatus.className = 'status-connected';
            return true;
        }
    } catch (error) {
        apiStatus.textContent = 'Disconnected';
        apiStatus.className = 'status-disconnected';
        return false;
    }
}

// Format timestamp
function formatTime() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Add message to chat
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    // Handle HTML content (for formatted responses)
    messageDiv.innerHTML = `
        <div class="message-content">${content}</div>
        <span class="timestamp">${formatTime()}</span>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show typing indicator
function showTyping() {
    typingIndicator.style.display = 'flex';
    chatMessages.appendChild(typingIndicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Hide typing indicator
function hideTyping() {
    typingIndicator.style.display = 'none';
}

// Send message to API
async function sendMessage(message) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message })
        });
        
        const data = await response.json();
        
        if (data.success) {
            return data.response;
        } else {
            throw new Error(data.error || 'Failed to get response');
        }
    } catch (error) {
        console.error('API Error:', error);
        return "I apologize, but I'm having trouble connecting right now. Please try again later.";
    }
}

// Handle form submission
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const message = userInput.value.trim();
    if (!message) return;
    
    // Add user message
    addMessage(message, true);
    userInput.value = '';
    
    // Show typing indicator
    showTyping();
    
    // Simulate realistic delay (1-2 seconds)
    const delay = Math.random() * 1000 + 1000;
    
    setTimeout(async () => {
        hideTyping();
        
        // Get bot response
        const response = await sendMessage(message);
        addMessage(response, false);
    }, delay);
});

// Clear chat
clearChatBtn.addEventListener('click', async () => {
    try {
        await fetch('/api/chat/history', { method: 'DELETE' });
    } catch (error) {
        console.error('Failed to clear chat history');
    }
    
    // Clear UI (keep only the welcome message)
    chatMessages.innerHTML = `
        <div class="message bot-message">
            <div class="message-content">
                <p>Hello! 👋 Welcome to our customer service.</p>
                <p>I'm here to help you with:</p>
                <ul>
                    <li>Order status and tracking</li>
                    <li>Product information</li>
                    <li>Returns and refunds</li>
                    <li>Technical support</li>
                    <li>Billing questions</li>
                </ul>
                <p>How can I assist you today?</p>
            </div>
            <span class="timestamp">${formatTime()}</span>
        </div>
    `;
});

// Auto-focus input on load
userInput.focus();

// Check API status on load
checkApiStatus();

// Handle Enter key in input
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.dispatchEvent(new Event('submit'));
    }
});

