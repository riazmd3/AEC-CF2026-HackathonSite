// CODE FEST'26 - Military Hackathon Website
// Main JavaScript Logic

let teamsData = [];
let soundEnabled = true;
let currentTeamId = '';

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    // Load teams data from JSON file
    try {
        const response = await fetch('data.json');
        teamsData = await response.json();
        console.log('Teams data loaded:', teamsData.length, 'teams');
    } catch (error) {
        console.error('Error loading data.json:', error);
        // Fallback sample data if JSON fails to load
        teamsData = [
            {
                team_id: "CF26001",
                domain: "Cybersecurity",
                problem_statement: "Healthcare providers lack real-time threat detection for ransomware targeting IoT medical devices, leading to potential patient data breaches and service disruption."
            },
            {
                team_id: "CF26002",
                domain: "Artificial Intelligence",
                problem_statement: "Develop an AI-powered system to optimize emergency response routes in urban areas, reducing response times by analyzing real-time traffic patterns and incident data."
            },
            {
                team_id: "CF26003",
                domain: "Blockchain",
                problem_statement: "Create a decentralized voting system for educational institutions that ensures transparency, security, and prevents vote tampering while maintaining voter anonymity."
            }
        ];
    }

    // Setup event listeners
    setupEventListeners();
    
    // Initialize sound system
    initializeSounds();
}

function setupEventListeners() {
    // Start Mission Button - plays "Hey guys" sound
    const startMissionBtn = document.getElementById('startMission');
    if (startMissionBtn) {
        startMissionBtn.addEventListener('click', () => {
            playSound('startMission');
            navigateToScreen('inputScreen');
        });
    }

    // Submit Team ID Button - no sound
    const submitTeamIdBtn = document.getElementById('submitTeamId');
    if (submitTeamIdBtn) {
        submitTeamIdBtn.addEventListener('click', validateTeamId);
    }

    // Team ID Input - Enter key support
    const teamIdInput = document.getElementById('teamIdInput');
    if (teamIdInput) {
        teamIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                validateTeamId();
            }
        });
    }

    // Close Mission Button - plays "Lets Complete The codem=fest machine" sound
    const newMissionBtn = document.getElementById('newMission');
    if (newMissionBtn) {
        newMissionBtn.addEventListener('click', () => {
            playSound('closeMission');
            navigateToScreen('inputScreen');
            // Clear previous input
            if (teamIdInput) {
                teamIdInput.value = '';
            }
            document.getElementById('errorMessage').textContent = '';
        });
    }

    // Sound Toggle Button - no sound
    const soundToggleBtn = document.getElementById('soundToggle');
    const soundIcon = document.getElementById('soundIcon');
    if (soundToggleBtn) {
        soundToggleBtn.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
        });
    }
}

function navigateToScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Show target screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');

        // Auto-focus on input if it's the input screen
        if (screenId === 'inputScreen') {
            setTimeout(() => {
                const input = document.getElementById('teamIdInput');
                if (input) {
                    input.focus();
                }
            }, 300);
        }
    }
}

function validateTeamId() {
    const teamIdInput = document.getElementById('teamIdInput');
    const errorMessage = document.getElementById('errorMessage');
    const scanner = document.getElementById('scanner');

    if (!teamIdInput) return;

    const teamId = teamIdInput.value.trim().toUpperCase();
    
    if (!teamId) {
        errorMessage.textContent = 'ACCESS DENIED: Team ID required';
        playSound('accessDenied');
        return;
    }

    // Activate scanner animation
    if (scanner) {
        scanner.classList.remove('active');
        setTimeout(() => {
            scanner.classList.add('active');
        }, 10);
    }

    // Search for team in data
    setTimeout(() => {
        const team = teamsData.find(t => t.team_id.toUpperCase() === teamId);
        
        if (team) {
            // Valid team ID
            currentTeamId = teamId;
            playSound('missionAccepted');
            
            // Clear error message
            errorMessage.textContent = '';
            
            // Show briefing screen with team data
            showMissionBriefing(team);
        } else {
            // Invalid team ID
            errorMessage.textContent = 'ACCESS DENIED: Invalid Team ID';
            playSound('accessDenied');
            
            // Add shake animation
            const inputWrapper = document.querySelector('.input-wrapper');
            if (inputWrapper) {
                inputWrapper.classList.add('camera-shake');
                setTimeout(() => {
                    inputWrapper.classList.remove('camera-shake');
                }, 500);
            }
        }
    }, 500); // Delay to show scanner animation
}

