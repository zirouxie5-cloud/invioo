const { createWorker } = require('tesseract.js');

async function test() {
  console.log("Starting worker...");
  const worker = await createWorker('chi_sim');
  console.log("Worker created, recognizing...");
  // Using a dummy base64 or just not doing recognize
  await worker.terminate();
  console.log("Done");
}

test().catch(console.error);
