import express from 'express';
import Consultation from '../models/Consultation.js';
import { sendChatMessageToAI, finalizeClinicalSOAP } from '../config/aiService.js';

const router = express.Router();

// 1. Initialize a brand new session mapping
router.post('/consultation/start', async (req, res) => {
  try {
    const newConsultation = new Consultation({
      status: 'active',
      messages: []
    });
    const saved = await newConsultation.save();
    return res.status(201).json({ consultation_id: saved._id });
  } catch (error) {
    console.error('❌ Failed to initiate consultation instance:', error.message);
    return res.status(500).json({ error: 'Failed to initiate consultation instance' });
  }
});

// 2. Process incoming patient turns via the Flask layer
router.post('/patient/chat', async (req, res) => {
  // Safe extraction: supports both snake_case (Flask standard) and camelCase (React standard)
  const consultation_id = req.body.consultation_id || req.body.consultationId;
  const { message } = req.body;

  if (!consultation_id || !message) {
    return res.status(400).json({ 
      error: 'Missing required validation payload parameters. Ensure both consultation_id and message are present.' 
    });
  }

  try {
    // Look up current record in MongoDB
    const consultation = await Consultation.findById(consultation_id);
    if (!consultation) return res.status(404).json({ error: 'Session not found' });

    // Save human input locally to database history
    consultation.messages.push({ role: 'user', content: message });
    await consultation.save();

    // Call the external Flask deployment microservice on Render
    const aiResponse = await sendChatMessageToAI(consultation_id, message);
    
    // 🔍 DEBUG LOG: Prints the exact object structure returned by Render to your terminal
    console.log("=== Flask AI Raw Response ===", aiResponse);

    // Map the payload schema over safely to match your exact MongoDB database layout
    consultation.priority = {
      level: aiResponse?.priority?.level || 'Low Risk',
      reason: aiResponse?.priority?.reason || ''
    };

    consultation.clinicalData = {
      chiefComplaint: aiResponse?.extracted_data?.chief_complaint || '',
      symptoms: aiResponse?.extracted_data?.symptoms || [],
      duration: aiResponse?.extracted_data?.duration || '',
      age: aiResponse?.extracted_data?.age || null,
      gender: aiResponse?.extracted_data?.gender || '',
      medicalHistory: aiResponse?.extracted_data?.medical_history || [],
      currentMedications: aiResponse?.extracted_data?.current_medications || [],
      allergies: aiResponse?.extracted_data?.allergies || []
    };

    consultation.missingInformation = aiResponse?.missing_information || [];
    consultation.followupQuestion = aiResponse?.followup_question || '';
    consultation.summary = aiResponse?.summary || '';
    
    if (aiResponse?.consultation_completed) {
      consultation.status = 'completed';
    }

    // Save AI agent response text to the dialogue trace array if one exists
    if (aiResponse?.followup_question) {
      consultation.messages.push({ role: 'assistant', content: aiResponse.followup_question });
    }

    const updatedDoc = await consultation.save();
    return res.status(200).json(updatedDoc);

  } catch (error) {
    // 🔍 DEBUG LOG: Tells you exactly what line inside the try block failed
    console.error("❌ Route handling crash caught:", error.message);
    return res.status(500).json({ error: error.message });
  }
});

// 3. Compile structural SOAP targets
router.post('/consultation/end', async (req, res) => {
  const consultation_id = req.body.consultation_id || req.body.consultationId;

  if (!consultation_id) {
    return res.status(400).json({ error: 'Missing required consultation_id parameter.' });
  }

  try {
    const consultation = await Consultation.findById(consultation_id);
    if (!consultation) return res.status(404).json({ error: 'Session not found' });

    // Run final compile query loop to the AI layer
    const finalizedData = await finalizeClinicalSOAP(consultation_id);
    
    console.log("=== Flask AI Finalize Raw Response ===", finalizedData);

    consultation.status = 'completed';
    consultation.summary = finalizedData?.summary || '';
    consultation.soapNote = {
      S: finalizedData?.soap_note?.S || '',
      O: finalizedData?.soap_note?.O || '',
      A: finalizedData?.soap_note?.A || '',
      P: finalizedData?.soap_note?.P || ''
    };

    const closedDoc = await consultation.save();
    return res.status(200).json(closedDoc);

  } catch (error) {
    console.error("❌ SOAP note finalization crash caught:", error.message);
    return res.status(500).json({ error: error.message });
  }
});

export default router;