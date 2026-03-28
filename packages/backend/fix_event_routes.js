const fs = require('fs');

let content = fs.readFileSync('src/routes/forms.routes.ts', 'utf8');

const injection = `
router.post('/event-registration', formsController.submitEventRegistration);
`;

content = content.replace(/export default router;/, (match) => injection + "\n" + match);

fs.writeFileSync('src/routes/forms.routes.ts', content);
