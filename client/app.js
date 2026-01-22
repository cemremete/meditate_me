// main app file - handles all the meditation features
// kept it simple with vanilla js, might refactor later

const appState = {
    currentPage: 'home',
    timerRunning: false,
    timerPaused: false,
    timerDuration: 0,
    timerElapsed: 0,
    breathingActive: false,
    soundsPlaying: {},
    sessions: [],
    rituals: {
        morning: ['Meditation', 'Stretching', 'Gratitude', 'Journaling'],
        evening: ['Meditation', 'Reflection', 'Gratitude', 'Sleep Prep']
    },
    achievements: [],
    apiKey: localStorage.getItem('anthropicApiKey') || '',
    favoriteRecommendations: JSON.parse(localStorage.getItem('favoriteRecommendations')) || []
};

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    initializePearlParticles();
    setupEventListeners();
    loadStoredData();
    updateAllStats();
    // console.log('init done');
});

function initializeApp() {
    // nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateToPage(page);
        });
    });

    // mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // init all pages
    initializeTimerPage();
    initializeBreathingPage();
    initializeSoundsPage();
    initializeMoonPage();
    initializeRitualsPage();
    initializeAchievementsPage();
    initializePMRPage();
    initializeGroupPage();
    initializeMoodPage();
    setupEventListeners();
}

function navigateToPage(pageName) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    const selectedPage = document.getElementById(pageName);
    if (selectedPage) {
        selectedPage.classList.add('active');
        appState.currentPage = pageName;
    }

    // update active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === pageName) {
            link.classList.add('active');
        }
    });

    // close mobile menu if open
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.classList.remove('active');
    }

    // Scroll to top
    window.scrollTo(0, 0);
}

// --- timer ---

function initializeTimerPage() {
    const presetBtns = document.querySelectorAll('.preset-btn');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const stopBtn = document.getElementById('stopBtn');
    const customTimerDiv = document.querySelector('.custom-timer');
    const setCustomBtn = document.getElementById('setCustomBtn');
    const customMinutesInput = document.getElementById('customMinutes');

    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const minutes = btn.dataset.minutes;
            
            if (minutes === 'custom') {
                customTimerDiv.style.display = 'flex';
            } else {
                customTimerDiv.style.display = 'none';
                setTimerDuration(parseInt(minutes));
            }
        });
    });

    setCustomBtn.addEventListener('click', () => {
        const minutes = parseInt(customMinutesInput.value);
        if (minutes > 0 && minutes <= 120) {
            setTimerDuration(minutes);
            customTimerDiv.style.display = 'none';
        } else {
            showNotification('Please enter a valid duration (1-120 minutes)', 'error');
        }
    });

    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    stopBtn.addEventListener('click', stopTimer);
}

function setTimerDuration(minutes) {
    appState.timerDuration = minutes * 60;
    appState.timerElapsed = 0;
    updateTimerDisplay();
}

function startTimer() {
    if (appState.timerDuration === 0) {
        showNotification('Please select a duration first', 'error');
        return;
    }

    appState.timerRunning = true;
    appState.timerPaused = false;
    
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
    document.getElementById('stopBtn').disabled = false;

    // TODO: play ambient sound when timer starts
    // console.log('timer started', appState.timerDuration);

    const timerInterval = setInterval(() => {
        if (!appState.timerRunning) {
            clearInterval(timerInterval);
            return;
        }

        if (appState.timerPaused) {
            return;
        }

        appState.timerElapsed++;
        updateTimerDisplay();

        if (appState.timerElapsed >= appState.timerDuration) {
            clearInterval(timerInterval);
            completeTimer();
        }
    }, 1000);

    appState.timerInterval = timerInterval;
}

function pauseTimer() {
    appState.timerPaused = !appState.timerPaused;
    const pauseBtn = document.getElementById('pauseBtn');
    pauseBtn.textContent = appState.timerPaused ? 'Resume' : 'Pause';
}

function stopTimer() {
    appState.timerRunning = false;
    appState.timerPaused = false;
    clearInterval(appState.timerInterval);

    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    document.getElementById('stopBtn').disabled = true;
    document.getElementById('pauseBtn').textContent = 'Pause';

    appState.timerElapsed = 0;
    updateTimerDisplay();
}

