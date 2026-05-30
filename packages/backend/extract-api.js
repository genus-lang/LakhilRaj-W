const https = require('https');

https.get('https://lakhilrajwelfarefoundation.com/', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const urls = data.match(/https?:\/\/[a-zA-Z0-9.-]+\.up\.railway\.app\/api\/v1/g);
    if (urls) {
      console.log('Found API URL:', [...new Set(urls)]);
    } else {
      console.log('No Railway URL found in the HTML. Maybe it is in a JS chunk.');
      const jsFiles = data.match(/\/_next\/static\/chunks\/[a-zA-Z0-9.-]+\.js/g);
      console.log('JS files to check:', jsFiles ? jsFiles.slice(0, 5) : 'none');
    }
  });
});
