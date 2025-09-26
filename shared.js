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
