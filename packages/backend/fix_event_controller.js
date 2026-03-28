const fs = require('fs');

let content = fs.readFileSync('src/controllers/forms.controller.ts', 'utf8');

const injection = `
  submitEventRegistration = asyncHandler(async (req: Request, res: Response) => {
    const data = await prisma.eventRegistration.create({
      data: req.body
    });
    res.status(201).json({ success: true, message: 'Successfully registered for event', data });
  });
`;

content = content.replace(/}\n*\s*export const formsController/, (match) => injection + match);

fs.writeFileSync('src/controllers/forms.controller.ts', content);
