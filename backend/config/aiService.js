import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const AI_BASE_URL = process.env.AI_SERVICE_URL;

export const sendChatMessageToAI = async (consultationId, message) => {
  try {
    // FIX: Change 'consultation_id' to 'session_id' to match Flask validation requirements
    const response = await axios.post(`${AI_BASE_URL}/chat`, {
      session_id: consultationId, 
      message: message
    });
    return response.data;
  } catch (error) {
    console.error('❌ Error calling Flask AI /chat:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'AI Engine analysis failed.');
  }
};

export const finalizeClinicalSOAP = async (consultationId) => {
  try {
    // Note: If you add a /finalize endpoint to app.py later, ensure it maps to session_id too
    const response = await axios.post(`${AI_BASE_URL}/finalize`, {
      session_id: consultationId
    });
    return response.data;
  } catch (error) {
    console.error('❌ Error calling Flask AI /finalize:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'SOAP Note generation failed.');
  }
};