function completeTimer() {
    appState.timerRunning = false;
    
    const session = {
        date: new Date().toLocaleDateString(),
        duration: appState.timerDuration / 60,
        timestamp: Date.now()
    };
    appState.sessions.push(session);
    saveStoredData();

    showNotification(`Great job! You meditated for ${appState.timerDuration / 60} minutes 🧘`, 'success');
    updateSessionsList();
    updateAllStats();
    checkAchievements();

    // reset state
    appState.timerDuration = 0;
    appState.timerElapsed = 0;
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    document.getElementById('stopBtn').disabled = true;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const remaining = appState.timerDuration - appState.timerElapsed;
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    
    const timerValue = document.querySelector('.timer-value');
    timerValue.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const timerLabel = document.querySelector('.timer-label');
    if (appState.timerRunning && !appState.timerPaused) {
        timerLabel.textContent = 'Meditating...';
    } else if (appState.timerPaused) {
        timerLabel.textContent = 'Paused';
    } else {
        timerLabel.textContent = 'Ready to meditate?';
    }

    // Update progress ring
    const progressRing = document.querySelector('.progress-ring');
    const circumference = 2 * Math.PI * 90;
    const progress = appState.timerElapsed / appState.timerDuration;
    const offset = circumference * (1 - progress);
    progressRing.style.strokeDashoffset = offset;
}

function updateSessionsList() {
    const sessionsList = document.getElementById('sessionsList');
    sessionsList.innerHTML = '';

    const today = new Date().toLocaleDateString();
    const todaySessions = appState.sessions.filter(s => s.date === today);

    if (todaySessions.length === 0) {
        sessionsList.innerHTML = '<p style="color: var(--text-light);">No sessions yet today</p>';
        return;
    }

    todaySessions.forEach(session => {
        const item = document.createElement('div');
        item.className = 'session-item';
        item.textContent = `${session.duration} minutes at ${new Date(session.timestamp).toLocaleTimeString()}`;
        sessionsList.appendChild(item);
    });
}

// --- breathing ---

function initializeBreathingPage() {
    const patternBtns = document.querySelectorAll('.pattern-btn');
    const startBreathingBtn = document.getElementById('startBreathingBtn');

    const patterns = {
        '4-7-8': {
            description: '4-7-8 breathing: Inhale for 4 counts, hold for 7, exhale for 8. Perfect for calming anxiety.',
            inhale: 4,
            hold: 7,
            exhale: 8
        },
        'box': {
            description: 'Box breathing: Equal counts of 4 for each phase. Great for focus and balance.',
            inhale: 4,
            hold: 4,
            exhale: 4,
            pause: 4
        },
        '5-5-5': {
            description: '5-5-5 breathing: Simple and effective. 5 counts for each phase.',
            inhale: 5,
            hold: 5,
            exhale: 5
        }
    };

    patternBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            patternBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const pattern = btn.dataset.pattern;
            const description = document.querySelector('.pattern-description');
            description.textContent = patterns[pattern].description;
        });
    });

    startBreathingBtn.addEventListener('click', () => {
        const activePattern = document.querySelector('.pattern-btn.active').dataset.pattern;
        startBreathingGuide(activePattern, patterns[activePattern]);
    });
}

function startBreathingGuide(patternName, pattern) {
    appState.breathingActive = true;
    const breathCue = document.querySelector('.breath-cue');
    const breathCircle = document.querySelector('.breath-circle');

    const phases = [
        { duration: pattern.inhale * 1000, text: 'Breathe In', scale: 1.5 },
        { duration: pattern.hold * 1000, text: 'Hold', scale: 1.5 },
        { duration: pattern.exhale * 1000, text: 'Breathe Out', scale: 0.8 },
    ];

    if (pattern.pause) {
        phases.push({ duration: pattern.pause * 1000, text: 'Pause', scale: 0.8 });
    }

    let phaseIndex = 0;

    function runPhase() {
        if (!appState.breathingActive) return;

        const phase = phases[phaseIndex];
        breathCue.textContent = phase.text;

        // Animate circle
        breathCircle.style.transition = `r ${phase.duration / 1000}s ease-in-out`;
        
        setTimeout(() => {
            phaseIndex = (phaseIndex + 1) % phases.length;
            runPhase();
        }, phase.duration);
    }

    runPhase();
    showNotification(`Starting ${patternName} breathing guide 🌬️`, 'info');
}

// --- sounds ---
// TODO: add actual audio files

