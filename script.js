document.addEventListener('DOMContentLoaded', () => {
    // Accordion Functionality
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const content = item.querySelector('.accordion-content');

            // Close other items
            document.querySelectorAll('.accordion-item').forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.accordion-content').style.maxHeight = null;
                }
            });

            // Toggle current item
            item.classList.toggle('active');

            if (item.classList.contains('active')) {
                content.style.maxHeight = content.scrollHeight + "px";
            } else {
                content.style.maxHeight = null;
            }
        });
    });

    // Sticky Header Background
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Modal Functionality
    const modal = document.getElementById('consultationModal');
    const modalBtns = document.querySelectorAll('.modal-trigger');
    const closeBtn = document.querySelector('.modal-close');
    const body = document.body;

    if (modal) {
        // Open Modal
        modalBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                modal.classList.add('active');
                body.style.overflow = 'hidden'; // Prevent background scrolling
            });
        });

        // Close Modal Function
        const closeModal = () => {
            modal.classList.remove('active');
            body.style.overflow = '';
        };

        if (closeBtn) closeBtn.addEventListener('click', closeModal);

        // Close on clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });

        // Handle Form Submission
        const form = modal.querySelector('form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const submitBtn = form.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;

                submitBtn.textContent = 'Sending...';
                submitBtn.disabled = true;

                try {
                    const response = await fetch(form.action, {
                        method: 'POST',
                        body: new FormData(form),
                        headers: {
                            'Accept': 'application/json'
                        }
                    });

                    if (response.ok) {
                        // Success
                        form.innerHTML = `
                            <div class="text-center py-6">
                                <i class="fas fa-check-circle fa-3x" style="color: var(--primary-color); margin-bottom: 20px;"></i>
                                <h3>Application Received!</h3>
                                <p>We'll be in touch within 24 hours to schedule your free consultation.</p>
                                <button type="button" class="btn btn-primary mt-4" onclick="document.getElementById('consultationModal').classList.remove('active')">Close</button>
                            </div>
                        `;
                    } else {
                        throw new Error('Form submission failed');
                    }
                } catch (error) {
                    alert('There was a problem sending your message. Please try again or contact us directly.');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }
            });
        }
    }

    // Infinite Testimonial Carousel
    const gallery = document.querySelector('.results-gallery');
    const prevBtn = document.querySelector('.scroll-btn.prev');
    const nextBtn = document.querySelector('.scroll-btn.next');

    if (gallery) {
        const items = Array.from(gallery.children);

        // Clone items for infinite loop
        items.forEach(item => {
            const clone = item.cloneNode(true);
            gallery.appendChild(clone);
        });

        items.reverse().forEach(item => {
            const clone = item.cloneNode(true);
            gallery.prepend(clone);
        });

        // Set initial scroll position to the middle (Original Set)
        const itemWidth = 320 + 20; // Width (320) + Gap (20)
        let setWidth = items.length * itemWidth;
        gallery.scrollLeft = setWidth;

        // Scroll Buttons
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                gallery.scrollBy({ left: itemWidth, behavior: 'smooth' });
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                gallery.scrollBy({ left: -itemWidth, behavior: 'smooth' });
            });
        }

        // Infinite Scroll Reset Logic
        let isScrolling;
        gallery.addEventListener('scroll', () => {
            window.clearTimeout(isScrolling);

            // If scrolled to near start (Clone Set 1), jump to End (Clone Set 2)
            if (gallery.scrollLeft <= 50) {
                gallery.style.scrollBehavior = 'auto';
                gallery.scrollLeft = setWidth + gallery.scrollLeft + setWidth;
                gallery.style.scrollBehavior = 'smooth';
            }
            // If scrolled to near end, jump to Start
            else if (gallery.scrollLeft >= (gallery.scrollWidth - gallery.clientWidth - 50)) {
                gallery.style.scrollBehavior = 'auto';
                gallery.scrollLeft = setWidth;
                gallery.style.scrollBehavior = 'smooth';
            }
        });
    }

    // Counting Animation (Stats Section)
    const statsSection = document.querySelector('.stats-section');
    // Fix: Only select stat numbers WITHIN the stats section to avoid resetting Hero stats
    const statNumbers = statsSection ? statsSection.querySelectorAll('.stat-number') : [];

    if (statsSection && statNumbers.length > 0) {
        const animateStats = () => {
            statNumbers.forEach(stat => {
                const target = +stat.getAttribute('data-target');
                const suffix = stat.getAttribute('data-suffix') || '';
                const duration = 2000; // 2 seconds
                const increment = target / (duration / 16); // 60fps

                let current = 0;
                const updateCount = () => {
                    current += increment;
                    if (current < target) {
                        stat.textContent = Math.ceil(current) + suffix;
                        requestAnimationFrame(updateCount);
                    } else {
                        stat.textContent = target + suffix;
                    }
                };
                if (target > 0) {
                    updateCount();
                } else {
                    stat.textContent = "0" + suffix; // Handle 0 target directly
                }
            });
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateStats();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(statsSection);
    }

    // Timeline Scroll Animation
    const timelineContainer = document.querySelector('.timeline-container');
    const timelineLineFill = document.querySelector('.timeline-line-fill');
    const timelineItems = document.querySelectorAll('.timeline-item');

    if (timelineContainer && timelineLineFill) {
        window.addEventListener('scroll', () => {
            const containerTop = timelineContainer.offsetTop;
            const containerHeight = timelineContainer.offsetHeight;
            const windowHeight = window.innerHeight;
            const scrollY = window.scrollY;

            // Calculate how far we've scrolled into the container
            const scrollDistance = (scrollY + (windowHeight / 2)) - containerTop;
            let percentage = (scrollDistance / containerHeight) * 100;

            // Clamp percentage between 0 and 100
            if (percentage < 0) percentage = 0;
            if (percentage > 100) percentage = 100;

            timelineLineFill.style.height = `${percentage}%`;

            // Activate items as we scroll past them
            timelineItems.forEach(item => {
                const itemTop = item.offsetTop + containerTop;
                if (scrollY + (windowHeight * 0.8) > itemTop) {
                    item.classList.add('visible');
                    item.classList.add('active'); // Highlght marker
                }
            });
        });
    }

    // Intersection Observer for Fade-in Animations
    const fadeElems = document.querySelectorAll('.fade-in');

    // Add visible class immediately if JS fails or for debugging, 
    // but here we use Observer to reveal them
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    fadeElems.forEach(elem => fadeObserver.observe(elem));
});
