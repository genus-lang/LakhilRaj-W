const fs = require('fs');
const path = require('path');

const API_CONSTANTS = `
import axios from 'axios';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const BASE_URL = API_URL.endsWith('/api/v1') ? API_URL : \`\${API_URL}/api/v1\`;
`;

const fullPath = path.resolve('../frontend/src/views/Events.tsx');
let content = fs.readFileSync(fullPath, 'utf8');

if (!content.includes('import axios from')) {
  content = content.replace(/(import .*;\n)+/, (match) => match + API_CONSTANTS);
}

const mockSubmitRegex = /e\.preventDefault\(\);\n\s*\/\/ Simulate form submission\n\s*console\.log\('Registration submitted:', formData, selectedEvent\);\n\s*setFormSubmitted\(true\);\n\s*setTimeout\(\(\) => \{\n\s*setShowRegistrationForm\(false\);\n\s*setFormData\(\{ name: '', email: '', phone: '', message: '' \}\);\n\s*\}, 2000\);/g;

if (mockSubmitRegex.test(content)) {
  content = content.replace(mockSubmitRegex, `e.preventDefault();
      try {
        await axios.post(\`\${BASE_URL}/forms/event-registration\`, {
          ...formData,
          eventId: selectedEvent ? selectedEvent.id : null,
          eventName: selectedEvent ? selectedEvent.title : 'General'
        });
        setFormSubmitted(true);
        setTimeout(() => {
          setShowRegistrationForm(false);
          setFormData({ name: '', email: '', phone: '', message: '' });
        }, 2000);
      } catch (error) {
        console.error('Error submitting form:', error);
        alert('Failed to submit application. Please try again.');
        return;
      }`);
      
  // Also we need to make handleFormSubmit async
  content = content.replace(/const handleFormSubmit = \(e: React\.FormEvent\) => \{/, "const handleFormSubmit = async (e: React.FormEvent) => {");

  fs.writeFileSync(fullPath, content);
  console.log('Fixed Events.tsx');
} else {
  console.log('Regex missed or already fixed in Events.tsx');
}