function initializeSoundsPage() {
    const soundSliders = document.querySelectorAll('.sound-slider');
    const playAllBtn = document.getElementById('playAllBtn');
    const stopAllBtn = document.getElementById('stopAllBtn');

    soundSliders.forEach(slider => {
        slider.addEventListener('input', (e) => {
            const sound = e.target.dataset.sound;
            const volume = e.target.value;
            
            const volumeDisplay = e.target.parentElement.querySelector('.sound-volume');
            volumeDisplay.textContent = `${volume}%`;

            // In a real app, we'd adjust audio volume here
            // console.log(`${sound} volume: ${volume}%`);
        });
    });

    playAllBtn.addEventListener('click', () => {
        showNotification('Playing ambient sounds 🎵', 'success');
        // would play all sounds with their volumes
    });

    stopAllBtn.addEventListener('click', () => {
        showNotification('Stopped all sounds', 'info');
        // would stop all sounds
    });
}

// --- moon phases ---

function initializeMoonPage() {
    updateMoonPhase();
    generateCalendar();
    generatePhasesList();

    document.getElementById('prevMonth').addEventListener('click', () => {
        // TODO: implement month navigation
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        // TODO: implement month navigation
    });
}

function updateMoonPhase() {
    const now = new Date();
    const knownNewMoon = new Date(2000, 0, 6);
    const lunarCycle = 29.53; // days - this is approximate
    
    const daysSinceNewMoon = (now - knownNewMoon) / (1000 * 60 * 60 * 24);
    const phaseInCycle = daysSinceNewMoon % lunarCycle;
    const phasePercent = phaseInCycle / lunarCycle;

    const phases = [
        { name: 'New Moon', recommendation: 'Perfect for new beginnings and setting intentions', percent: 0 },
        { name: 'Waxing Crescent', recommendation: 'Time for growth and manifestation', percent: 0.125 },
        { name: 'First Quarter', recommendation: 'Build momentum and take action', percent: 0.25 },
        { name: 'Waxing Gibbous', recommendation: 'Refine your goals and adjust course', percent: 0.375 },
        { name: 'Full Moon', recommendation: 'Celebrate completion and release what no longer serves', percent: 0.5 },
        { name: 'Waning Gibbous', recommendation: 'Gratitude and sharing with others', percent: 0.625 },
        { name: 'Last Quarter', recommendation: 'Reflection and letting go', percent: 0.75 },
        { name: 'Waning Crescent', recommendation: 'Rest and prepare for new beginnings', percent: 0.875 }
    ];

    let currentPhase = phases[0];
    for (let phase of phases) {
        if (phasePercent >= phase.percent) {
            currentPhase = phase;
        }
    }

    document.getElementById('moonPhase').textContent = currentPhase.name;
    document.getElementById('moonRecommendation').textContent = currentPhase.recommendation;

    const moonCircle = document.querySelector('.moon-circle');
    const illumination = Math.abs(Math.sin(phasePercent * Math.PI));
    moonCircle.style.opacity = 0.5 + (illumination * 0.5);
}

function generateCalendar() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const monthYear = document.getElementById('monthYear');
    monthYear.textContent = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarGrid = document.getElementById('calendarGrid');
    calendarGrid.innerHTML = '';

    // empty cells before month starts
    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day';
        emptyCell.style.opacity = '0.3';
        calendarGrid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        dayCell.textContent = day;

        if (day === now.getDate()) {
            dayCell.classList.add('moon-phase');
        }

        calendarGrid.appendChild(dayCell);
    }
}

function generatePhasesList() {
    const phases = [
        { emoji: '🌑', name: 'New Moon', description: 'New beginnings' },
        { emoji: '🌒', name: 'Waxing Crescent', description: 'Growth phase' },
        { emoji: '🌓', name: 'First Quarter', description: 'Action phase' },
        { emoji: '🌔', name: 'Waxing Gibbous', description: 'Refinement' },
        { emoji: '🌕', name: 'Full Moon', description: 'Completion' },
        { emoji: '🌖', name: 'Waning Gibbous', description: 'Gratitude' },
        { emoji: '🌗', name: 'Last Quarter', description: 'Reflection' },
        { emoji: '🌘', name: 'Waning Crescent', description: 'Rest' }
    ];

    const phasesList = document.getElementById('phasesList');
    phasesList.innerHTML = '';

    phases.forEach(phase => {
        const item = document.createElement('div');
        item.className = 'phase-item';
        item.innerHTML = `<strong>${phase.emoji} ${phase.name}</strong> - ${phase.description}`;
        phasesList.appendChild(item);
    });
}

