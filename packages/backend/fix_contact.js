const fs = require('fs');
const path = require('path');

const API_CONSTANTS = `
import axios from 'axios';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const BASE_URL = API_URL.endsWith('/api/v1') ? API_URL : \`\${API_URL}/api/v1\`;
`;

const fullPath = path.resolve('../frontend/src/views/ContactSupport.tsx');
let content = fs.readFileSync(fullPath, 'utf8');

if (!content.includes('import axios from')) {
  content = content.replace(/(import .*;\n)+/, (match) => match + API_CONSTANTS);
}

const mockSubmitRegex = /const handleSubmit = \(e: React\.FormEvent\) => \{\n\s*e\.preventDefault\(\);\n\s*console\.log\('Form submitted:', formData\);\n\s*\/\/\s*Handle form submission\n\s*alert\('Message sent! We will respond within 24 hours\.'\);/g;

if (mockSubmitRegex.test(content)) {
  content = content.replace(mockSubmitRegex, `const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(\`\${BASE_URL}/contact\`, formData);
      alert('Message sent! We will respond within 24 hours.');
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Failed to send message. Please try again later.');
      return;
    }`);
  fs.writeFileSync(fullPath, content);
  console.log('Fixed ContactSupport.tsx');
} else {
  console.log('Regex missed or already fixed in ContactSupport.tsx');
}