function showMissionBriefing(team) {
    // Set domain
    const domainDisplay = document.getElementById('domainDisplay');
    if (domainDisplay) {
        domainDisplay.textContent = team.domain;
        domainDisplay.setAttribute('data-domain', team.domain);
    }

    // Set problem statement with typewriter effect
    const problemDisplay = document.getElementById('problemDisplay');
    if (problemDisplay) {
        problemDisplay.textContent = '';
        problemDisplay.classList.remove('typewriter');
        
        playSound('reveal');
        
        // Typewriter effect
        typewriterEffect(team.problem_statement, problemDisplay, () => {
            // Animation complete
            problemDisplay.classList.add('typewriter');
        });
    }

    // Add camera shake on reveal
    const body = document.body;
    body.classList.add('camera-shake');
    setTimeout(() => {
        body.classList.remove('camera-shake');
    }, 500);

    // Navigate to briefing screen
    setTimeout(() => {
        navigateToScreen('briefingScreen');
    }, 300);
}

function typewriterEffect(text, element, callback) {
    let index = 0;
    const speed = 30; // milliseconds per character

    function type() {
        if (index < text.length) {
            element.textContent += text.charAt(index);
            index++;
            setTimeout(type, speed);
        } else {
            if (callback) callback();
        }
    }

    type();
}

// Sound System using Audio files
let audioElements = {};
let currentPlayingSound = null;
let soundQueue = [];

function initializeSounds() {
    // Initialize audio elements
    audioElements.startMission = document.getElementById('startMissionSound');
    audioElements.closeMission = document.getElementById('closeMissionSound');
    audioElements.missionAccepted = document.getElementById('missionAcceptedSound');
    audioElements.accessDenied = document.getElementById('accessDeniedSound');
    audioElements.reveal = document.getElementById('revealSound');
    
    // Preload audio files and set up event listeners
    Object.keys(audioElements).forEach(key => {
        const audio = audioElements[key];
        if (audio) {
            audio.volume = key === 'startMission' ? 0.7 : key === 'closeMission' ? 0.7 : key === 'missionAccepted' ? 0.7 : 0.6;
            audio.load();
            
            // When sound ends, play next in queue
            audio.addEventListener('ended', () => {
                currentPlayingSound = null;
                playNextInQueue();
            });
            
            // Handle errors
            audio.addEventListener('error', () => {
                currentPlayingSound = null;
                playNextInQueue();
            });
        }
    });
}

function stopAllSounds() {
    // Stop all currently playing sounds
    Object.values(audioElements).forEach(audio => {
        if (audio && !audio.paused) {
            audio.pause();
            audio.currentTime = 0;
        }
    });
    currentPlayingSound = null;
}

function playNextInQueue() {
    if (soundQueue.length > 0 && !currentPlayingSound) {
        const nextSound = soundQueue.shift();
        playSoundImmediate(nextSound);
    }
}

function playSound(soundType) {
    if (!soundEnabled) return;

    // If a sound is currently playing, add to queue
    if (currentPlayingSound) {
        soundQueue.push(soundType);
        return;
    }

    // Play immediately
    playSoundImmediate(soundType);
}

