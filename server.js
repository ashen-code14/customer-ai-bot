const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files
app.use(express.static('public'));

// Customer service knowledge base
const knowledgeBase = {
    greetings: [
        "Hello! Welcome to our customer service. How can I assist you today?",
        "Hi there! I'm here to help. What can I do for you?",
        "Welcome! I'm your virtual assistant. How may I help you?"
    ],
    farewell: [
        "Thank you for contacting us! Have a great day!",
        "It was my pleasure helping you. Goodbye!",
        "Thank you for your time. Feel free to reach out anytime!"
    ],
    help: [
        "I can help you with:\n• Order status and tracking\n• Product information\n• Returns and refunds\n• Technical support\n• Billing questions\n\nJust describe your issue and I'll assist you!"
    ],
    orders: {
        keywords: ['order', 'track', 'shipping', 'delivery', 'package'],
        responses: [
            "I'd be happy to help with your order! Could you please provide your order number?",
            "For order tracking, please visit our tracking page or provide your order number.",
            "I can check your order status. Could you share your order number?"
        ]
    },
    returns: {
        keywords: ['return', 'refund', 'exchange', 'cancel'],
        responses: [
            "I understand you want to return a product. Our return policy allows returns within 30 days of purchase.",
            "For returns and refunds, please provide your order number and the item you'd like to return.",
            "We offer hassle-free returns! Would you like me to start a return process for you?"
        ]
    },
    billing: {
        keywords: ['bill', 'payment', 'invoice', 'charge', 'price'],
        responses: [
            "For billing inquiries, I can help review your invoices and charges.",
            "Could you provide your account email to check your billing information?",
            "I understand you have a billing question. How can I assist you?"
        ]
    },
    technical: {
        keywords: ['error', 'bug', 'issue', 'problem', 'broken', 'not working'],
        responses: [
            "I'm sorry you're experiencing technical issues. Could you describe the problem in detail?",
            "Let's troubleshoot this together. What steps have you tried so far?",
            "I can help with technical support. Please describe the issue you're facing."
        ]
    },
    thanks: [
        "You're welcome! Is there anything else I can help you with?",
        "My pleasure! Feel free to ask if you need anything else.",
        "Glad I could help! Any other questions?"
    ],
    default: [
        "I understand. Let me help you with that.",
        "I see. Could you provide more details so I can assist you better?",
        "Thank you for sharing that. I'm here to help - can you tell me more?"
    ]
};

// AI-powered response using HuggingFace (fallback to keyword-based)
async function generateResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    // Try HuggingFace API first (free tier)
    try {
        const response = await fetch('https://api-inference.huggingface.co/models/facebook/blenderbot-400m-distill', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer hf_demo',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: `You are a helpful customer service chatbot. Respond politely and concisely. Customer: ${userMessage}`
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data && data[0] && data[0].generated_text) {
                return data[0].generated_text;
            }
        }
    } catch (error) {
        console.log('Using keyword-based response');
    }
    
    // Fallback to keyword-based response system
    return getKeywordResponse(message);
}

function getKeywordResponse(message) {
    // Check for greetings
    if (message.match(/hi|hello|hey|greetings/)) {
        return knowledgeBase.greetings[Math.floor(Math.random() * knowledgeBase.greetings.length)];
    }
    
    // Check for farewell
    if (message.match(/bye|goodbye|see you|thank you|thanks for helping/)) {
        return knowledgeBase.farewell[Math.floor(Math.random() * knowledgeBase.farewell.length)];
    }
    
    // Check for thanks
    if (message.match(/thank|thanks|appreciate/)) {
        return knowledgeBase.thanks[Math.floor(Math.random() * knowledgeBase.thanks.length)];
    }
    
    // Check for help request
    if (message.match(/help|what can you do|assist/)) {
        return knowledgeBase.help;
    }
    
    // Check for order-related queries
    for (const keyword of knowledgeBase.orders.keywords) {
        if (message.includes(keyword)) {
            return knowledgeBase.orders.responses[Math.floor(Math.random() * knowledgeBase.orders.responses.length)];
        }
    }
    
    // Check for return/refund queries
    for (const keyword of knowledgeBase.returns.keywords) {
        if (message.includes(keyword)) {
            return knowledgeBase.returns.responses[Math.floor(Math.random() * knowledgeBase.returns.responses.length)];
        }
    }
    
    // Check for billing queries
    for (const keyword of knowledgeBase.billing.keywords) {
        if (message.includes(keyword)) {
            return knowledgeBase.billing.responses[Math.floor(Math.random() * knowledgeBase.billing.responses.length)];
        }
    }
    
    // Check for technical issues
    for (const keyword of knowledgeBase.technical.keywords) {
        if (message.includes(keyword)) {
            return knowledgeBase.technical.responses[Math.floor(Math.random() * knowledgeBase.technical.responses.length)];
        }
    }
    
    // Default response
    return knowledgeBase.default[Math.floor(Math.random() * knowledgeBase.default.length)];
}

// API endpoint for chatbot
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        
        if (!message || message.trim() === '') {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        const response = await generateResponse(message);
        
        res.json({
            success: true,
            response: response,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error generating response:', error);
        res.status(500).json({ error: 'Failed to generate response' });
    }
});

// Get chat history (in-memory for demo)
let chatHistory = [];

app.get('/api/chat/history', (req, res) => {
    res.json({ history: chatHistory });
});

app.post('/api/chat/history', (req, res) => {
    const { role, content } = req.body;
    if (role && content) {
        chatHistory.push({ role, content, timestamp: new Date().toISOString() });
        // Keep only last 50 messages
        if (chatHistory.length > 50) {
            chatHistory = chatHistory.slice(-50);
        }
        res.json({ success: true });
    } else {
        res.status(400).json({ error: 'Invalid message format' });
    }
});

app.delete('/api/chat/history', (req, res) => {
    chatHistory = [];
    res.json({ success: true, message: 'Chat history cleared' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Customer Service Chatbot API running on http://localhost:${PORT}`);
    console.log(`API Endpoint: POST http://localhost:${PORT}/api/chat`);
});

