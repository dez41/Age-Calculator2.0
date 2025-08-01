// DOM Elements
const ageForm = document.getElementById('ageForm');
const birthdateInput = document.getElementById('birthdate');
const resultDiv = document.getElementById('result');
const shareSection = document.getElementById('shareSection');
const shareBtn = document.getElementById('shareBtn');
const themeToggle = document.getElementById('themeToggle');
const zodiacContent = document.querySelector('#zodiacInfo .zodiac-content');
const countdownContent = document.querySelector('#nextBirthday .countdown-content');
const monthImageContainer = document.querySelector('.month-image-container');

// Chart instance
let ageChart;

// Initialize the app
function init() {
  createStars();
  setMaxDate();
  loadLastCalculation();
  initTheme();
  setupEventListeners();
  
  // Test with a sample date (remove in production)
  // birthdateInput.value = '1990-06-15';
}

// Set max date to today
function setMaxDate() {
  const today = new Date().toISOString().split('T')[0];
  birthdateInput.setAttribute('max', today);
}

// Create starry background
function createStars() {
  const starsContainer = document.getElementById('stars');
  const starsCount = 100;
  
  for (let i = 0; i < starsCount; i++) {
    const star = document.createElement('div');
    star.classList.add('star');
    
    const size = Math.random() * 3;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const duration = 2 + Math.random() * 5;
    
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${x}%`;
    star.style.top = `${y}%`;
    star.style.animationDuration = `${duration}s`;
    
    starsContainer.appendChild(star);
  }
}

// Load last calculation from localStorage
function loadLastCalculation() {
  const lastBirthdate = localStorage.getItem('lastBirthdate');
  if (lastBirthdate) {
    birthdateInput.value = lastBirthdate;
  }
}

// Theme management
function initTheme() {
  const currentTheme = localStorage.getItem('theme') || 'dark';
  document.body.classList.toggle('dark-theme', currentTheme === 'dark');
}

// Event listeners setup
function setupEventListeners() {
  ageForm.addEventListener('submit', handleFormSubmit);
  shareBtn.addEventListener('click', handleShare);
  themeToggle.addEventListener('click', toggleTheme);
}

function toggleTheme() {
  document.body.classList.toggle('dark-theme');
  const newTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
  localStorage.setItem('theme', newTheme);
}

// Main form handler
function handleFormSubmit(e) {
  e.preventDefault();
  
  if (!birthdateInput.value) {
    showError("Please enter a valid date");
    return;
  }

  const birthdate = new Date(birthdateInput.value);
  const today = new Date();
  
  if (birthdate > today) {
    showError("Birthdate cannot be in the future!");
    return;
  }
  
  const { years, months, days } = calculateAge(birthdate, today);
  const totalDays = calculateTotalDays(birthdate, today);
  const { nextBirthday, daysUntilBirthday } = calculateNextBirthday(birthdate, today);
  
  displayResults(years, months, days, totalDays, daysUntilBirthday, birthdate);
  localStorage.setItem('lastBirthdate', birthdateInput.value);
}

// Age calculation functions
function calculateAge(birthdate, today) {
  let years = today.getFullYear() - birthdate.getFullYear();
  let months = today.getMonth() - birthdate.getMonth();
  let days = today.getDate() - birthdate.getDate();
  
  if (months < 0 || (months === 0 && days < 0)) {
    years--;
    months += 12;
  }
  
  if (days < 0) {
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += lastMonth.getDate();
    months--;
  }
  
  return { years, months, days };
}

function calculateTotalDays(birthdate, today) {
  const diffTime = Math.abs(today - birthdate);
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function calculateNextBirthday(birthdate, today) {
  const currentYear = today.getFullYear();
  let nextBirthday = new Date(currentYear, birthdate.getMonth(), birthdate.getDate());
  
  if (nextBirthday < today) {
    nextBirthday.setFullYear(currentYear + 1);
  }
  
  const daysUntilBirthday = Math.ceil((nextBirthday - today) / (1000 * 60 * 60 * 24));
  
  return { nextBirthday, daysUntilBirthday };
}

// Display functions
function displayResults(y, m, d, totalDays, bdayCountdown, birthdate) {
  showAgeResults(y, m, d);
  showAstrologicalInfo(birthdate);
  showBirthdayCountdown(bdayCountdown);
  renderAgeChart(y, m, d);
  shareSection.style.display = 'block';
}

function showAgeResults(y, m, d) {
  resultDiv.innerHTML = `
    <div class="age-result">
      <h3>Your Age Is</h3>
      <div class="age-display">
        <div class="age-unit" style="animation: fadeInUp 0.5s ease 0s forwards">
          <div class="age-value">${y}</div>
          <div class="age-label">Years</div>
        </div>
        <div class="age-unit" style="animation: fadeInUp 0.5s ease 0.1s forwards">
          <div class="age-value">${m}</div>
          <div class="age-label">Months</div>
        </div>
        <div class="age-unit" style="animation: fadeInUp 0.5s ease 0.2s forwards">
          <div class="age-value">${d}</div>
          <div class="age-label">Days</div>
        </div>
      </div>
    </div>
  `;
  resultDiv.classList.add('active');
}

function showAstrologicalInfo(birthdate) {
  const month = birthdate.getMonth() + 1;
  const day = birthdate.getDate();
  const year = birthdate.getFullYear();
  
  const westernZodiac = getWesternZodiac(month, day);
  const chineseZodiac = getChineseZodiac(year);
  const birthstone = getBirthstone(month);
  const monthInfo = getMonthImage(month);

  // Update the zodiac content
  zodiacContent.innerHTML = `
    <div class="sign-group">
      <div class="sign-title">Western:</div>
      <div class="sign-value">${westernZodiac.emoji} ${westernZodiac.sign}</div>
    </div>
    <div class="sign-group">
      <div class="sign-title">Chinese:</div>
      <div class="sign-value">${chineseZodiac.emoji} ${chineseZodiac.sign}</div>
    </div>
    <div class="sign-group">
      <div class="sign-title">Birthstone:</div>
      <div class="sign-value">${birthstone.emoji} ${birthstone.stone}</div>
    </div>
  `;

  // Update the month image separately
  const monthImageWrapper = document.createElement('div');
  monthImageWrapper.className = 'month-image-wrapper';
  monthImageWrapper.innerHTML = `
    <img src="${monthInfo.img}" alt="${monthInfo.desc}" class="month-image">
    <div class="month-desc">${monthInfo.desc}</div>
  `;
  
  // Clear existing and add new month image container
  const existingContainer = document.querySelector('.month-image-container');
  if (existingContainer) {
    existingContainer.remove();
  }
  
  const newContainer = document.createElement('div');
  newContainer.className = 'sign-group month-image-container';
  newContainer.innerHTML = `
    <div class="sign-title">Month:</div>
  `;
  newContainer.appendChild(monthImageWrapper);
  
  zodiacContent.appendChild(newContainer);
  
  // Verify image load
  const img = new Image();
  img.src = monthInfo.img;
  img.onerror = () => {
    console.warn('Failed to load month image:', monthInfo.img);
    document.querySelector('.month-image').src = './images/default.jpg';
  };
}

function showBirthdayCountdown(days) {
  countdownContent.innerHTML = days === 0 ? `
    <div style="color: var(--success); font-weight: 500;">Today is your birthday! 🎉</div>
  ` : `
    <div style="font-size: 18px; font-weight: 500;">${days}</div>
    <div>days remaining</div>
  `;
}

function renderAgeChart(y, m, d) {
  const ctx = document.getElementById('ageChart').getContext('2d');
  
  if (ageChart) ageChart.destroy();
  
  ageChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Years', 'Months', 'Days'],
      datasets: [{
        data: [y, m, d],
        backgroundColor: ['#4361ee', '#4895ef', '#4cc9f0'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { family: 'Poppins' }
          }
        }
      }
    }
  });
}

// Astrological data functions
function getWesternZodiac(month, day) {
  const zodiacSigns = [
    { sign: 'Capricorn', emoji: '♑', dateRange: [[1, 1], [1, 19]] },
    { sign: 'Aquarius', emoji: '♒', dateRange: [[1, 20], [2, 18]] },
    { sign: 'Pisces', emoji: '♓', dateRange: [[2, 19], [3, 20]] },
    { sign: 'Aries', emoji: '♈', dateRange: [[3, 21], [4, 19]] },
    { sign: 'Taurus', emoji: '♉', dateRange: [[4, 20], [5, 20]] },
    { sign: 'Gemini', emoji: '♊', dateRange: [[5, 21], [6, 20]] },
    { sign: 'Cancer', emoji: '♋', dateRange: [[6, 21], [7, 22]] },
    { sign: 'Leo', emoji: '♌', dateRange: [[7, 23], [8, 22]] },
    { sign: 'Virgo', emoji: '♍', dateRange: [[8, 23], [9, 22]] },
    { sign: 'Libra', emoji: '♎', dateRange: [[9, 23], [10, 22]] },
    { sign: 'Scorpio', emoji: '♏', dateRange: [[10, 23], [11, 21]] },
    { sign: 'Sagittarius', emoji: '♐', dateRange: [[11, 22], [12, 21]] },
    { sign: 'Capricorn', emoji: '♑', dateRange: [[12, 22], [12, 31]] }
  ];

  return zodiacSigns.find(sign => {
    const [startMonth, startDay] = sign.dateRange[0];
    const [endMonth, endDay] = sign.dateRange[1];
    return (month === startMonth && day >= startDay) || 
           (month === endMonth && day <= endDay);
  }) || { sign: 'Unknown', emoji: '❓' };
}

function getChineseZodiac(year) {
  const animals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 
                  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  const emojis = ['🐀', '🐂', '🐅', '🐇', '🐉', '🐍', 
                 '🐎', '🐐', '🐒', '🐓', '🐕', '🐖'];
  const index = (year - 4) % 12;
  return {
    sign: animals[index < 0 ? index + 12 : index],
    emoji: emojis[index < 0 ? index + 12 : index]
  };
}

function getBirthstone(month) {
  const birthstones = [
    { stone: 'Garnet', emoji: '🔴' },
    { stone: 'Amethyst', emoji: '🟣' },
    { stone: 'Aquamarine', emoji: '🔵' },
    { stone: 'Diamond', emoji: '💎' },
    { stone: 'Emerald', emoji: '🟢' },
    { stone: 'Pearl', emoji: '⚪' },
    { stone: 'Ruby', emoji: '🔴' },
    { stone: 'Peridot', emoji: '🟢' },
    { stone: 'Sapphire', emoji: '🔵' },
    { stone: 'Opal', emoji: '🌈' },
    { stone: 'Topaz', emoji: '🟠' },
    { stone: 'Turquoise', emoji: '🔵' }
  ];
  return birthstones[month - 1] || { stone: 'Unknown', emoji: '❓' };
}

function getMonthImage(month) {
  const monthImages = {
    1: { img: "./images/january.jpg", desc: "Winter Snowscape" },
    2: { img: "./images/february.jpg", desc: "Valentine Hearts" },
    3: { img: "./images/march.jpg", desc: "Spring Flowers" },
    4: { img: "./images/april.jpg", desc: "Cherry Blossoms" },
    5: { img: "./images/may.jpg", desc: "Green Meadows" },
    6: { img: "./images/june.jpg", desc: "Summer Beach" },
    7: { img: "./images/july.jpg", desc: "Fireworks Display" },
    8: { img: "./images/august.jpg", desc: "Sunflower Field" },
    9: { img: "./images/september.jpg", desc: "Autumn Foliage" },
    10: { img: "./images/october.jpg", desc: "Pumpkin Harvest" },
    11: { img: "./images/november.jpg", desc: "Fall Forest" },
    12: { img: "./images/december.jpg", desc: "Winter Cabin" }
  };
  
  return monthImages[month] || { img: "./images/default.jpg", desc: "Month Symbol" };
}

// Utility functions
function showError(message) {
  resultDiv.innerHTML = `
    <div class="age-result">
      <h3>Error</h3>
      <p>${message}</p>
    </div>
  `;
  resultDiv.classList.add('error');
  shareSection.style.display = 'none';
}

async function handleShare() {
  const ageText = document.querySelector('.age-result h3').textContent + ' ' + 
                 Array.from(document.querySelectorAll('.age-value'))
                      .map(el => el.textContent)
                      .join('/');
  
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'My Cosmic Age',
        text: `${ageText}. Calculate your age too!`,
        url: window.location.href
      });
    } catch (err) {
      console.log('Sharing cancelled', err);
    }
  } else {
    try {
      await navigator.clipboard.writeText(ageText);
      alert('Results copied to clipboard!');
    } catch (err) {
      alert('Could not share results. Please copy manually.');
    }
  }
}

// Initialize the app
window.addEventListener('DOMContentLoaded', init);