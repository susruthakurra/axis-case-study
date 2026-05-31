/**
 * AXIS Case-Study JavaScript Logic (Revision 1)
 * Core Interactions: Waveform drawing, scroll timelines, interactive SVGs, mockups, filters
 */

document.addEventListener('DOMContentLoaded', () => {
  initWaveformCanvas();
  initTimelineScroll();
  initInsightCharts();
  initHrvGraphs();
  initInteractiveArchitecture();
  initAppTour();
  initScrollNav();
});

/* =========================================================================
   1. Canvas Waveform System (Heart Pulse & EDA Signalling)
   ========================================================================= */
function initWaveformCanvas() {
  const canvas = document.getElementById('hero-wave-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationId;

  function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  let time = 0;
  const waves = [
    {
      amplitude: 25,
      frequency: 0.003,
      speed: 0.015,
      yOffset: canvas.height * 0.45,
      color: 'rgba(194, 181, 155, 0.25)', // neutral khaki
      lineWidth: 1.5,
      type: 'sinus'
    },
    {
      amplitude: 15,
      frequency: 0.005,
      speed: 0.025,
      yOffset: canvas.height * 0.55,
      color: 'rgba(163, 177, 138, 0.2)', // muted sage
      lineWidth: 1,
      type: 'eda'
    },
    {
      amplitude: 45,
      frequency: 0.01,
      speed: 0.04,
      yOffset: canvas.height * 0.5,
      color: 'rgba(110, 106, 94, 0.15)', // olive gray ECG
      lineWidth: 1.25,
      type: 'ecg'
    }
  ];

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    time += 0.5;

    waves[0].yOffset = canvas.height * 0.45;
    waves[1].yOffset = canvas.height * 0.6;
    waves[2].yOffset = canvas.height * 0.5;

    waves.forEach(wave => {
      ctx.beginPath();
      ctx.strokeStyle = wave.color;
      ctx.lineWidth = wave.lineWidth;

      for (let x = 0; x < canvas.width; x++) {
        let y = wave.yOffset;

        if (wave.type === 'sinus') {
          y += Math.sin(x * wave.frequency + time * wave.speed) * wave.amplitude;
        } 
        else if (wave.type === 'eda') {
          y += Math.sin(x * wave.frequency + time * wave.speed) * wave.amplitude +
               Math.cos(x * 0.001 + time * 0.005) * 20;
        } 
        else if (wave.type === 'ecg') {
          const cyclePeriod = 200;
          const phase = (x - time * wave.speed * 40) % cyclePeriod;
          let pulse = 0;

          if (phase > 40 && phase < 45) {
            pulse = Math.sin((phase - 40) * Math.PI / 5) * 6;
          } else if (phase >= 45 && phase < 47) {
            pulse = -((phase - 45) / 2) * 5;
          } else if (phase >= 47 && phase < 50) {
            pulse = ((phase - 47) / 3) * wave.amplitude;
          } else if (phase >= 50 && phase < 53) {
            pulse = -wave.amplitude * 0.4 + ((phase - 50) / 3) * (wave.amplitude * 0.4);
          } else if (phase >= 57 && phase < 65) {
            pulse = Math.sin((phase - 57) * Math.PI / 8) * 10;
          }

          y += pulse;
        }

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    });

    animationId = requestAnimationFrame(draw);
  }

  draw();
}

/* =========================================================================
   2. Timeline Progress Engine (Scroll Drawing & Node Activation)
   ========================================================================= */
function initTimelineScroll() {
  const section = document.querySelector('.timeline-section');
  const progressLine = document.querySelector('.timeline-progress');
  const items = document.querySelectorAll('.timeline-item');
  if (!section || !progressLine || items.length === 0) return;

  window.addEventListener('scroll', () => {
    const rect = section.getBoundingClientRect();
    const sectionHeight = rect.height;
    const windowHeight = window.innerHeight;

    const triggerStart = rect.top - windowHeight / 2;
    const scrollRange = sectionHeight;
    let percent = (-triggerStart / scrollRange) * 100;

    if (percent < 0) percent = 0;
    if (percent > 100) percent = 100;

    progressLine.style.height = `${percent}%`;
  });

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -15% 0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, observerOptions);

  items.forEach(item => observer.observe(item));
}

