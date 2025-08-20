
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, AlertTriangle, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

const HealthcareChatbot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Hello! I'm your healthcare assistant. I can help answer questions about health, diseases, symptoms, and general medical information. Please remember that I'm here for informational purposes only and cannot replace professional medical advice. What health question can I help you with today?",
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showApiInput, setShowApiInput] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const isHealthcareRelated = (message: string): boolean => {
    const healthcareKeywords = [
      // General health terms
      'health', 'disease', 'symptom', 'pain', 'fever', 'cough', 'medicine', 'treatment',
      'doctor', 'hospital', 'clinic', 'medication', 'illness', 'sick', 'infection',
      'virus', 'bacteria', 'diagnosis', 'cure', 'therapy', 'prevention', 'vaccine',
      'medical', 'healthcare', 'wellness', 'nutrition', 'diet', 'exercise', 'mental health',
      
      // Body parts and systems
      'blood', 'pressure', 'heart', 'lung', 'stomach', 'liver', 'kidney', 'brain',
      'chest', 'throat', 'head', 'neck', 'back', 'arm', 'leg', 'foot', 'hand',
      'eye', 'ear', 'nose', 'mouth', 'tooth', 'teeth', 'skin', 'bone', 'muscle',
      
      // Common conditions and diseases
      'diabetes', 'hypertension', 'asthma', 'tuberculosis', 'malaria', 'dengue',
      'covid', 'flu', 'cold', 'pneumonia', 'bronchitis', 'arthritis', 'cancer',
      'stroke', 'migraine', 'headache', 'diarrhea', 'constipation', 'nausea',
      'vomiting', 'rash', 'itch', 'wound', 'cut', 'burn', 'fracture', 'sprain',
      
      // Symptoms
      'tired', 'fatigue', 'weakness', 'dizzy', 'nausea', 'vomit', 'swelling',
      'bleeding', 'bruise', 'sore', 'ache', 'cramp', 'numbness', 'tingling',
      'breathe', 'breathing', 'breath', 'swallow', 'appetite', 'weight loss',
      'weight gain', 'sleep', 'insomnia', 'nightmares', 'anxiety', 'depression',
      'stress', 'worry', 'panic', 'mood',
      
      // Medical procedures and care
      'surgery', 'operation', 'injection', 'vaccination', 'checkup', 'examination',
      'test', 'x-ray', 'scan', 'biopsy', 'prescription', 'dose', 'dosage',
      'side effect', 'allergy', 'reaction', 'emergency', 'first aid',
      
      // Reproductive and family health
      'pregnancy', 'pregnant', 'birth', 'delivery', 'baby', 'infant', 'child',
      'children', 'pediatric', 'elderly', 'senior', 'menstruation', 'period',
      'contraception', 'family planning',
      
      // Public health
      'epidemic', 'outbreak', 'contagious', 'hygiene', 'sanitation', 'water',
      'food safety', 'immunization', 'quarantine', 'isolation',
      
      // Animal bites and rural emergencies
      'dog bite', 'cat bite', 'snake bite', 'scorpion', 'spider bite', 'insect bite',
      'bee sting', 'wasp sting', 'mosquito bite', 'tick bite', 'rabies', 'venom',
      'poisonous', 'toxic', 'antivenom', 'bite', 'sting', 'animal attack',
      
      // Rural accidents and injuries
      'accident', 'fall', 'slip', 'trip', 'drowning', 'choking', 'suffocation',
      'electric shock', 'electrocution', 'poisoning', 'chemical burn', 'heat stroke',
      'dehydration', 'hypothermia', 'frostbite', 'sunburn', 'farm accident',
      'machinery accident', 'tool injury', 'blade cut', 'puncture wound',
      'broken bone', 'dislocation', 'concussion', 'head injury', 'spine injury',
      
      // Environmental and occupational hazards
      'pesticide', 'fertilizer', 'chemical exposure', 'dust inhalation', 'allergic reaction',
      'food poisoning', 'water contamination', 'plant poisoning', 'mushroom poisoning',
      'carbon monoxide', 'smoke inhalation', 'fire burn', 'explosion injury'
    ];
    
    const lowerMessage = message.toLowerCase();
    return healthcareKeywords.some(keyword => lowerMessage.includes(keyword));
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !apiKey.trim()) {
      if (!apiKey.trim()) {
        alert('Please enter your Gemini API key first.');
      }
      return;
    }

    if (!isHealthcareRelated(inputMessage)) {
      const nonHealthcareMessage: Message = {
        id: Date.now().toString(),
        content: "I'm specifically designed to help with healthcare and medical questions. Please ask me about health, diseases, symptoms, treatments, or general medical information. How can I assist you with a health-related question?",
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, nonHealthcareMessage]);
      setInputMessage('');
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are a healthcare assistant specifically designed to help rural communities with medical information. 
              
              IMPORTANT GUIDELINES:
              - Only answer healthcare, medical, and disease-related questions
              - Always include a disclaimer that this is for informational purposes only
              - Recommend consulting healthcare professionals for serious concerns
              - Provide practical, easy-to-understand advice suitable for rural settings
              - If asked about emergencies, always advise seeking immediate medical help
              - Focus on prevention, basic care, and when to seek professional help
              
              User question: ${inputMessage}
              
              Please provide a helpful, informative response while being mindful that this is for rural healthcare education.`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          }
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get response from Gemini API');
      }

      const data = await response.json();
      const botResponse = data.candidates[0]?.content?.parts[0]?.text || 'I apologize, but I could not generate a response. Please try asking your question differently.';

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: botResponse,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'I apologize, but I encountered an error while processing your request. Please check your API key and try again.',
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart className="h-8 w-8 text-red-500" />
            <h1 className="text-3xl font-bold text-gray-800">Rural Healthcare Assistant</h1>
          </div>
          <p className="text-gray-600">Get reliable healthcare information and guidance for rural communities</p>
        </div>

        {showApiInput && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                API Configuration Required
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  To use this healthcare chatbot, you need to provide your Google Gemini API key. 
                  Get one from the Google AI Studio.
                </p>
                <div className="flex gap-2">
                  <Input
                    type="password"
                    placeholder="Enter your Gemini API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    onClick={() => setShowApiInput(false)}
                    disabled={!apiKey.trim()}
                  >
                    Start Chatting
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="h-[600px] flex flex-col">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-6 w-6" />
              Healthcare Chat Assistant
            </CardTitle>
          </CardHeader>

          <Alert className="m-4 border-amber-200 bg-amber-50">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              <strong>Medical Disclaimer:</strong> This chatbot provides general health information only. 
              It is not a substitute for professional medical advice, diagnosis, or treatment. 
              Always consult qualified healthcare providers for medical concerns.
            </AlertDescription>
          </Alert>

          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!message.isUser && (
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[70%] p-3 rounded-lg ${
                      message.isUser
                        ? 'bg-blue-600 text-white ml-auto'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    <span className="text-xs opacity-70 mt-1 block">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  {message.isUser && (
                    <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0">
                      <User className="h-5 w-5 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-white" />
                  </div>
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex gap-2">
              <Input
                placeholder="Ask me about health, symptoms, diseases, or medical information..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading || showApiInput}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !inputMessage.trim() || showApiInput}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              This assistant is specialized for healthcare questions only
            </p>
          </div>
        </Card>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-green-700 mb-2">Sample Questions</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• What are the symptoms of malaria?</li>
                <li>• How to treat minor cuts and wounds?</li>
                <li>• When should I see a doctor for fever?</li>
                <li>• Basic first aid for snake bites</li>
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-blue-700 mb-2">Emergency Reminder</h3>
              <p className="text-sm text-gray-600">
                For medical emergencies, always contact local emergency services or visit the nearest healthcare facility immediately. This chatbot is for informational purposes only.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HealthcareChatbot;