// --- rituals ---

function initializeRitualsPage() {
    generateRitualChecklist('morning');
    generateRitualChecklist('evening');

    document.getElementById('editMorningBtn').addEventListener('click', () => {
        openRitualEditModal('morning');
    });

    document.getElementById('editEveningBtn').addEventListener('click', () => {
        openRitualEditModal('evening');
    });

    document.getElementById('closeRitualBtn').addEventListener('click', () => {
        document.getElementById('ritualModal').style.display = 'none';
    });

    document.getElementById('saveRitualBtn').addEventListener('click', saveRitualEdits);
}

function generateRitualChecklist(type) {
    const checklist = document.getElementById(`${type}Checklist`);
    checklist.innerHTML = '';

    appState.rituals[type].forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'ritual-item';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `${type}-${index}`;
        
        const label = document.createElement('label');
        label.htmlFor = `${type}-${index}`;
        label.textContent = item;

        checkbox.addEventListener('change', () => {
            updateRitualStreak(type);
        });

        itemDiv.appendChild(checkbox);
        itemDiv.appendChild(label);
        checklist.appendChild(itemDiv);
    });

    updateRitualStreak(type);
}

function updateRitualStreak(type) {
    // Calculate streak based on completed items
    const checklist = document.getElementById(`${type}Checklist`);
    const checkboxes = checklist.querySelectorAll('input[type="checkbox"]');
    const completed = Array.from(checkboxes).filter(cb => cb.checked).length;
    
    const streak = completed === checkboxes.length ? 1 : 0;
    document.getElementById(`${type}Streak`).textContent = `Streak: ${streak} days`;
}

function openRitualEditModal(type) {
    document.getElementById('ritualModal').style.display = 'flex';
    document.getElementById('modalTitle').textContent = `Edit ${type.charAt(0).toUpperCase() + type.slice(1)} Ritual`;

    const form = document.getElementById('ritualEditForm');
    form.innerHTML = '';
    form.dataset.type = type;

    appState.rituals[type].forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'ritual-edit-item';

        const input = document.createElement('input');
        input.type = 'text';
        input.value = item;
        input.dataset.index = index;

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Remove';
        deleteBtn.type = 'button';
        deleteBtn.addEventListener('click', () => {
            itemDiv.remove();
        });

        itemDiv.appendChild(input);
        itemDiv.appendChild(deleteBtn);
        form.appendChild(itemDiv);
    });

    const addBtn = document.createElement('button');
    addBtn.textContent = '+ Add Item';
    addBtn.type = 'button';
    addBtn.className = 'btn btn-secondary';
    addBtn.style.marginTop = '1rem';
    addBtn.addEventListener('click', () => {
        const newItem = document.createElement('div');
        newItem.className = 'ritual-edit-item';
        
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'New item';
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Remove';
        deleteBtn.type = 'button';
        deleteBtn.addEventListener('click', () => {
            newItem.remove();
        });

        newItem.appendChild(input);
        newItem.appendChild(deleteBtn);
        form.insertBefore(newItem, addBtn);
    });

    form.appendChild(addBtn);
}

function saveRitualEdits() {
    const form = document.getElementById('ritualEditForm');
    const type = form.dataset.type;
    const inputs = form.querySelectorAll('input[type="text"]');

    appState.rituals[type] = Array.from(inputs).map(input => input.value).filter(v => v.trim());
    
    generateRitualChecklist(type);
    document.getElementById('ritualModal').style.display = 'none';
    saveStoredData();
    showNotification('Ritual updated!', 'success');
}

// --- achievements ---

function initializeAchievementsPage() {
    generateBadges();
    generateJourneyMap();
}

