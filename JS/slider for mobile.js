// Mobile Product Slider
// Add this to your main JavaScript file

document.addEventListener("DOMContentLoaded", function () {
  // Only initialize on mobile
  if (window.innerWidth > 768) return;

  // Cache DOM elements
  const productGrid = document.querySelector(".product-grid");
  const productCards = document.querySelectorAll(".product-card");
  const sliderNavigation = document.querySelector(".slider-navigation");
  const prevButton = document.querySelector(".slider-arrow-prev");
  const nextButton = document.querySelector(".slider-arrow-next");
  const dotsContainer = document.querySelector(".slider-dots");

  if (!productGrid || productCards.length === 0) return;

  // State
  let currentIndex = 0;
  let isDragging = false;
  let startX = 0;
  let startScrollLeft = 0;
  let cardWidth = 0;
  let rafId = null;

  // Initialize
  function init() {
    // Force scroll to start
    productGrid.scrollLeft = 0;

    calculateCardWidth();
    createDots();
    updateNavigation();
    attachEventListeners();

    // Small delay to ensure proper initial positioning
    setTimeout(() => {
      productGrid.scrollLeft = 0;
      currentIndex = 0;
      updateNavigation();
    }, 50);
  }

  // Calculate card width including margin
  function calculateCardWidth() {
    const containerWidth = productGrid.offsetWidth;
    const viewportPadding = 32; // Total padding (1rem left + 1rem right = 32px)

    // Each card takes up full width minus padding, plus 1rem margin
    cardWidth = containerWidth - viewportPadding + 16; // 16px = 1rem margin
  }

  // Create progress dots
  function createDots() {
    dotsContainer.innerHTML = "";
    productCards.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.classList.add("slider-dot");
      dot.setAttribute("aria-label", `Go to product ${index + 1}`);
      if (index === 0) dot.classList.add("active");
      dot.addEventListener("click", () => goToSlide(index));
      dotsContainer.appendChild(dot);
    });
  }

  // Update navigation buttons and dots
  function updateNavigation() {
    // Update dots
    const dots = dotsContainer.querySelectorAll(".slider-dot");
    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentIndex);
    });

    // Update arrow states
    prevButton.disabled = currentIndex === 0;
    prevButton.style.opacity = currentIndex === 0 ? "0.3" : "1";

    nextButton.disabled = currentIndex === productCards.length - 1;
    nextButton.style.opacity =
      currentIndex === productCards.length - 1 ? "0.3" : "1";

    // Scale active card
    productCards.forEach((card, index) => {
      if (index === currentIndex) {
        card.style.transform = "scale(1.02)";
      } else {
        card.style.transform = "scale(1)";
      }
    });
  }

  // Go to specific slide
  function goToSlide(index) {
    if (index < 0 || index >= productCards.length) return;

    currentIndex = index;
    const targetScroll = currentIndex * cardWidth;

    productGrid.scrollTo({
      left: targetScroll,
      behavior: "smooth",
    });

    updateNavigation();
  }

  // Next slide
  function nextSlide() {
    if (currentIndex < productCards.length - 1) {
      goToSlide(currentIndex + 1);
    }
  }

  // Previous slide
  function prevSlide() {
    if (currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
  }

  // Snap to nearest card after manual scroll
  function snapToNearest() {
    const scrollPosition = productGrid.scrollLeft;
    const nearest = Math.round(scrollPosition / cardWidth);
    const clampedIndex = Math.max(
      0,
      Math.min(nearest, productCards.length - 1)
    );

    if (clampedIndex !== currentIndex) {
      currentIndex = clampedIndex;
      goToSlide(currentIndex);
    } else {
      // Just snap to current
      productGrid.scrollTo({
        left: currentIndex * cardWidth,
        behavior: "smooth",
      });
      updateNavigation();
    }
  }

  // Touch/Mouse drag handlers
  function handleDragStart(e) {
    isDragging = true;
    productGrid.style.scrollSnapType = "none";

    const clientX = e.type === "touchstart" ? e.touches[0].clientX : e.clientX;
    startX = clientX;
    startScrollLeft = productGrid.scrollLeft;

    productGrid.style.cursor = "grabbing";
    productGrid.style.scrollBehavior = "auto";

    // Cancel any ongoing animations
    if (rafId) {
      cancelAnimationFrame(rafId);
    }
  }

  function handleDragMove(e) {
    if (!isDragging) return;

    e.preventDefault();

    const clientX = e.type === "touchmove" ? e.touches[0].clientX : e.clientX;
    const diff = startX - clientX;

    rafId = requestAnimationFrame(() => {
      productGrid.scrollLeft = startScrollLeft + diff;
    });
  }

  function handleDragEnd(e) {
    if (!isDragging) return;

    isDragging = false;
    productGrid.style.cursor = "grab";
    productGrid.style.scrollBehavior = "smooth";
    productGrid.style.scrollSnapType = "x mandatory";

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    // Snap after a brief delay to let momentum finish
    setTimeout(() => {
      snapToNearest();
    }, 50);
  }

  // Handle scroll event
  let scrollTimeout;
  function handleScroll() {
    // Clear previous timeout
    clearTimeout(scrollTimeout);

    // Update current index based on scroll position
    scrollTimeout = setTimeout(() => {
      if (!isDragging) {
        const scrollPosition = productGrid.scrollLeft;
        const newIndex = Math.round(scrollPosition / cardWidth);
        const clampedIndex = Math.max(
          0,
          Math.min(newIndex, productCards.length - 1)
        );

        if (clampedIndex !== currentIndex) {
          currentIndex = clampedIndex;
          updateNavigation();
        }
      }
    }, 100);
  }

  // Attach event listeners
  function attachEventListeners() {
    // Navigation buttons
    prevButton.addEventListener("click", prevSlide);
    nextButton.addEventListener("click", nextSlide);

    // Mouse events
    productGrid.addEventListener("mousedown", handleDragStart);
    document.addEventListener("mousemove", handleDragMove);
    document.addEventListener("mouseup", handleDragEnd);

    // Touch events
    productGrid.addEventListener("touchstart", handleDragStart, {
      passive: true,
    });
    productGrid.addEventListener("touchmove", handleDragMove, {
      passive: false,
    });
    productGrid.addEventListener("touchend", handleDragEnd);
    productGrid.addEventListener("touchcancel", handleDragEnd);

    // Scroll event
    productGrid.addEventListener("scroll", handleScroll, { passive: true });

    // Window resize
    let resizeTimeout;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (window.innerWidth > 768) {
          // Reset styles if switched to desktop
          productCards.forEach((card) => {
            card.style.transform = "";
          });
        } else {
          calculateCardWidth();
          goToSlide(currentIndex);
        }
      }, 250);
    });
  }

  // Initialize slider
  init();
});
