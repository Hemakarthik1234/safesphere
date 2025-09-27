/* ------------------------------
   Shared JavaScript Functions
-------------------------------*/

// App data (sample lessons & quiz)
const LESSONS = [
    { id: 'l1', title: 'Introduction to Disaster Safety', duration: 8, summary: 'Overview of hazards & safety basics' },
    { id: 'l2', title: 'Fire Safety & Evacuation', duration: 12, summary: 'Fire prevention & evacuation steps' },
    { id: 'l3', title: 'Earthquake Preparedness', duration: 10, summary: 'Drop-Cover-Hold practice & assembly points' },
    { id: 'l4', title: 'Flood Safety Measures', duration: 9, summary: 'Moving to higher ground & kit prep' },
    { id: 'l5', title: 'Road Safety & Awareness', duration: 10, summary: 'Traffic rules, pedestrian safety, and safe travel' },
    { id: 'l6', title: 'Basic First Aid', duration: 15, summary: 'Treating common injuries, from cuts to sprains' },
    { id: 'l7', title: 'Handling Chemical Spills', duration: 12, summary: 'Identifying hazards and initial response protocols' },
];

const QUIZ = [
    {
        q: 'What is the first thing you should do during an earthquake?',
        options: ['Run outside', 'Drop, Cover, and Hold On', 'Stand in a doorway', 'Hide under a bed'],
        ans: 'Drop, Cover, and Hold On'
    },
    {
        q: 'Which of these is NOT part of a basic emergency kit?',
        options: ['Non-perishable food', 'Flashlight', 'Smartphone charger', 'A week\'s worth of clothes'],
        ans: 'A week\'s worth of clothes'
    },
    {
        q: 'What does the \'S\' stand for in the P.A.S.S. method for fire extinguishers?',
        options: ['Stand', 'Squeeze', 'Save', 'Secure'],
        ans: 'Squeeze'
    },
    {
        q: 'Where is the safest place to be during a tornado?',
        options: ['Near a window', 'In a car', 'In a basement or interior room', 'Under a tree'],
        ans: 'In a basement or interior room'
    },
    {
        q: 'What should you do if a fire alarm sounds?',
        options: ['Wait for an announcement', 'Grab your belongings', 'Evacuate immediately', 'Check for the fire first'],
        ans: 'Evacuate immediately'
    }
];

const DRILL_CHECKLISTS = {
    'Fire Evacuation': [
        'Sound the alarm',
        'Leave through the nearest exit',
        'Do not use elevators',
        'Move to the assembly point',
        'Report to the person in charge'
    ],
    'Earthquake Drill': [
        'Drop to the ground',
        'Take cover under a sturdy table or desk',
        'Hold on until the shaking stops',
        'Wait for all clear signal',
        'Proceed to assembly point'
    ],
    'Road Safety Drill': [
        'Look both ways before crossing',
        'Cross only at a designated crossing',
        'Obey all traffic signals',
        'Walk on the sidewalk or shoulder',
        'Be visible at night'
    ],
    'First Aid Drill': [
        'Check for danger',
        'Assess the injury (Bleeding? Broken bone? Burn?)',
        'Apply pressure to stop bleeding',
        'Clean the wound gently',
        'Apply a bandage or dressing'
    ]
};

const PUZZLE_SEQUENCE = [
    { id: 'p2', step: 'Drop to the ground, take Cover, and Hold On' },
    { id: 'p1', step: 'Wait for the shaking to stop' },
    { id: 'p5', step: 'Check for gas leaks or fire hazards' },
    { id: 'p3', step: 'Check yourself and others for injuries' },
    { id: 'p4', step: 'Evacuate to the designated assembly point' }
];

/* ------------------------------
   Video Library (Safety & Drills)
-------------------------------*/
// Note: Use YouTube embed URLs or MP4 links. Thumbnail can be YouTube img or custom path
const SAFETY_VIDEOS = [
    {
        id: 'sv1',
        title: 'Fire Safety Basics',
        duration: '6:21',
        source: 'youtube',
        url: 'https://www.youtube.com/embed/cZV1N6D6g8k',
        thumb: 'https://img.youtube.com/vi/cZV1N6D6g8k/hqdefault.jpg'
    },
    {
        id: 'sv2',
        title: 'Earthquake: Drop, Cover, Hold On',
        duration: '4:10',
        source: 'youtube',
        url: 'https://www.youtube.com/embed/2f8QWzK1y7A',
        thumb: 'https://img.youtube.com/vi/2f8QWzK1y7A/hqdefault.jpg'
    },
    {
        id: 'sv3',
        title: 'Basic First Aid Essentials',
        duration: '8:05',
        source: 'youtube',
        url: 'https://www.youtube.com/embed/yTz1pK-xnp8',
        thumb: 'https://img.youtube.com/vi/yTz1pK-xnp8/hqdefault.jpg'
    }
];

