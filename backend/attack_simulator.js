const axios = require('axios');
const readline = require('readline');

const API_URL = 'http://localhost:5000/api/report-attack';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ATTACKS = {
  1: { name: 'Probe / Reconnaissance', packets: 60 },
  2: { name: 'Port Scan', packets: 150 },
  3: { name: 'Packet Burst', packets: 250 },
  4: { name: 'DDoS Flood', packets: 500 }
};

const PROFILES = {
  1: { name: 'Script Kiddie', ip: '185.220.101.33' },
  2: { name: 'APT28 (State-Sponsored)', ip: '91.108.4.200' },
  3: { name: 'DDoS Botnet Node', ip: '104.21.14.88' },
  4: { name: 'Tor Exit Node', ip: '5.188.96.11' },
  5: { name: 'Custom IP...', ip: null }
};

async function simulateAttack(ip, attack) {
  const payload = {
    ip: ip,
    count: attack.packets,
    blockDuration: 300 // default 5 mins
  };

  console.log(`\n[+] Simulating ${attack.name} from IP: ${payload.ip} (${payload.count} packets)...`);

  try {
    const response = await axios.post(API_URL, payload);
    console.log(`[*] Success! Server classified threat as: ${response.data.prediction} (Score: ${response.data.threatScore})`);
    console.log(`[*] Simulated GeoLocation: ${response.data.geo.city}, ${response.data.geo.country}`);
  } catch (error) {
    if (error.response) {
      console.log(`[X] Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else {
      console.log(`[X] Could not connect to the backend server: ${error.message}`);
    }
  }

  console.log('\n----------------------------------------\n');
  selectProfile();
}

function selectProfile() {
  console.log('=== NETWORK GUARDIAN ATTACK SIMULATOR ===');
  Object.keys(PROFILES).forEach(key => {
    console.log(`${key}. ${PROFILES[key].name}${PROFILES[key].ip ? ` (${PROFILES[key].ip})` : ''}`);
  });
  console.log('6. Exit');
  console.log('=========================================');

  rl.question('Select an attacker profile (1-6): ', (choice) => {
    if (choice === '6') {
      console.log('Exiting simulator.');
      rl.close();
      return;
    }
    const profile = PROFILES[parseInt(choice)];
    if (!profile) {
      console.log('\n[!] Invalid selection. Please choose again.\n');
      selectProfile();
      return;
    }

    if (profile.ip === null) {
      rl.question('Enter custom IP: ', (customIp) => {
        const ip = customIp.trim();
        if (!ip) {
          console.log('\n[!] IP cannot be empty.\n');
          selectProfile();
          return;
        }
        selectAttack(ip);
      });
    } else {
      selectAttack(profile.ip);
    }
  });
}

function selectAttack(ip) {
  console.log(`\n=== SELECT ATTACK TYPE FOR ${ip} ===`);
  Object.keys(ATTACKS).forEach(key => {
    console.log(`${key}. Simulate ${ATTACKS[key].name} (${ATTACKS[key].packets} packets)`);
  });
  console.log('5. Back to Profiles');
  console.log('=========================================');

  rl.question('Select an attack to simulate (1-5): ', (choice) => {
    if (choice === '5') {
      console.log();
      selectProfile();
      return;
    }
    const attack = ATTACKS[parseInt(choice)];
    if (!attack) {
      console.log('\n[!] Invalid attack type selection.\n');
      selectAttack(ip);
      return;
    }
    simulateAttack(ip, attack);
  });
}

// Start Simulator
console.log('Connecting to backend...');
selectProfile();

