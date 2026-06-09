const https = require('https');

async function testOCRSpace() {
  const postData = 'apikey=helloworld&language=chs&base64Image=data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
  
  const options = {
    hostname: 'api.ocr.space',
    path: '/parse/image',
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = https.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => console.log('Response:', res.statusCode, body));
  });
  
  req.on('error', (e) => console.error(e));
  req.write(postData);
  req.end();
}

testOCRSpace();
