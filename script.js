document.addEventListener('DOMContentLoaded', function () {
    var RESUME = 'Sanjeev_Prasad_Resume.pdf';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- resume download ---------- */
    function downloadResume() {
        var a = document.createElement('a');
        a.href = RESUME;
        a.download = RESUME;
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    /* ---------- mobile menu ---------- */
    var menuBtn = document.querySelector('.menu-btn');
    var navLinks = document.getElementById('nav-links');
    function closeMenu() {
        if (!navLinks || !menuBtn) return;
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
    }
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', function () {
            var open = navLinks.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', open);
        });
        navLinks.addEventListener('click', function (e) {
            if (e.target.closest('a')) closeMenu();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeMenu();
        });
        document.addEventListener('click', function (e) {
            if (!e.target.closest('.nav')) closeMenu();
        });
    }

    /* ---------- active nav route ---------- */
    var sectionAnchors = document.querySelectorAll('#nav-links a[href^="#"]');
    var sections = document.querySelectorAll('main section[id]');
    if ('IntersectionObserver' in window && sections.length && sectionAnchors.length) {
        var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var id = '#' + entry.target.id;
                sectionAnchors.forEach(function (a) {
                    a.classList.toggle('active', a.getAttribute('href') === id);
                });
            });
        }, { rootMargin: '-35% 0px -55% 0px' });
        sections.forEach(function (sec) { navObserver.observe(sec); });
    }

    /* ---------- tabs ---------- */
    var tabLinks = document.querySelectorAll('.tab-links');
    var tabContents = document.querySelectorAll('.tab-content');
    tabLinks.forEach(function (tab, index) {
        tab.addEventListener('click', function () {
            tabLinks.forEach(function (link) {
                link.classList.remove('active-link');
                link.setAttribute('aria-selected', 'false');
            });
            tabContents.forEach(function (content) { content.classList.remove('active-tab'); });
            tab.classList.add('active-link');
            tab.setAttribute('aria-selected', 'true');
            tabContents[index].classList.add('active-tab');
        });
    });

    /* ---------- reveal on scroll + count-up ---------- */
    function countUp(el) {
        var target = parseInt(el.dataset.count, 10);
        var suffix = el.dataset.suffix || '';
        if (reduceMotion || isNaN(target)) return;
        var start = null;
        var duration = 1100;
        function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    var watched = document.querySelectorAll('.reveal, .trace, [data-count]');
    function revealElement(el) {
        el.classList.add('in');
        if (el.dataset.count && !el.dataset.counted) {
            el.dataset.counted = '1';
            countUp(el);
        }
    }
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                revealElement(entry.target);
                io.unobserve(entry.target);
            });
        }, { threshold: 0.02, rootMargin: '0px 0px -24px 0px' });
        watched.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.96) {
                revealElement(el);
            } else {
                io.observe(el);
            }
        });
    } else {
        watched.forEach(revealElement);
    }

    /* ---------- terminal ---------- */
    var out = document.getElementById('term-out');
    var form = document.getElementById('term-form');
    var field = document.getElementById('term-field');
    var history = [];
    var historyIndex = 0;

    var commands = {
        help: function () {
            return 'Available commands:\n' +
                '  <b>whoami</b>      who is this\n' +
                '  <b>experience</b>  where I work and what I do\n' +
                '  <b>skills</b>      the stack\n' +
                '  <b>projects</b>    things I built\n' +
                '  <b>contact</b>     how to reach me\n' +
                '  <b>resume</b>      download my resume (PDF)\n' +
                '  <b>clear</b>       clear the screen';
        },
        whoami: function () {
            return 'Sanjeev Prasad. Backend engineer at Daffodil Software, Gurugram.\n' +
                'B.Tech IT (9.19 CGPA). Likes gRPC, fast queries and a quiet pager.';
        },
        experience: function () {
            return '<b>Daffodil Software</b> · SDE · Jan 2025 – Present\n' +
                '  ✓ 10+ microservices (gRPC + REST)\n' +
                '  ✓ 800ms SLA met · 50% faster endpoints with Redis\n' +
                '  ✓ 90% unit-test coverage\n' +
                '  ✓ Tracing with Jaeger + OpenTelemetry, metrics in Prometheus\n' +
                'More: <a href="#experience">/experience</a>';
        },
        skills: function () {
            return '<b>lang</b>   C#, Python, C++, JavaScript, SQL\n' +
                '<b>back</b>   .NET Core, ASP.NET Core, EF Core, FastAPI\n' +
                '<b>arch</b>   Microservices, gRPC, REST, JWT, OAuth 2.0\n' +
                '<b>data</b>   PostgreSQL, Redis, MongoDB, MySQL\n' +
                '<b>cloud</b>  AWS SQS, S3, Cognito, AppConfig, CloudWatch\n' +
                '<b>ai</b>     ReAct agents, MCP, hybrid RAG, pgvector';
        },
        projects: function () {
            return '<b>ai-agent-ecommerce</b>  agentic support, fast path &lt; 80ms\n' +
                '<b>swiftmart</b>           e-commerce, gRPC + semantic search\n' +
                '<b>social-insights.ai</b>  post analyzer with Gemini\n' +
                '<b>yoga-delight</b>        real-time pose correction\n' +
                'More: <a href="#projects">/projects</a>';
        },
        contact: function () {
            return '<b>email</b>     <a href="mailto:sanjeevprasad2004@gmail.com">sanjeevprasad2004@gmail.com</a>\n' +
                '<b>linkedin</b>  <a href="https://www.linkedin.com/in/sanjeev2004/" target="_blank" rel="noopener">in/sanjeev2004</a>\n' +
                '<b>github</b>    <a href="https://github.com/sanjeev22004" target="_blank" rel="noopener">sanjeev22004</a>\n' +
                '<b>leetcode</b>  <a href="https://leetcode.com/u/sanjeevprasad2004/" target="_blank" rel="noopener">sanjeevprasad2004</a>';
        },
        resume: function () {
            downloadResume();
            return 'Downloading <b>' + RESUME + '</b> … done. 200 OK';
        },
        sudo: function () {
            return 'Nice try. Permission denied, but the resume is free: type <b>resume</b>.';
        }
    };
    commands.ls = commands.help;
    commands.cv = commands.resume;
    commands.download = commands.resume;

    function print(html, cls) {
        var p = document.createElement('p');
        p.className = cls;
        p.innerHTML = html;
        out.appendChild(p);
    }

    function run(raw) {
        var input = raw.trim();
        if (!input) return;
        history.push(input);
        historyIndex = history.length;

        // echo the command as plain text so typed input is never treated as HTML
        var echo = document.createElement('p');
        echo.className = 'cmd';
        var prompt = document.createElement('span');
        prompt.className = 'prompt';
        prompt.textContent = '$';
        echo.appendChild(prompt);
        echo.appendChild(document.createTextNode(' ' + input));
        out.appendChild(echo);

        var name = input.toLowerCase().split(/\s+/)[0];
        if (name === 'clear') {
            out.innerHTML = '';
        } else if (Object.prototype.hasOwnProperty.call(commands, name)) {
            print(commands[name](), 'out');
        } else {
            var err = document.createElement('p');
            err.className = 'out err';
            err.textContent = 'command not found: ' + name + ' (try "help")';
            out.appendChild(err);
        }
        out.scrollTop = out.scrollHeight;
    }

    if (form && field && out) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            run(field.value);
            field.value = '';
        });

        field.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowUp' && history.length) {
                e.preventDefault();
                historyIndex = Math.max(0, historyIndex - 1);
                field.value = history[historyIndex];
            } else if (e.key === 'ArrowDown' && history.length) {
                e.preventDefault();
                historyIndex = Math.min(history.length, historyIndex + 1);
                field.value = history[historyIndex] || '';
            } else if (e.key === 'Tab') {
                var val = field.value.trim().toLowerCase();
                if (!val) return;
                var matches = Object.keys(commands).concat(['clear']).filter(function (c) {
                    return c.indexOf(val) === 0;
                });
                if (matches.length === 1) {
                    e.preventDefault();
                    field.value = matches[0];
                }
            } else if (e.key === 'l' && e.ctrlKey) {
                e.preventDefault();
                out.innerHTML = '';
            }
        });

        document.querySelectorAll('.term-chips button').forEach(function (btn) {
            btn.addEventListener('click', function () { run(btn.dataset.cmd); });
        });

        out.addEventListener('click', function () {
            if (!window.getSelection().toString()) field.focus({ preventScroll: true });
        });
    }

    /* ---------- footer year ---------- */
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
});
