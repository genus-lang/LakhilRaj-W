const https = require('https');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  try {
    const html = await fetchUrl('https://lakhilrajwelfarefoundation.com/admin-login');
    const jsFiles = html.match(/\/_next\/static\/chunks\/[a-zA-Z0-9.-]+\.js/g);
    if (!jsFiles) {
      console.log('No JS files found');
      return;
    }
    const uniqueJsFiles = [...new Set(jsFiles)];
    
    for (const file of uniqueJsFiles) {
      const jsUrl = `https://lakhilrajwelfarefoundation.com${file}`;
      const jsCode = await fetchUrl(jsUrl);
      
      // Look for any string that looks like a URL used for the API
      const apiMatches = jsCode.match(/https?:\/\/[a-zA-Z0-9.-]+(?:\/api\/v1)?/g);
      if (apiMatches) {
        const uniqueMatches = [...new Set(apiMatches)];
        // Filter out common react/nextjs urls
        const filtered = uniqueMatches.filter(u => !u.includes('reactjs.org') && !u.includes('w3.org') && !u.includes('localhost'));
        if (filtered.length > 0) {
          console.log(`Found in ${file}:`, filtered);
        }
      }
    }
    console.log('Search complete.');
  } catch (error) {
    console.log('Error:', error);
  }
}

main();
