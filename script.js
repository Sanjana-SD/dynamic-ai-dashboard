/**
 * Croevo AI Dashboard Logic
 * Handles real-time simulation, animations, and data binding.
 */

const CONFIG = {
    updateInterval: 3000, // 3 seconds
    animationDuration: 1500,
    maxFeedItems: 8,
    ranges: {
        latency: { min: 82, max: 215 },
        accuracy: { min: 94.5, max: 99.8 },
        tokens: { min: 120, max: 4500 }
    }
};

const state = {
    latency: 142, // Initial value
    accuracy: 98.4,
    totalTokens: 1250430
};

// DOM Elements
const els = {
    latencyVal: document.getElementById('val-latency'),
    accuracyVal: document.getElementById('val-accuracy'),
    tokensVal: document.getElementById('val-tokens'),
    feedList: document.getElementById('feed-list'),
    cards: {
        latency: document.querySelector('.card:nth-child(1)'),
        accuracy: document.querySelector('.card:nth-child(2)'),
        tokens: document.querySelector('.card:nth-child(3)')
    }
};

/**
 * Utility: Random integer inclusive
 */
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

/**
 * Utility: Random float fixed to 1 decimal
 */
const randomFloat = (min, max) => (Math.random() * (max - min) + min).toFixed(1);

/**
 * Utility: Format large numbers with commas
 */
const formatNum = (num) => new Intl.NumberFormat('en-US').format(num);

/**
 * Animate a numeric value change
 */
function animateValue(element, start, end, duration, isFloat = false) {
    if (!element) return;
    
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // Quintic ease-out for ultra smooth premium feel
        const ease = 1 - Math.pow(1 - progress, 5);
        
        const current = start + (end - start) * ease;
        
        element.textContent = isFloat 
            ? current.toFixed(1) 
            : formatNum(Math.floor(current));

        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            element.textContent = isFloat ? end.toFixed(1) : formatNum(end);
        }
    };
    window.requestAnimationFrame(step);
}

/**
 * Create a feed entry element
 */
function createFeedItem(lat, acc, toks) {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const div = document.createElement('div');
    div.className = 'feed-item new';
    
    div.innerHTML = `
        <div class="feed-time">${time}</div>
        <div class="val-lat">${lat} ms</div>
        <div class="val-acc">${acc.toFixed(1)}%</div>
        <div class="val-tok">+${formatNum(toks)}</div>
    `;
    
    return div;
}

/**
 * Main update loop
 */
function updateDashboard() {
    // 1. Generate new metris
    const newLat = randomInt(CONFIG.ranges.latency.min, CONFIG.ranges.latency.max);
    const newAcc = parseFloat(randomFloat(CONFIG.ranges.accuracy.min, CONFIG.ranges.accuracy.max));
    const newTok = randomInt(CONFIG.ranges.tokens.min, CONFIG.ranges.tokens.max);
    
    const prevLat = state.latency;
    const prevAcc = state.accuracy;
    const prevTok = state.totalTokens;
    
    // Updates state
    state.latency = newLat;
    state.accuracy = newAcc;
    state.totalTokens += newTok;
    
    // 2. Animate Numbers
    animateValue(els.latencyVal, prevLat, state.latency, CONFIG.animationDuration);
    animateValue(els.accuracyVal, prevAcc, state.accuracy, CONFIG.animationDuration, true);
    animateValue(els.tokensVal, prevTok, state.totalTokens, CONFIG.animationDuration);
    
    // 3. Update Feed
    const feedItem = createFeedItem(newLat, newAcc, newTok);
    
    // Insert at top
    els.feedList.prepend(feedItem);
    
    // Prune old entries
    if (els.feedList.children.length > CONFIG.maxFeedItems) {
        els.feedList.lastElementChild.remove();
    }
}

/**
 * Initialize
 */
function init() {
    console.log('Croevo AI Dashboard: Initialized');
    
    // Initial feed population
    els.feedList.prepend(createFeedItem(state.latency, state.accuracy, 0));
    
    // Start loop
    setInterval(updateDashboard, CONFIG.updateInterval);
}

// Boot
document.addEventListener('DOMContentLoaded', init);
