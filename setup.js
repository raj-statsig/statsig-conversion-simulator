#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🎯 Statsig Conversion Event Simulator Setup');
console.log('==========================================');
console.log('This will help you set up the simulator step by step.\n');

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function setup() {
  try {
    console.log('Step 1: Get your Statsig keys');
    console.log('1. Go to https://console.statsig.com');
    console.log('2. Select your project');
    console.log('3. Go to Settings → API Keys');
    console.log('4. Copy your Server Key (starts with "secret-")');
    console.log('5. Copy your Client Key (starts with "client-")\n');

    const serverKey = await askQuestion('Enter your Server Key: ');
    const clientKey = await askQuestion('Enter your Client Key: ');

    if (!serverKey.startsWith('secret-') || !clientKey.startsWith('client-')) {
      console.log('❌ Invalid keys! Make sure they start with "secret-" and "client-"');
      process.exit(1);
    }

    // Update the statsigAuth.ts file
    const authContent = `export const STATSIG_CONFIG = {
  serverKey: "${serverKey}",
  clientKey: "${clientKey}",
};

export const getStatsigKey = (isServer: boolean = true): string => {
  return isServer ? STATSIG_CONFIG.serverKey : STATSIG_CONFIG.clientKey;
};
`;

    fs.writeFileSync('shared/statsigAuth.ts', authContent);
    console.log('✅ Statsig keys saved!\n');

    console.log('Step 2: Choose your simulation type');
    console.log('1. Default (E-commerce: visit → cart → purchase)');
    console.log('2. E-commerce (Detailed: page → product → cart → checkout → purchase)');
    console.log('3. SaaS (Landing → signup → trial → subscription)');

    const simType = await askQuestion('Choose simulation type (1-3): ');
    
    let configName = 'default';
    switch(simType) {
      case '2':
        configName = 'ecommerce';
        break;
      case '3':
        configName = 'saas';
        break;
      default:
        configName = 'default';
    }

    const numUsers = await askQuestion('How many users to simulate? (default: 1000): ');
    const userCount = numUsers || '1000';

    console.log('\nStep 3: Running the simulation...');
    console.log(`Configuration: ${configName}`);
    console.log(`Users: ${userCount}`);
    console.log('==========================================\n');

    // Update user count in config if needed
    if (userCount !== '1000') {
      const configPath = 'simulation/config.ts';
      let configContent = fs.readFileSync(configPath, 'utf8');
      configContent = configContent.replace(/totalUsers: \d+/, `totalUsers: ${userCount}`);
      fs.writeFileSync(configPath, configContent);
    }

    console.log('🚀 Starting simulation...');
    console.log('This will generate events in your Statsig project.\n');

    // Run the simulation
    const { spawn } = require('child_process');
    const child = spawn('npm', ['run', 'conversion-sim:dev', configName], {
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      if (code === 0) {
        console.log('\n🎉 Setup complete!');
        console.log('==========================================');
        console.log('✅ Your Statsig project now has conversion events!');
        console.log('✅ Check your Statsig console to see the data');
        console.log('✅ You can run this setup again anytime with: npm run setup');
        console.log('\nTo run simulations manually:');
        console.log('  npm run conversion-sim:dev          (default)');
        console.log('  npm run conversion-sim:dev ecommerce (e-commerce)');
        console.log('  npm run conversion-sim:dev saas      (SaaS)');
      } else {
        console.log('❌ Setup failed. Please check your keys and try again.');
      }
      rl.close();
    });

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    rl.close();
  }
}

setup();