/* =========================================================================
   3. Visual Insight Charts (SVG Donut Progress Fill)
   ========================================================================= */
function initInsightCharts() {
  const insightSection = document.querySelector('.insights-section');
  const donutLines = document.querySelectorAll('.chart-donut-fg');
  if (!insightSection || donutLines.length === 0) return;

  const observerOptions = {
    root: null,
    threshold: 0.3
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        donutLines.forEach(circle => {
          const value = circle.getAttribute('data-value');
          const circumference = 283;
          const offset = circumference - (value / 100) * circumference;
          circle.style.strokeDashoffset = offset;
        });
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  observer.observe(insightSection);

  // ScrollReveal scroll hooks
  const reveals = document.querySelectorAll('.scroll-reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, { rootMargin: '0px 0px -100px 0px' });

  reveals.forEach(el => revealObserver.observe(el));
}

/* =========================================================================
   4. Animate HRV Pulse Graph Intervals
   ========================================================================= */
function initHrvGraphs() {
  const restedCanvas = document.getElementById('hrv-rested-canvas');
  const stressedCanvas = document.getElementById('hrv-stressed-canvas');
  if (!restedCanvas || !stressedCanvas) return;

  const drawChart = (canvas, intervals, color) => {
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 80;

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    let x = 10;
    const spacing = canvas.width / (intervals.length + 1);
    ctx.moveTo(0, 40);

    intervals.forEach((interval, idx) => {
      const nextX = x + spacing;
      ctx.lineTo(x, 40); // Baseline before beat
      ctx.lineTo(x + 10, 40);
      ctx.lineTo(x + 13, 50); // Q dip
      ctx.lineTo(x + 18, 10); // R peak
      ctx.lineTo(x + 23, 70); // S dip
      ctx.lineTo(x + 28, 40); // baseline
      ctx.lineTo(x + 35, 30); // T dome
      ctx.lineTo(x + 45, 40);
      ctx.lineTo(nextX, 40); // post beat interval space

      x = nextX;
    });
    ctx.stroke();

    // Render timestamps underneath
    ctx.fillStyle = '#5F5A54';
    ctx.font = '9px sans-serif';
    x = 10;
    intervals.forEach((interval, idx) => {
      if (idx < intervals.length - 1) {
        ctx.fillText(`${interval}ms`, x + spacing/2 - 10, 75);
      }
      x += spacing;
    });
  };

  // Variable intervals (rested parasympathetic state)
  drawChart(restedCanvas, [820, 740, 810, 720], '#A3B18A');
  // Rigid intervals (stressed sympathetic state)
  drawChart(stressedCanvas, [750, 752, 749, 751], '#8B7355');
}

/* =========================================================================
   5. Interactive Overall System Architecture SVG Clicking Mappings
   ========================================================================= */
const nodeDetails = {
  'ppg': {
    title: 'PPG Sensor (MAX30102)',
    what: 'Optical sensor that shines small LED beams into skin tissue to track capillaries blood volume shifts.',
    why: 'Directly measures the exact milliseconds between heartbeats, providing raw timing sequences to calculate HRV.',
    axis: 'Contact pads are situated at the inner wrist bezel of AXIS, gathering constant heart beats without active user intervention.'
  },
  'eda': {
    title: 'EDA Sensor (Galvanic Sweat contacts)',
    what: 'Pair of stainless steel contacts that pass a minor micro-current to measure skin sweat conductance levels.',
    why: 'Tracks activation of sympathetic nervous system, capturing emotional arousal shifts or sudden panic surges.',
    axis: 'Dual steel contacts rest against the inner wrist skin, feeding sweat rate levels to filters.'
  },
  'esp32': {
    title: 'ESP32 Microcontroller Core',
    what: 'Low-power system on a chip containing dual processors, memory storage, and integrated BLE antennas.',
    why: 'Runs onboard mathematical calculations, filters high-frequency noise, and determines stress spikes.',
    axis: 'Acts as the central motherboard inside the strap casing, bridging the sensors, haptic motor, and the app.'
  },
  'ai': {
    title: 'AI Anomaly Scoring Engine',
    what: 'A lightweight threshold model that calculates a personalized stress index from incoming metrics.',
    why: 'Adapts to individual baseline levels, avoiding errors caused by normal physical exercises or movements.',
    axis: 'Processes incoming feature calculations on-device, logging alerts to the companion app when limits are crossed.'
  },
  'dashboard': {
    title: 'Companion Dashboard App',
    what: 'Frontend client showing live graphs, historical correlation lists, and haptic custom setups.',
    why: 'Provides users with a clear, readable history of stress triggers and calming records without notifications fatigue.',
    axis: 'Syncs periodically with the watch via BLE, mapping stress index peaks to calendar events.'
  },
  'vibe': {
    title: 'Vibration Motor System',
    what: 'A silent, ERM cylinder motor generating soft tactile patterns.',
    why: 'Provides silent alerts directly to the skin, bypassing screen prompts to prompt self-regulation.',
    axis: 'Vibrates in a slow, expanding rhythm resembling a calm heartbeat, guiding breathing rates.'
  }
};

function initInteractiveArchitecture() {
  const panel = document.getElementById('arch-detail-panel');
  if (!panel) return;

  const placeholder = panel.querySelector('.detail-placeholder');
  const content = panel.querySelector('.detail-content');
  const dTitle = document.getElementById('detail-title');
  const dWhat = document.getElementById('detail-what');
  const dWhy = document.getElementById('detail-why');
  const dAxis = document.getElementById('detail-axis');

  // SVG group nodes selection
  const nodes = document.querySelectorAll('.interactive-node');
  if (nodes.length === 0) return;

  nodes.forEach(node => {
    node.addEventListener('click', () => {
      // Clear previous highlights
      nodes.forEach(n => n.classList.remove('highlighted'));
      // Highlight current clicked node
      node.classList.add('highlighted');

      const componentKey = node.getAttribute('data-component');
      const data = nodeDetails[componentKey];

      if (data) {
        // Toggle view blocks
        placeholder.style.display = 'none';
        content.style.display = 'block';

        // Set content text
        dTitle.innerText = data.title;
        dWhat.innerText = data.what;
        dWhy.innerText = data.why;
        dAxis.innerText = data.axis;
      }
    });
  });
}

/* =========================================================================
   6. Companion App Visual Walkthrough Tour
   ========================================================================= */
function initAppTour() {
  const cards = document.querySelectorAll('.annotation-pointer-card');
  const mockups = document.querySelectorAll('.tour-phone-mockup');
  if (cards.length === 0 || mockups.length === 0) return;

  cards.forEach(card => {
    card.addEventListener('click', () => {
      // Highlight card
      cards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const targetScreen = card.getAttribute('data-screen');

      // Update mockups stacks (dim inactive, focus active)
      mockups.forEach(mockup => {
        const id = mockup.getAttribute('id');
        if (id === `tour-phone-${targetScreen}`) {
          mockup.classList.remove('dimmed');
        } else {
          mockup.classList.add('dimmed');
        }
      });
    });
  });
}

/* =========================================================================
   7. Document Archive Vault Search & Categories Filtering
   ========================================================================= */


/* =========================================================================
   8. Scroll Nav highlight & progress bar
   ========================================================================= */
function initScrollNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const progressBar = document.querySelector('.progress-bar');

  window.addEventListener('scroll', () => {
    let currentId = '';
    const scrollPos = window.scrollY + window.innerHeight * 0.3;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });

    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if (progressBar) {
      progressBar.style.width = `${scrolled}%`;
    }
  });
}
