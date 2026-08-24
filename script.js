document.addEventListener('DOMContentLoaded', () => {
    // 1. System Clock
    const clockElement = document.getElementById('js-sys-clock');
    if (clockElement) {
        const updateClock = () => {
            const now = new Date();
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            clockElement.textContent = `${hours}:${minutes}:${seconds}`;
        };
        updateClock();
        setInterval(updateClock, 1000);
    }

    // 2. Mobile Menu Toggle
    const menuToggle = document.getElementById('js-menu-toggle');
    const navMenu = document.getElementById('js-nav');
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navMenu.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });

        // Close menu when clicking outside or on links
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && e.target !== menuToggle) {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
            }
        });

        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
            });
        });
    }

    // 3. Scroll Reveal Animation
    const revealElements = document.querySelectorAll('.scroll-reveal');
    if ('IntersectionObserver' in window && revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    // Once revealed, we don't need to observe it anymore
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        // Fallback for browsers without IntersectionObserver
        revealElements.forEach(element => {
            element.classList.add('revealed');
        });
    }

    // 4. Mockup Controller / Visual Gallery Switcher
    const mockupBg = document.getElementById('js-mockup-bg');
    const mockupChar = document.getElementById('js-mockup-character');
    const mockupScreen = document.getElementById('js-mockup-screen');
    const ctrlButtons = document.querySelectorAll('.mockup-ctrl-btn');
    
    // UI elements inside mockup
    const speakerElem = mockupScreen ? mockupScreen.querySelector('.textbox-speaker') : null;
    const textElem = mockupScreen ? mockupScreen.querySelector('.textbox-text') : null;

    if (ctrlButtons.length > 0 && mockupBg && mockupChar) {
        ctrlButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons
                ctrlButtons.forEach(b => b.classList.remove('active'));
                
                // Add active class to clicked button
                btn.classList.add('active');

                // Retrieve data properties
                const bgPath = btn.getAttribute('data-bg');
                const telenPath = btn.getAttribute('data-telen');
                const speakerText = btn.getAttribute('data-speaker');
                const dialogueText = btn.getAttribute('data-text');

                // Update Background
                if (bgPath) {
                    mockupBg.style.backgroundImage = `url('${bgPath}')`;
                }

                // Update Character Sprite
                if (telenPath && telenPath !== 'none') {
                    mockupChar.style.backgroundImage = `url('${telenPath}')`;
                    mockupChar.style.opacity = '1';
                } else {
                    mockupChar.style.opacity = '0';
                }

                // Update Text Box Overlay
                if (speakerElem && speakerText) {
                    speakerElem.textContent = speakerText;
                }
                if (textElem && dialogueText) {
                    textElem.textContent = dialogueText;
                }

                // Trigger a small toast notification on selection
                triggerToast(`SYS.STREAM: MOUNTED DATABLOCK [${btn.querySelector('.btn-label').textContent}]`);
            });
        });
    }

    // Helper function to create toast notification in the mockup screen
    function triggerToast(message) {
        if (!mockupScreen) return;
        
        // Remove existing toast if present
        const existingToast = mockupScreen.querySelector('.mockup-notification-toast');
        if (existingToast) {
            existingToast.remove();
        }

        // Create new toast
        const toast = document.createElement('div');
        toast.className = 'mockup-notification-toast';
        toast.innerHTML = `<span class="toast-tag">[SYS.ALERT]</span><span class="toast-message">${message}</span>`;
        
        // Append before textbox
        const textbox = mockupScreen.querySelector('.mockup-textbox');
        if (textbox) {
            mockupScreen.insertBefore(toast, textbox);
        } else {
            mockupScreen.appendChild(toast);
        }

        // Fade out/remove toast after 3 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.opacity = '0';
                toast.style.transition = 'opacity 0.5s ease';
                setTimeout(() => toast.remove(), 500);
            }
        }, 3000);
    }

    // 5. Interactive Choices & Decision Flow simulation
    const choiceButtons = document.querySelectorAll('.choice-btn');
    const logList = document.querySelector('.log-list');
    const chatArea = document.querySelector('.phone-chat-area');

    if (choiceButtons.length > 0) {
        choiceButtons.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                choiceButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const optionNum = btn.querySelector('.choice-num').textContent;
                const optionText = btn.querySelector('.choice-text').textContent;

                // 5a. Log Event registration
                if (logList) {
                    const now = new Date();
                    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
                    
                    const logItem = document.createElement('div');
                    logItem.className = 'log-item alert';
                    logItem.innerHTML = `
                        <span class="log-timestamp">[${timeStr}]</span>
                        <span class="log-speaker">[SYSTEM]</span>
                        <span class="log-message">BRANCH REGISTERED: ${optionNum} ${optionText}</span>
                    `;
                    
                    logList.appendChild(logItem);
                    logList.scrollTop = logList.scrollHeight;
                }

                // 5b. Smartphone chat reaction
                if (chatArea) {
                    const now = new Date();
                    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                    
                    // User response bubble
                    const sentBubble = document.createElement('div');
                    sentBubble.className = 'chat-bubble sent';
                    sentBubble.innerHTML = `
                        <div class="chat-msg-body">[RESOLVED: ${optionNum} ${optionText}]</div>
                        <div class="chat-time">${timeStr} <span class="read-mark">READ</span></div>
                    `;
                    
                    chatArea.appendChild(sentBubble);
                    
                    // Auto-scroll phone chat area
                    chatArea.scrollTop = chatArea.scrollHeight;

                    // Fake character response after 1 second
                    setTimeout(() => {
                        const receivedBubble = document.createElement('div');
                        receivedBubble.className = 'chat-bubble received';
                        receivedBubble.innerHTML = `
                            <div class="chat-sender">[SENDER_A]</div>
                            <div class="chat-msg-body">[RESPONSE_TO_BRANCH_${optionNum.replace(' >', '')}]</div>
                            <div class="chat-time">${timeStr}</div>
                        `;
                        chatArea.appendChild(receivedBubble);
                        chatArea.scrollTop = chatArea.scrollHeight;
                    }, 1000);
                }
            });
        });
    }

    // Active Navigation Highlight on Scroll
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        let scrollY = window.pageYOffset;
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100;
            const sectionId = current.getAttribute('id');
            
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelector(`.sys-nav a[href*=${sectionId}]`)?.classList.add('active');
            } else {
                document.querySelector(`.sys-nav a[href*=${sectionId}]`)?.classList.remove('active');
            }
        });
    });
});