const DRILL_VIDEOS = [
    {
        id: 'dv1',
        title: 'Fire Evacuation Drill Walkthrough',
        duration: '5:02',
        source: 'youtube',
        url: 'https://www.youtube.com/embed/9p_7QOg8Xv8',
        thumb: 'https://img.youtube.com/vi/9p_7QOg8Xv8/hqdefault.jpg'
    },
    {
        id: 'dv2',
        title: 'Earthquake Drill Simulation',
        duration: '3:44',
        source: 'youtube',
        url: 'https://www.youtube.com/embed/EJpV3a3qVh0',
        thumb: 'https://img.youtube.com/vi/EJpV3a3qVh0/hqdefault.jpg'
    }
];

/* ------------------------------
   Utility Functions
-------------------------------*/
function showToast(message) {
    const toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.innerText = message;
    document.getElementById('toasts').appendChild(toastEl);
    setTimeout(() => {
        toastEl.style.opacity = '0';
        toastEl.style.transform = 'translateY(10px)';
        setTimeout(() => toastEl.remove(), 300);
    }, 3000);
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function addActivity(text) {
    if (!window.appState) return;
    
    appState.activityLog.unshift({ text, date: new Date().toISOString() });
    if (appState.activityLog.length > 10) {
        appState.activityLog.pop();
    }
    saveState();
}

function saveState() {
    if (!window.appState) return;
    localStorage.setItem('surakshaState', JSON.stringify(appState));
}

/* ------------------------------
   Enhanced SOS Siren Functions
-------------------------------*/

// Siren state management
let sirenState = {
    isActive: false,
    audioContext: null,
    oscillator: null,
    gainNode: null,
    visualInterval: null,
    vibrationInterval: null,
    pattern: 'emergency' // 'emergency', 'police', 'ambulance', 'fire'
};

// Siren patterns configuration
const SIREN_PATTERNS = {
    emergency: {
        frequencies: [800, 1200],
        duration: 1000,
        name: 'Emergency Siren'
    },
    police: {
        frequencies: [660, 1320],
        duration: 800,
        name: 'Police Siren'
    },
    ambulance: {
        frequencies: [500, 1800],
        duration: 1200,
        name: 'Ambulance Siren'
    },
    fire: {
        frequencies: [400, 1600],
        duration: 600,
        name: 'Fire Alarm'
    }
};

// Initialize Web Audio API for custom siren sounds
function initSirenAudio() {
    try {
        sirenState.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        return true;
    } catch (error) {
        console.warn('Web Audio API not supported:', error);
        return false;
    }
}

// Create oscillating siren sound
function createSirenTone(pattern = 'emergency') {
    if (!sirenState.audioContext) {
        if (!initSirenAudio()) return false;
    }

    const patternConfig = SIREN_PATTERNS[pattern];
    if (!patternConfig) return false;

    // Create oscillator and gain nodes
    sirenState.oscillator = sirenState.audioContext.createOscillator();
    sirenState.gainNode = sirenState.audioContext.createGain();

    // Connect nodes
    sirenState.oscillator.connect(sirenState.gainNode);
    sirenState.gainNode.connect(sirenState.audioContext.destination);

    // Configure oscillator
    sirenState.oscillator.type = 'sine';
    sirenState.oscillator.frequency.setValueAtTime(patternConfig.frequencies[0], sirenState.audioContext.currentTime);

    // Configure gain (volume)
    sirenState.gainNode.gain.setValueAtTime(0.3, sirenState.audioContext.currentTime);

    // Start oscillator
    sirenState.oscillator.start();

    // Create frequency modulation for siren effect
    modulateFrequency(patternConfig);

    return true;
}

// Modulate frequency to create siren effect
function modulateFrequency(patternConfig) {
    let currentFreqIndex = 0;
    const modInterval = setInterval(() => {
        if (!sirenState.isActive || !sirenState.oscillator) {
            clearInterval(modInterval);
            return;
        }

        currentFreqIndex = (currentFreqIndex + 1) % patternConfig.frequencies.length;
        const targetFreq = patternConfig.frequencies[currentFreqIndex];
        
        try {
            sirenState.oscillator.frequency.exponentialRampToValueAtTime(
                targetFreq, 
                sirenState.audioContext.currentTime + (patternConfig.duration / 1000)
            );
        } catch (error) {
            console.warn('Frequency modulation error:', error);
            clearInterval(modInterval);
        }
    }, patternConfig.duration);
}

// Start visual siren effects
function startVisualSiren() {
    const body = document.body;
    const colors = ['#ff0000', '#ff4444', '#ff8888', '#ffffff'];
    let colorIndex = 0;

    sirenState.visualInterval = setInterval(() => {
        if (!sirenState.isActive) {
            clearInterval(sirenState.visualInterval);
            body.style.backgroundColor = '';
            return;
        }

        body.style.backgroundColor = colors[colorIndex];
        body.style.transition = 'background-color 0.1s';
        colorIndex = (colorIndex + 1) % colors.length;
    }, 200);
}

// Start mobile vibration pattern
function startVibrationPattern() {
    if (!navigator.vibrate) {
        console.log('Vibration API not supported');
        return;
    }

    const vibrationPattern = [200, 100, 200, 100, 200, 300]; // vibrate, pause, vibrate, pause...
    
    sirenState.vibrationInterval = setInterval(() => {
        if (!sirenState.isActive) {
            clearInterval(sirenState.vibrationInterval);
            navigator.vibrate(0); // Stop vibration
            return;
        }
        
        navigator.vibrate(vibrationPattern);
    }, 1000);
}

// Main function to activate enhanced siren
function activateEnhancedSiren(pattern = 'emergency') {
    if (sirenState.isActive) return;

    sirenState.isActive = true;
    sirenState.pattern = pattern;

    // Try to create custom siren tone
    const customSirenCreated = createSirenTone(pattern);
    
    // Fallback to HTML5 audio if Web Audio API fails
    if (!customSirenCreated) {
        const sosSirenAudio = document.getElementById('sosSirenAudio');
        if (sosSirenAudio) {
            sosSirenAudio.currentTime = 0;
            sosSirenAudio.play().catch(e => {
                console.log('HTML5 audio fallback failed:', e);
                showToast('Siren activation requires user interaction');
            });
        }
    }

    // Start visual effects
    startVisualSiren();

    // Start vibration for mobile devices
    startVibrationPattern();

    // Show notification
    showToast(`${SIREN_PATTERNS[pattern].name} activated! 🚨`);

    // Log activity
    addActivity(`Emergency siren activated: ${SIREN_PATTERNS[pattern].name}`);
}

// Stop all siren effects
function deactivateEnhancedSiren() {
    if (!sirenState.isActive) return;

    sirenState.isActive = false;

    // Stop Web Audio API siren
    if (sirenState.oscillator) {
        try {
            sirenState.oscillator.stop();
            sirenState.oscillator.disconnect();
        } catch (error) {
            console.warn('Error stopping oscillator:', error);
        }
        sirenState.oscillator = null;
    }

    if (sirenState.gainNode) {
        sirenState.gainNode.disconnect();
        sirenState.gainNode = null;
    }

    // Stop HTML5 audio fallback
    const sosSirenAudio = document.getElementById('sosSirenAudio');
    if (sosSirenAudio) {
        sosSirenAudio.pause();
        sosSirenAudio.currentTime = 0;
    }

    // Stop visual effects
    if (sirenState.visualInterval) {
        clearInterval(sirenState.visualInterval);
        sirenState.visualInterval = null;
        document.body.style.backgroundColor = '';
        document.body.style.transition = '';
    }

    // Stop vibration
    if (sirenState.vibrationInterval) {
        clearInterval(sirenState.vibrationInterval);
        sirenState.vibrationInterval = null;
        if (navigator.vibrate) {
            navigator.vibrate(0);
        }
    }

    showToast('Emergency siren deactivated');
    addActivity('Emergency siren deactivated');
}

// Change siren pattern while active
function changeSirenPattern(newPattern) {
    if (!sirenState.isActive) return;

    const wasActive = sirenState.isActive;
    deactivateEnhancedSiren();
    
    if (wasActive) {
        setTimeout(() => {
            activateEnhancedSiren(newPattern);
        }, 100);
    }
}

// Get available siren patterns
function getAvailableSirenPatterns() {
    return Object.keys(SIREN_PATTERNS).map(key => ({
        key,
        name: SIREN_PATTERNS[key].name
    }));
}
