# Customer Service AI Chatbot

A modern, intelligent chatbot for customer service with REST API integration.

## Features

- 🤖 **AI-Powered Responses** - Uses HuggingFace API with fallback to intelligent keyword-based responses
- 💬 **Real-time Chat** - Instant messaging with typing indicators
- 🎨 **Modern UI** - Clean, professional design with smooth animations
- 📱 **Responsive** - Works on desktop and mobile devices
- 🔌 **REST API** - Full API integration for custom implementations

## Quick Start

1. **Install Dependencies:**
   ```bash
   cd customer-service-chatbot
   npm install
   ```

2. **Start the Server:**
   ```bash
   npm start
   ```

3. **Open in Browser:**
   Navigate to `http://localhost:3000`

## API Endpoints

### POST /api/chat
Send a message to the chatbot.

**Request:**
```json
{
  "message": "Hello, I need help with my order"
}
```

**Response:**
```json
{
  "success": true,
  "response": "I'd be happy to help with your order!",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### GET /api/chat/history
Get chat history.

### DELETE /api/chat/history
Clear chat history.

## Customer Service Capabilities

The chatbot can assist with:
- 📦 Order status and tracking
- 🛍️ Product information
- ↩️ Returns and refunds
- 🔧 Technical support
- 💳 Billing questions

## Customization

### Modify Responses
Edit the `knowledgeBase` object in `server.js` to customize responses:

```javascript
const knowledgeBase = {
    greetings: ["Your custom greeting"],
    // Add more custom responses...
};
```

### Change AI Model
Update the HuggingFace API call in `server.js`:

```javascript
const response = await fetch('https://api-inference.huggingface.co/models/YOUR_MODEL', {
    headers: { 'Authorization': 'Bearer YOUR_API_KEY' }
});
```

## Tech Stack

- **Backend:** Node.js, Express
- **Frontend:** HTML, CSS, JavaScript
- **AI:** HuggingFace Transformers (with fallback)

## License

MIT

