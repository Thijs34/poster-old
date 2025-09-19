    /* PARTICLE BACKGROUND */
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];

    function resizeParticles() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
      const count = Math.floor((w*h) / 18000);
      particles = Array.from({length: count}, () => ({
        x: Math.random()*w, y: Math.random()*h,
        vx: (Math.random()-0.5)*0.4, vy: (Math.random()-0.5)*0.4,
        r: Math.random()*1.6+0.6, a: Math.random()*0.5+0.2
      }));
    }
    function drawParticles() {
      ctx.clearRect(0,0,w,h);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x<0||p.x>w) p.vx*=-1; if (p.y<0||p.y>h) p.vy*=-1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fillStyle = `rgba(255,255,255,${p.a})`; ctx.fill();
      });
      requestAnimationFrame(drawParticles);
    }

    /* FLOATING CHIPS - Updated to reflect your interests */
    const chipTexts = [
      'Web Development','App Design','UX/UI','React','TypeScript','Gaming',
      'Fitness','Nightlife','Socializing','Coding'
    ];
    const chipContainer = document.getElementById('chips');
    const poster = document.getElementById('poster');
    const safeZone = document.querySelector('.safe-zone');
    const band = document.getElementById('band');

    function rectRel(el, parent){
      const r = el.getBoundingClientRect();
      const p = parent.getBoundingClientRect();
      return { left:r.left-p.left, top:r.top-p.top, right:r.right-p.left, bottom:r.bottom-p.top, width:r.width, height:r.height };
    }

    function placeChips(){
      chipContainer.innerHTML = '';
      const posterRect = rectRel(poster, poster);
      const safe = rectRel(safeZone, poster);
      const bandRect = rectRel(band, poster);
      const placed = [];

      chipTexts.forEach((t,i)=>{
        const s = document.createElement('span'); s.className='chip'; s.textContent=t; chipContainer.appendChild(s);
        const chipRect = s.getBoundingClientRect();
        const cw = chipRect.width || 80, ch = chipRect.height || 28;
        let x=0,y=0, tries=0;
        const maxY = Math.min(posterRect.height*0.68, bandRect.top-10);
        do {
          x = 10 + Math.random()*(posterRect.width - cw - 20);
          y = 10 + Math.random()*(maxY - ch - 20);
          const overlapsSafe = !(x+cw < safe.left-12 || x > safe.right+12 || y+ch < safe.top-12 || y > safe.bottom+12);
          const overlapsBand = y+ch > bandRect.top-8;
          const overlapsOther = placed.some(p=> Math.hypot((p.x-x),(p.y-y)) < 60 );
          if(!overlapsSafe && !overlapsBand && !overlapsOther) break;
          tries++;
        } while(tries<200);
        s.style.setProperty('--x', x+'px');
        s.style.setProperty('--y', y+'px');
        s.style.setProperty('--dur', (12 + Math.random()*10)+'s');
        placed.push({x,y});
      });
    }

    function revealChips() {
      const chips = document.querySelectorAll('.chip');
      chips.forEach((chip, i) => {
        setTimeout(() => chip.classList.add('loaded'), i * 120);
      });
    }

    /* SLIDESHOW FUNCTIONALITY */
    function initSlideshow() {
      const slides = document.querySelectorAll('.slide');
      const indicators = document.querySelectorAll('.indicator');
      let currentSlide = 0;
      
      // Function to show a specific slide
      function showSlide(index) {
        // Remove active class from all slides and indicators
        slides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(indicator => indicator.classList.remove('active'));
        
        // Add active class to current slide and indicator
        slides[index].classList.add('active');
        indicators[index].classList.add('active');
        
        currentSlide = index;
      }
      
      // Function to advance to next slide
      function nextSlide() {
        let nextIndex = (currentSlide + 1) % slides.length;
        showSlide(nextIndex);
      }
      
      // Add click events to indicators
      indicators.forEach(indicator => {
        indicator.addEventListener('click', () => {
          const index = parseInt(indicator.getAttribute('data-index'));
          showSlide(index);
        });
      });
      
      // Start automatic slideshow
      setInterval(nextSlide, 4000); // Change slide every 4 seconds
    }

    /* COUNT UP STATS */
    function countUp(el){
      const to = +el.dataset.to || 0; let cur=0; const dur=1400; const start=performance.now();
      function step(t){
        const p = Math.min(1, (t-start)/dur);
        cur = Math.floor(to * (0.2 + 0.8 * (p*p*(3-2*p)))); // ease
        el.textContent = cur;
        if(p<1) requestAnimationFrame(step); else el.textContent = to;
      }
      requestAnimationFrame(step);
    }
    const io = new IntersectionObserver(entries=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.querySelectorAll('.count').forEach(countUp); io.unobserve(e.target); } });
    },{threshold:.4});

    /* INIT */
    window.addEventListener('resize', ()=>{ resizeParticles(); placeChips(); });
    resizeParticles(); drawParticles(); placeChips(); io.observe(document.getElementById('band'));

    /* LOAD ANIMATION */
    window.addEventListener('load', ()=>{
      document.body.classList.add('loaded');
      setTimeout(revealChips, 1400);
      initSlideshow(); // Initialize the slideshow
    });