# AI Tutoring Chatbot for India (सच-et AI)

A production-ready AI chatbot designed to teach first-time smartphone users in India how to use UPI, DigiLocker, and stay safe from scams.

## Features
- **Adaptive Learning**: Simplifies explanations if the user is confused.
- **Scam Analysis**: Paste a message, and the AI explains the risk.
- **UPI Simulation**: Step-by-step guidance on digital payments.
- **Accessibility**: Large buttons, clear Hindi/English text, high contrast.

## Setup Instructions

### Backend (FastAPI)
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Create a `.env` file in the root directory and add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_key_here
   ```
4. Run the server:
   ```bash
   python main.py
   ```

### Frontend (React + Vite)
1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Folder Structure
- `/backend`: FastAPI server, AI services, and knowledge base.
- `/frontend`: React application with accessibility-focused UI.
- `/data`: Knowledge base for teaching modules.

## Tech Stack
- **Frontend**: React (Vite), Vanilla CSS.
- **Backend**: FastAPI (Python).
- **AI**: Google Gemini 1.5 Flash.