function generateBadges() {
    const badges = [
        { id: 'min-100', name: '100 Minutes', description: 'Meditate for 100 total minutes', icon: '🎯', target: 100, type: 'time' },
        { id: 'min-500', name: '500 Minutes', description: 'Meditate for 500 total minutes', icon: '🚀', target: 500, type: 'time' },
        { id: 'min-1000', name: '1000 Minutes', description: 'Meditate for 1000 total minutes', icon: '👑', target: 1000, type: 'time' },
        { id: 'streak-3', name: '3-Day Streak', description: 'Meditate 3 days in a row', icon: '🔥', target: 3, type: 'streak' },
        { id: 'streak-7', name: '7-Day Streak', description: 'Meditate 7 days in a row', icon: '💎', target: 7, type: 'streak' },
        { id: 'streak-30', name: '30-Day Streak', description: 'Meditate 30 days in a row', icon: '⭐', target: 30, type: 'streak' },
        { id: 'sessions-10', name: '10 Sessions', description: 'Complete 10 meditation sessions', icon: '🧘', target: 10, type: 'sessions' },
        { id: 'sessions-50', name: '50 Sessions', description: 'Complete 50 meditation sessions', icon: '🏆', target: 50, type: 'sessions' },
        { id: 'night-owl', name: 'Night Owl', description: 'Meditate after 8 PM', icon: '🌙', target: 1, type: 'special' },
        { id: 'early-bird', name: 'Early Bird', description: 'Meditate before 7 AM', icon: '🌅', target: 1, type: 'special' }
    ];

    const badgesGrid = document.getElementById('badgesGrid');
    badgesGrid.innerHTML = '';

    badges.forEach(badge => {
        const badgeDiv = document.createElement('div');
        badgeDiv.className = 'badge';

        const isEarned = appState.achievements.some(a => a.id === badge.id);
        if (isEarned) {
            badgeDiv.classList.add('earned');
        }

        const progress = calculateBadgeProgress(badge);

        badgeDiv.innerHTML = `
            <div class="badge-icon">${badge.icon}</div>
            <div class="badge-name">${badge.name}</div>
            <div class="badge-description">${badge.description}</div>
            <div class="badge-progress">
                <div class="badge-progress-bar" style="width: ${Math.min(progress * 100, 100)}%"></div>
            </div>
        `;

        badgesGrid.appendChild(badgeDiv);
    });
}

function calculateBadgeProgress(badge) {
    const totalMinutes = appState.sessions.reduce((sum, s) => sum + s.duration, 0);
    
    switch (badge.type) {
        case 'time':
            return totalMinutes / badge.target;
        case 'sessions':
            return appState.sessions.length / badge.target;
        case 'streak':
            return calculateCurrentStreak() / badge.target;
        default:
            return 0;
    }
}

function calculateCurrentStreak() {
    if (appState.sessions.length === 0) return 0;

    const dates = new Set(appState.sessions.map(s => s.date));
    let streak = 1;
    let currentDate = new Date();

    while (true) {
        const dateStr = currentDate.toLocaleDateString();
        if (dates.has(dateStr)) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }

    return streak;
}

function generateJourneyMap() {
    const milestones = [
        { minutes: 0, label: 'Start' },
        { minutes: 50, label: '50 min' },
        { minutes: 100, label: '100 min' },
        { minutes: 250, label: '250 min' },
        { minutes: 500, label: '500 min' },
        { minutes: 1000, label: '1000 min' }
    ];

    const journeyMap = document.getElementById('journeyMap');
    journeyMap.innerHTML = '';

    const totalMinutes = appState.sessions.reduce((sum, s) => sum + s.duration, 0);

    milestones.forEach(milestone => {
        const milestoneDiv = document.createElement('div');
        milestoneDiv.className = 'journey-milestone';
        
        if (totalMinutes >= milestone.minutes) {
            milestoneDiv.classList.add('completed');
        }

        milestoneDiv.innerHTML = `
            <div class="milestone-dot">✓</div>
            <div class="milestone-label">${milestone.label}</div>
        `;

        journeyMap.appendChild(milestoneDiv);
    });
}

// --- pmr (progressive muscle relaxation) ---

function initializePMRPage() {
    const paceBtns = document.querySelectorAll('.pace-btn');
    const startPMRBtn = document.getElementById('startPMRBtn');
    const stopPMRBtn = document.getElementById('stopPMRBtn');
    const muscleGroups = document.querySelectorAll('.muscle-group');

    paceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            paceBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    startPMRBtn.addEventListener('click', startPMRSession);
    stopPMRBtn.addEventListener('click', stopPMRSession);

    muscleGroups.forEach(group => {
        group.addEventListener('click', () => {
            group.classList.toggle('active');
        });
    });
}