function playSoundImmediate(soundType) {
    if (!soundEnabled) return;

    try {
        let audioElement = null;
        
        switch (soundType) {
            case 'startMission':
                audioElement = audioElements.startMission;
                break;
            
            case 'closeMission':
                audioElement = audioElements.closeMission;
                break;
            
            case 'missionAccepted':
                audioElement = audioElements.missionAccepted;
                break;
            
            case 'accessDenied':
                audioElement = audioElements.accessDenied;
                break;
            
            case 'reveal':
                audioElement = audioElements.reveal;
                break;
            
            default:
                playFallbackSound(soundType);
                return;
        }

        // If we have an audio element with a valid source, play it
        if (audioElement && audioElement.src) {
            // Stop any currently playing sound
            stopAllSounds();
            
            // Reset and play
            audioElement.currentTime = 0;
            currentPlayingSound = soundType;
            
            const playPromise = audioElement.play();
            
            if (playPromise !== undefined) {
                playPromise
                    .then(() => {
                        // Sound started playing successfully
                    })
                    .catch(error => {
                        // If audio file fails, fallback to Web Audio API
                        console.warn('Audio file playback failed:', error);
                        currentPlayingSound = null;
                        playFallbackSound(soundType);
                        playNextInQueue();
                    });
            }
        } else {
            // No audio file, use fallback
            playFallbackSound(soundType);
        }
    } catch (error) {
        console.warn('Sound playback failed:', error);
        currentPlayingSound = null;
        // Fallback to Web Audio API
        playFallbackSound(soundType);
        playNextInQueue();
    }
}

// Fallback to Web Audio API if audio files fail
function playFallbackSound(soundType) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        let frequency = 440;
        let duration = 0.1;
        let type = 'sine';

        switch (soundType) {
            case 'startMission':
            case 'closeMission':
                // Simple beep for button sounds if audio file fails
                frequency = 600;
                duration = 0.1;
                type = 'sine';
                break;
            
            case 'missionAccepted':
                playToneSequence(audioContext, [440, 554, 659, 880], [0.15, 0.15, 0.15, 0.3]);
                playVoiceSound(audioContext, 'missionAccepted');
                return;
            
            case 'accessDenied':
                playToneSequence(audioContext, [880, 659, 440, 330], [0.1, 0.1, 0.1, 0.2]);
                playVoiceSound(audioContext, 'accessDenied');
                return;
            
            case 'reveal':
                playWhooshSound(audioContext);
                return;
            
            default:
                break;
        }

        // Play simple tone
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = type;

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        console.warn('Fallback sound playback failed:', error);
    }
}

function playToneSequence(audioContext, frequencies, durations) {
    let timeOffset = 0;
    
    frequencies.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = freq;
        oscillator.type = 'sine';

        const startTime = audioContext.currentTime + timeOffset;
        const duration = durations[index] || 0.2;

        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        oscillator.start(startTime);
        oscillator.stop(startTime + duration);

        timeOffset += duration;
    });
}

function playVoiceSound(audioContext, type) {
    // Create a voice-like effect using filters and modulation
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();

    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);

    if (type === 'missionAccepted') {
        // "Mission Accepted. Go Go Go!" - ascending pattern
        oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(500, audioContext.currentTime + 0.3);
        filter.type = 'lowpass';
        filter.frequency.value = 800;
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } else if (type === 'accessDenied') {
        // "Access Denied" - descending pattern
        oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.3);
        filter.type = 'lowpass';
        filter.frequency.value = 600;
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }
}

function playWhooshSound(audioContext) {
    // Create a whoosh/scan sound using noise
    const bufferSize = audioContext.sampleRate * 0.3;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate noise
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = audioContext.createBufferSource();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();

    noise.buffer = buffer;
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);

    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 10;

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.3);

    noise.start(audioContext.currentTime);
    noise.stop(audioContext.currentTime + 0.3);
}

// Export functions for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateTeamId,
        playSound,
        navigateToScreen
    };
}
