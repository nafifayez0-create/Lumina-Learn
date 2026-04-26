// Supabase Configuration
const SUPABASE_URL = 'https://utwkuogyyftqrsnsqxod.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV0d2t1b2d5eWZ0cXJzbnNxeG9kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwMTg0OTEsImV4cCI6MjA5MjU5NDQ5MX0.xYkc9xSuyrimKJI8y9rUZZNKcSSFBV7Ns3rogosdAUA';

let supabaseClient;

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Supabase Client safely
    try {
        if (typeof window.supabase === 'undefined') {
            console.error('Supabase library not loaded. Check your internet connection or CDN link.');
            alert('Study Sync Error: Database library failed to load. Please refresh the page.');
            return;
        }
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } catch (err) {
        console.error('Initialization error:', err);
    }

    // Check Auth State
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (session) updateUIForAuth(session);
    } catch (e) {
        console.warn('No active session found.');
    }

    // Custom Cursor Glow Effect
    const cursor = document.querySelector('.cursor-glow');
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX;
        const y = e.clientY;
        requestAnimationFrame(() => {
            if (cursor) cursor.style.transform = `translate(${x}px, ${y}px)`;
        });
    });

    // Timer Logic
    let timeLeft = 25 * 60;
    let timerId = null;
    const timeDisplay = document.querySelector('.time');
    const progressRing = document.querySelector('.timer-circle .progress');
    const startBtn = document.querySelector('.focus-card .btn.primary');
    const circumference = 2 * Math.PI * 45;
    if (progressRing) progressRing.style.strokeDasharray = circumference;

    function updateTimer() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        if (timeDisplay) timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        const offset = circumference - (timeLeft / (25 * 60)) * circumference;
        if (progressRing) progressRing.style.strokeDashoffset = offset;
        if (timeLeft === 0) {
            clearInterval(timerId);
            alert('Session complete! Take a break.');
            resetTimer();
        } else {
            timeLeft--;
        }
    }

    function resetTimer() {
        clearInterval(timerId);
        timerId = null;
        timeLeft = 25 * 60;
        if (timeDisplay) timeDisplay.textContent = '25:00';
        if (progressRing) progressRing.style.strokeDashoffset = circumference;
        if (startBtn) startBtn.textContent = 'Start Session';
    }

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            if (timerId) {
                clearInterval(timerId);
                timerId = null;
                startBtn.textContent = 'Resume Session';
            } else {
                timerId = setInterval(updateTimer, 1000);
                startBtn.textContent = 'Pause Session';
            }
        });
    }

    // AI Chat Simulation
    const chatInput = document.getElementById('ai-input');
    const sendBtn = document.getElementById('ai-send');
    const chatContainer = document.getElementById('chat-container');
    const chips = document.querySelectorAll('.chip');

    function appendMessage(role, text) {
        const msg = document.createElement('div');
        msg.className = `message ${role}`;
        msg.textContent = text;
        if (chatContainer) {
            chatContainer.appendChild(msg);
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    }

    function typeResponse(role, text) {
        const msg = document.createElement('div');
        msg.className = `message ${role}`;
        if (chatContainer) {
            chatContainer.appendChild(msg);
            let i = 0;
            const interval = setInterval(() => {
                msg.textContent += text[i];
                i++;
                chatContainer.scrollTop = chatContainer.scrollHeight;
                if (i === text.length) clearInterval(interval);
            }, 20);
        }
    }

    function handleChat(overrideText = null) {
        const text = overrideText || chatInput.value.trim();
        if (text) {
            if (!overrideText) chatInput.value = '';
            appendMessage('bot', 'AI is thinking...');
            setTimeout(() => {
                if (chatContainer && chatContainer.lastElementChild) chatContainer.lastElementChild.remove();
                let response = "";
                if (text === "Summarize") response = "Please paste the text you want me to analyze. I'll break it down into key concepts, vocabulary, and actionable insights.";
                else if (text === "Quiz Me") response = "Great! What subject are we testing today? I can prepare multiple-choice or short-answer questions for you.";
                else if (text === "Solve Math") response = "I'm ready. Type your equation (e.g., 'integrate x^2 from 0 to 1') or describe the geometric problem.";
                else response = `That's a fascinating topic. Regarding "${text}", research suggests that active recall and spaced repetition would be most effective here. Should we create a study plan for this?`;
                typeResponse('bot', response);
            }, 800);
        }
    }

    if (sendBtn) sendBtn.addEventListener('click', () => handleChat());
    if (chatInput) chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleChat(); });
    chips.forEach(chip => { chip.addEventListener('click', () => handleChat(chip.textContent)); });

    // Auth Logic
    const authModal = document.getElementById('auth-modal');
    const authTrigger = document.getElementById('auth-trigger');
    const closeModal = document.querySelector('.close-modal');
    const authForm = document.getElementById('auth-form');
    const profileAvatar = document.querySelector('.profile-avatar');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const authToggleText = document.getElementById('auth-toggle-text');
    let isLogin = true;

    function updateUIForAuth(session) {
        if (session) {
            if (authTrigger) authTrigger.style.display = 'none';
            if (profileAvatar) profileAvatar.style.display = 'block';
            if (authModal) authModal.classList.remove('active');
            loadTasks();
            loadPosts();
        } else {
            if (authTrigger) authTrigger.style.display = 'block';
            if (profileAvatar) profileAvatar.style.display = 'none';
        }
    }

    if (authTrigger) authTrigger.addEventListener('click', () => authModal.classList.add('active'));
    if (closeModal) closeModal.addEventListener('click', () => authModal.classList.remove('active'));

    function setupToggle() {
        const toggleLink = document.getElementById('auth-toggle');
        if (toggleLink) {
            toggleLink.onclick = (e) => {
                e.preventDefault();
                isLogin = !isLogin;
                authTitle.innerHTML = isLogin ? 'Welcome to <span class="accent-text">Lumina</span>' : 'Join <span class="accent-text">Lumina</span>';
                authSubtitle.textContent = isLogin ? 'Sign in to sync your study progress' : 'Create an account to start your journey';
                authSubmitBtn.textContent = isLogin ? 'Sign In' : 'Sign Up';
                authToggleText.innerHTML = isLogin ? 'Don\'t have an account? <a href="#" id="auth-toggle">Sign Up</a>' : 'Already have an account? <a href="#" id="auth-toggle">Sign In</a>';
                setupToggle(); // Re-bind for the new link
            };
        }
    }
    setupToggle();

    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('auth-email').value;
            const password = document.getElementById('auth-password').value;
            authSubmitBtn.disabled = true;
            authSubmitBtn.textContent = 'Processing...';

            try {
                let result;
                if (isLogin) {
                    result = await supabaseClient.auth.signInWithPassword({ email, password });
                } else {
                    result = await supabaseClient.auth.signUp({ email, password });
                }
                
                const { data, error } = result;
                if (error) {
                    alert('Auth Error: ' + error.message);
                } else {
                    if (!isLogin) {
                        // Sign Up case
                        if (data.session) {
                            // If Supabase is configured to skip confirmation, it returns a session immediately
                            updateUIForAuth(data.session);
                            alert('Success! Welcome to Lumina.');
                        } else {
                            // If confirmation is still required
                            alert('Success! Please check your email for a confirmation link. Once confirmed, you can Sign In.');
                            isLogin = true;
                            setupToggle(); // Refresh UI to Sign In state
                            // Keep the email and password in the fields for easy login later
                            document.getElementById('auth-email').value = email;
                            document.getElementById('auth-password').value = password;
                        }
                    } else if (data.session) {
                        // Sign In case
                        updateUIForAuth(data.session);
                    }
                }
            } catch (err) {
                alert('Connection Error: Could not reach the database.');
            } finally {
                authSubmitBtn.disabled = false;
                authSubmitBtn.textContent = isLogin ? 'Sign In' : 'Sign Up';
            }
        });
    }

    // Discussion Logic
    const discussionFeed = document.getElementById('discussion-feed');
    const discussionInput = document.getElementById('discussion-input');
    const postBtn = document.getElementById('post-btn');

    async function loadPosts() {
        try {
            const { data: posts, error } = await supabaseClient
                .from('posts')
                .select('*')
                .order('created_at', { ascending: false });

            if (!error) renderPosts(posts);
            else renderPosts([{id: 0, content: 'Community feed is ready! Sign in to post.', user_email: 'System', created_at: new Date()}]);
        } catch (e) {
            console.error('Post load failed');
        }
    }

    function renderPosts(posts) {
        if (!discussionFeed) return;
        discussionFeed.innerHTML = '';
        posts.forEach(post => {
            const item = document.createElement('div');
            item.className = 'feed-item';
            const seed = post.user_email || 'User';
            item.innerHTML = `
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}" alt="User">
                <div class="feed-content">
                    <strong>${post.user_email ? post.user_email.split('@')[0] : 'Scholar'}</strong>
                    <p>${post.content}</p>
                    <span class="time">${new Date(post.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
            `;
            discussionFeed.appendChild(item);
        });
    }

    async function addPost() {
        const content = discussionInput.value.trim();
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) { authModal.classList.add('active'); return; }
        if (content) {
            const { error } = await supabaseClient.from('posts').insert([{ content, user_id: user.id, user_email: user.email }]);
            if (error) alert('Error posting. Please try again.');
            else { discussionInput.value = ''; loadPosts(); }
        }
    }

    if (postBtn) postBtn.addEventListener('click', addPost);
    if (discussionInput) discussionInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addPost(); });

    // Planner Logic
    const taskList = document.getElementById('task-list');
    const newTaskInput = document.getElementById('new-task');
    const addTaskBtn = document.querySelector('.add-btn');
    const taskCountDisplay = document.getElementById('task-count');

    async function loadTasks() {
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) return;
        const { data: tasks, error } = await supabaseClient.from('tasks').select('*').eq('user_id', user.id).order('created_at', { ascending: true });
        if (!error) renderTasks(tasks);
    }

    function renderTasks(tasks) {
        if (!taskList) return;
        taskList.innerHTML = '';
        tasks.forEach(task => appendTaskUI(task));
        updateTaskCount();
    }

    function appendTaskUI(task) {
        const item = document.createElement('div');
        item.className = `task-item ${task.is_completed ? 'done' : 'active'}`;
        item.dataset.id = task.id;
        item.innerHTML = `
            <div class="check">${task.is_completed ? '<i class="fas fa-check"></i>' : ''}</div>
            <div class="task-info">
                <p>${task.title}</p>
                <span>${new Date(task.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
            <button class="delete-task"><i class="fas fa-trash-alt"></i></button>
        `;
        if (taskList) taskList.appendChild(item);
    }

    async function addTask() {
        const title = newTaskInput.value.trim();
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) { authModal.classList.add('active'); return; }
        if (title) {
            const { data, error } = await supabaseClient.from('tasks').insert([{ title, user_id: user.id }]).select();
            if (!error) { appendTaskUI(data[0]); newTaskInput.value = ''; updateTaskCount(); }
        }
    }

    if (addTaskBtn) addTaskBtn.addEventListener('click', addTask);
    if (newTaskInput) newTaskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTask(); });

    if (taskList) {
        taskList.addEventListener('click', async (e) => {
            const item = e.target.closest('.task-item');
            if (!item) return;
            const taskId = item.dataset.id;
            if (e.target.closest('.delete-task')) {
                const { error } = await supabaseClient.from('tasks').delete().eq('id', taskId);
                if (!error) { item.remove(); updateTaskCount(); }
            } else if (e.target.closest('.check')) {
                const isCompleted = !item.classList.contains('done');
                const { error } = await supabaseClient.from('tasks').update({ is_completed: isCompleted }).eq('id', taskId);
                if (!error) {
                    item.classList.toggle('done');
                    item.querySelector('.check').innerHTML = isCompleted ? '<i class="fas fa-check"></i>' : '';
                    updateTaskCount();
                }
            }
        });
    }

    function updateTaskCount() {
        if (!taskList || !taskCountDisplay) return;
        const total = taskList.querySelectorAll('.task-item').length;
        const done = taskList.querySelectorAll('.task-item.done').length;
        taskCountDisplay.textContent = `${done}/${total} Done`;
    }

    // Advisor Form
    const advisorForm = document.getElementById('advisor-form');
    if (advisorForm) {
        advisorForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const { data: { user } } = await supabaseClient.auth.getUser();
            if (!user) { authModal.classList.add('active'); return; }
            const advisor = advisorForm.querySelector('select').value;
            const message = advisorForm.querySelector('textarea').value;
            const btn = advisorForm.querySelector('button');
            btn.disabled = true;
            btn.textContent = 'Sending...';
            const { error } = await supabaseClient.from('messages').insert([{ user_id: user.id, advisor, content: message }]);
            if (!error) { btn.textContent = 'Sent!'; advisorForm.reset(); }
            setTimeout(() => { if (btn) { btn.textContent = 'Send Message'; btn.disabled = false; } }, 2000);
        });
    }

    // Nav and Animations
    document.querySelectorAll('.nav-links a').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) { e.preventDefault(); const target = document.querySelector(href); if (target) target.scrollIntoView({ behavior: 'smooth' }); }
        });
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) { entry.target.style.opacity = '1'; entry.target.style.transform = 'translateY(0)'; } });
    }, { threshold: 0.1 });

    document.querySelectorAll('.glass').forEach(card => {
        card.style.opacity = '0'; card.style.transform = 'translateY(30px)'; card.style.transition = 'all 0.8s ease';
        observer.observe(card);
    });
});