function startPMRSession() {
    const activePace = document.querySelector('.pace-btn.active').dataset.pace;
    const paceSettings = {
        beginner: { tension: 5, release: 10 },
        intermediate: { tension: 4, release: 8 },
        advanced: { tension: 3, release: 6 }
    };

    const settings = paceSettings[activePace];
    
    document.getElementById('startPMRBtn').disabled = true;
    document.getElementById('stopPMRBtn').disabled = false;

    const muscleGroups = [
        'head', 'neck', 'shoulders', 'upper-arms', 'forearms', 'hands',
        'chest', 'abdomen', 'thighs', 'calves', 'feet'
    ];

    let groupIndex = 0;

    function processNextGroup() {
        if (groupIndex >= muscleGroups.length) {
            completePMRSession();
            return;
        }

        const group = muscleGroups[groupIndex];
        const elements = document.querySelectorAll(`[data-group="${group}"]`);
        
        elements.forEach(el => el.classList.add('active'));
        
        document.getElementById('pmrStatus').textContent = `Tensing: ${group}`;
        document.getElementById('pmrTimer').textContent = `${settings.tension}s`;

        let countdown = settings.tension;
        const tensionInterval = setInterval(() => {
            countdown--;
            document.getElementById('pmrTimer').textContent = `${countdown}s`;
            if (countdown <= 0) {
                clearInterval(tensionInterval);
                
                elements.forEach(el => el.classList.remove('active'));
                document.getElementById('pmrStatus').textContent = `Relaxing: ${group}`;
                document.getElementById('pmrTimer').textContent = `${settings.release}s`;

                let releaseCountdown = settings.release;
                const releaseInterval = setInterval(() => {
                    releaseCountdown--;
                    document.getElementById('pmrTimer').textContent = `${releaseCountdown}s`;
                    if (releaseCountdown <= 0) {
                        clearInterval(releaseInterval);
                        groupIndex++;
                        processNextGroup();
                    }
                }, 1000);
            }
        }, 1000);
    }

    processNextGroup();
}

function stopPMRSession() {
    document.getElementById('startPMRBtn').disabled = false;
    document.getElementById('stopPMRBtn').disabled = true;
    document.getElementById('pmrStatus').textContent = '';
    document.getElementById('pmrTimer').textContent = '';
    
    document.querySelectorAll('.muscle-group').forEach(el => {
        el.classList.remove('active');
    });
}

function completePMRSession() {
    document.getElementById('pmrCertificate').style.display = 'block';
    document.getElementById('startPMRBtn').disabled = false;
    document.getElementById('stopPMRBtn').disabled = true;
    
    setTimeout(() => {
        document.getElementById('pmrCertificate').style.display = 'none';
    }, 5000);
}

// --- community/group ---
// numbers are simulated for now

function initializeGroupPage() {
    updateGroupStats();
    setInterval(updateGroupStats, 3000);
}

function updateGroupStats() {
    // fake data for now
    const baseCount = 1000 + Math.floor(Math.random() * 500);
    const count = baseCount + Math.floor(Math.sin(Date.now() / 5000) * 200);
    
    document.getElementById('soulsCount').textContent = count;

    const energy = 30 + Math.floor(Math.random() * 50);
    document.getElementById('energyFill').style.width = energy + '%';

    const globalMinutes = Math.floor(Math.random() * 50000) + 10000;
    document.getElementById('globalMinutes').textContent = globalMinutes.toLocaleString();
    
    document.getElementById('activeUsers').textContent = count.toLocaleString();

    // 10% chance to show celebration
    if (Math.random() < 0.1) {
        showMilestoneCelebration();
    }
}

function showMilestoneCelebration() {
    const celebrations = [
        '🎉 100,000 minutes meditated today!',
        '✨ 5,000 souls meditating together!',
        '🌟 Peak meditation time reached!',
        '💎 Community energy at maximum!'
    ];

    const message = celebrations[Math.floor(Math.random() * celebrations.length)];
    const container = document.getElementById('milestoneCelebrations');
    
    const celebDiv = document.createElement('div');
    celebDiv.className = 'celebration-message';
    celebDiv.textContent = message;
    container.appendChild(celebDiv);

    setTimeout(() => celebDiv.remove(), 3000);
}

// --- mood recommendations ---

