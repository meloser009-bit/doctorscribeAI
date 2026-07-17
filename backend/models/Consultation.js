import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const ConsultationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false }, // optional for guest sessions
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
  priority: {
    level: { type: String, default: 'Low Risk' },
    reason: { type: String, default: '' }
  },
  clinicalData: {
    chiefComplaint: { type: String, default: '' },
    symptoms: [{ type: String }],
    duration: { type: String, default: '' },
    age: { type: Number, default: null },
    gender: { type: String, default: '' },
    medicalHistory: [{ type: String }],
    currentMedications: [{ type: String }],
    allergies: [{ type: String }]
  },
  messages: [MessageSchema],
  missingInformation: [{ type: String }],
  followupQuestion: { type: String, default: '' },
  summary: { type: String, default: '' },
  soapNote: {
    S: { type: String, default: '' },
    O: { type: String, default: '' },
    A: { type: String, default: '' },
    P: { type: String, default: '' }
  }
}, { timestamps: true });

export default mongoose.model('Consultation', ConsultationSchema);