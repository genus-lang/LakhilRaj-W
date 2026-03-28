const fs = require('fs');
const path = require('path');

const API_CONSTANTS = `
import axios from 'axios';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const BASE_URL = API_URL.endsWith('/api/v1') ? API_URL : \`\${API_URL}/api/v1\`;
`;

function processFile(filePath, endpointUrl) {
  const fullPath = path.resolve('../frontend/src/views', filePath);
  if (!fs.existsSync(fullPath)) return console.log('Not found:', filePath);
  let content = fs.readFileSync(fullPath, 'utf8');

  if (!content.includes('import axios from')) {
    content = content.replace(/(import .*;\n)+/, (match) => match + API_CONSTANTS);
  }

  const simulateRegex = /\/\/\s*Simulate API call\s*\n\s*await new Promise\(resolve => setTimeout\(resolve, 2000\)\);/;
  if (simulateRegex.test(content)) {
    content = content.replace(simulateRegex, `try {
        await axios.post(\`\${BASE_URL}/forms/${endpointUrl}\`, formData);
      } catch (error) {
        console.error('Error submitting form:', error);
        alert('Failed to submit application. Please try again.');
        setIsSubmitting(false);
        return;
      }`);
    fs.writeFileSync(fullPath, content);
    console.log('Fixed', filePath);
  } else {
    console.log('Skipped', filePath);
  }
}

processFile('Internship.tsx', 'internship');
processFile('CampusAmbassador.tsx', 'campus-ambassador');
processFile('VolunteerWithUs.tsx', 'volunteer');
processFile('Mentor.tsx', 'mentor');
processFile('CorporatePartnership.tsx', 'partnership');
processFile('RequestWorkshop.tsx', 'workshop');