function initializeMoodPage() {
    const moodBtns = document.querySelectorAll('.mood-btn');
    const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
    const apiKeyInput = document.getElementById('apiKey');

    if (appState.apiKey) {
        apiKeyInput.value = appState.apiKey;
    }

    moodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mood = btn.dataset.mood;
            getMoodRecommendation(mood);
        });
    });

    saveApiKeyBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            appState.apiKey = key;
            localStorage.setItem('anthropicApiKey', key);
            showNotification('API key saved securely', 'success');
        }
    });

    loadFavorites();
}

async function getMoodRecommendation(mood) {
    if (!appState.apiKey) {
        showNotification('Please enter your API key first', 'error');
        return;
    }

    showNotification('Getting personalized recommendation...', 'info');

    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': appState.apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-5-sonnet-20241022',
                max_tokens: 500,
                messages: [{
                    role: 'user',
                    content: `I'm feeling ${mood} right now. Recommend a meditation session for me with:
1. Suggested ambient sounds (choose from: rain, ocean, forest, singing bowls, piano, white noise)
2. Recommended meditation duration (5-30 minutes)
3. Breathing pattern (4-7-8, box breathing, or 5-5-5)
4. A brief personalized meditation prompt

Format your response as JSON with keys: sounds, duration, breathing, prompt`
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        const recommendation = data.content[0].text;

        // Try to parse as JSON
        try {
            const parsed = JSON.parse(recommendation);
            displayRecommendation(parsed, mood);
        } catch (e) {
            // If not JSON, just display the text
            displayRecommendation({ prompt: recommendation }, mood);
        }

    } catch (error) {
        console.error('Error fetching recommendation:', error);
        showNotification('Could not fetch recommendation. Check your API key.', 'error');
        
        // Fallback to preset recommendations
        const fallbackRecommendations = {
            calm: { sounds: ['rain', 'piano'], duration: 20, breathing: '5-5-5', prompt: 'Focus on the gentle sound of rain and let your mind settle into peace.' },
            energized: { sounds: ['forest', 'bowls'], duration: 15, breathing: '4-7-8', prompt: 'Feel the energy of nature around you, grounding and revitalizing.' },
            anxious: { sounds: ['ocean', 'whitenoise'], duration: 25, breathing: '4-7-8', prompt: 'Let the waves wash away your worries. You are safe and grounded.' },
            happy: { sounds: ['piano', 'bowls'], duration: 10, breathing: '5-5-5', prompt: 'Celebrate this moment of joy and gratitude.' },
            sad: { sounds: ['rain', 'forest'], duration: 30, breathing: 'box', prompt: 'Allow yourself to feel. Compassion and healing are within you.' },
            stressed: { sounds: ['ocean', 'rain'], duration: 20, breathing: '4-7-8', prompt: 'With each breath, release the tension. You are in control.' }
        };

        displayRecommendation(fallbackRecommendations[mood], mood);
    }
}

function displayRecommendation(rec, mood) {
    const display = document.getElementById('recommendationDisplay');
    const content = document.getElementById('recommendationContent');

    let html = `<strong>For your ${mood} mood:</strong><br>`;
    if (rec.sounds) {
        html += `<br>🎵 <strong>Sounds:</strong> ${Array.isArray(rec.sounds) ? rec.sounds.join(', ') : rec.sounds}<br>`;
    }
    if (rec.duration) {
        html += `⏱️ <strong>Duration:</strong> ${rec.duration} minutes<br>`;
    }
    if (rec.breathing) {
        html += `🌬️ <strong>Breathing:</strong> ${rec.breathing}<br>`;
    }
    if (rec.prompt) {
        html += `<br><em>"${rec.prompt}"</em>`;
    }

    content.innerHTML = html;
    display.style.display = 'block';

    // Save to favorites
    const favBtn = document.getElementById('startRecommendedBtn');
    favBtn.onclick = () => {
        saveFavorite(mood, rec);
    };
}

function saveFavorite(mood, recommendation) {
    const favorite = {
        id: Date.now(),
        mood,
        recommendation,
        savedAt: new Date().toLocaleDateString()
    };

    appState.favoriteRecommendations.push(favorite);
    localStorage.setItem('favoriteRecommendations', JSON.stringify(appState.favoriteRecommendations));
    
    loadFavorites();
    showNotification('Added to favorites!', 'success');
}

function loadFavorites() {
    const favoritesList = document.getElementById('favoritesList');
    favoritesList.innerHTML = '';

    if (appState.favoriteRecommendations.length === 0) {
        favoritesList.innerHTML = '<p style="color: var(--text-light);">No favorites yet</p>';
        return;
    }

    appState.favoriteRecommendations.forEach(fav => {
        const item = document.createElement('div');
        item.className = 'favorite-item';

        const name = document.createElement('div');
        name.className = 'favorite-item-name';
        name.textContent = `${fav.mood.charAt(0).toUpperCase() + fav.mood.slice(1)} - ${fav.savedAt}`;

        const actions = document.createElement('div');
        actions.className = 'favorite-item-actions';

        const useBtn = document.createElement('button');
        useBtn.className = 'btn-use';
        useBtn.textContent = 'Use';
        useBtn.onclick = () => displayRecommendation(fav.recommendation, fav.mood);

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = 'Delete';
        deleteBtn.onclick = () => {
            appState.favoriteRecommendations = appState.favoriteRecommendations.filter(f => f.id !== fav.id);
            localStorage.setItem('favoriteRecommendations', JSON.stringify(appState.favoriteRecommendations));
            loadFavorites();
        };

        actions.appendChild(useBtn);
        actions.appendChild(deleteBtn);

        item.appendChild(name);
        item.appendChild(actions);
        favoritesList.appendChild(item);
    });
}

// --- utils ---

function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    container.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function updateAllStats() {
    const totalMinutes = appState.sessions.reduce((sum, s) => sum + s.duration, 0);
    document.getElementById('totalMinutes').textContent = Math.round(totalMinutes);
    document.getElementById('totalSessions').textContent = appState.sessions.length;
    document.getElementById('currentStreak').textContent = calculateCurrentStreak();
    document.getElementById('badgesEarned').textContent = appState.achievements.length;

    generateBadges();
    generateJourneyMap();
}

function checkAchievements() {
    const totalMinutes = appState.sessions.reduce((sum, s) => sum + s.duration, 0);
    const newAchievements = [];

    if (totalMinutes >= 100 && !appState.achievements.some(a => a.id === 'min-100')) {
        newAchievements.push({ id: 'min-100', name: '100 Minutes' });
    }
    if (totalMinutes >= 500 && !appState.achievements.some(a => a.id === 'min-500')) {
        newAchievements.push({ id: 'min-500', name: '500 Minutes' });
    }
    if (totalMinutes >= 1000 && !appState.achievements.some(a => a.id === 'min-1000')) {
        newAchievements.push({ id: 'min-1000', name: '1000 Minutes' });
    }

    newAchievements.forEach(achievement => {
        appState.achievements.push(achievement);
        celebrateAchievement(achievement);
    });

    if (newAchievements.length > 0) {
        saveStoredData();
    }
}

function celebrateAchievement(achievement) {
    showNotification(`🎉 Achievement Unlocked: ${achievement.name}!`, "success");
    // maybe add confetti here later
}

function setupEventListeners() {
    document.querySelectorAll('[data-page]').forEach(btn => {
        if (btn.tagName === 'BUTTON' && !btn.classList.contains('preset-btn') && 
            !btn.classList.contains('pattern-btn') && !btn.classList.contains('pace-btn') &&
            !btn.classList.contains('mood-btn')) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                navigateToPage(btn.dataset.page);
            });
        }
    });
}

function saveStoredData() {
    localStorage.setItem("meditateMe_sessions", JSON.stringify(appState.sessions));
    localStorage.setItem("meditateMe_rituals", JSON.stringify(appState.rituals));
    localStorage.setItem("meditateMe_achievements", JSON.stringify(appState.achievements));
}

function loadStoredData() {
    const sessions = localStorage.getItem('meditateMe_sessions');
    const rituals = localStorage.getItem('meditateMe_rituals');
    const achievements = localStorage.getItem('meditateMe_achievements');

    if (sessions) appState.sessions = JSON.parse(sessions);
    if (rituals) appState.rituals = JSON.parse(rituals);
    if (achievements) appState.achievements = JSON.parse(achievements);
}

// --- particles ---
// floating pearl effect in background

function initializePearlParticles() {
    const canvas = document.getElementById('pearlCanvas');
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.3;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }

        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Create particles
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });

        requestAnimationFrame(animate);
    }

    animate();

    // Handle window resize
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Initialize on page load
console.log('Meditate Me app loaded successfully 🧘');
