import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read environment variables from .env.local
const envPath = path.join(__dirname, '../.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

// Parse environment variables
const env = {};
envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    env[key.trim()] = valueParts.join('=').replace(/"/g, '').trim();
  }
});

// Test different API endpoints
const testEndpoints = async () => {
  const baseUrl = env.base_url || 'https://api-inference.modelscope.cn';
  const apiKey = env.API_KEY;
  const modelName = env.model_name;

  console.log('='.repeat(60));
  console.log('API Endpoint Testing');
  console.log('='.repeat(60));
  console.log(`Base URL: ${baseUrl}`);
  console.log(`API Key: ${apiKey ? apiKey.substring(0, 20) + '...' : 'Not found'}`);
  console.log(`Model: ${modelName}`);
  console.log('');

  // Define different endpoints to test
  const endpoints = [
    `${baseUrl}/chat/completions`,
    `${baseUrl}/v1/chat/completions`,
    `${baseUrl.replace('api-inference.modelscope.cn', 'dashscope.aliyuncs.com/compatible-mode')}/v1/chat/completions`,
    `${baseUrl}/api/v1/services/aigc/text-generation/generation`,
    'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions'
  ];

  const testPayload = {
    model: modelName,
    messages: [
      {
        role: 'system',
        content: 'You are a helpful assistant.'
      },
      {
        role: 'user',
        content: 'Say "Hello World" in JSON format.'
      }
    ],
    temperature: 0.5
  };

  // Test each endpoint
  for (const endpoint of endpoints) {
    console.log(`\nTesting: ${endpoint}`);
    console.log('-'.repeat(40));

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(testPayload)
      });

      console.log(`Status: ${response.status} ${response.statusText}`);

      const responseText = await response.text();

      if (response.ok) {
        try {
          const data = JSON.parse(responseText);
          console.log('✅ Success!');
          if (data.choices && data.choices[0]?.message?.content) {
            console.log('Response:', data.choices[0].message.content);
          }
        } catch (e) {
          console.log('✅ Success (non-JSON response):');
          console.log(responseText.substring(0, 200) + (responseText.length > 200 ? '...' : ''));
        }
      } else {
        console.log('❌ Error:');
        try {
          const errorData = JSON.parse(responseText);
          console.log(JSON.stringify(errorData, null, 2));
        } catch (e) {
          console.log(responseText.substring(0, 200) + (responseText.length > 200 ? '...' : ''));
        }
      }
    } catch (error) {
      console.log('❌ Network Error:', error.message);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('Test Complete');
  console.log('='.repeat(60));
};

// Run the test
testEndpoints().catch(console.error);