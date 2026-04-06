$(function () {

  // 새로고침 맨 위부터
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  const forceTop = () => window.scrollTo(0, 0);

  window.addEventListener("load", forceTop);

  window.addEventListener("pageshow", (e) => {
    if (e.persisted) forceTop();
  });


  // 커스텀 커서
  const cursor = document.querySelector(".cursor");
  const cursorText = document.querySelector(".cursor-text");

  if (cursor) {

    document.addEventListener("mousemove", (e) => {
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    });

    const contentLinks = document.querySelectorAll("#content a");

    contentLinks.forEach(link => {

      link.addEventListener("mouseenter", () => {

        cursor.style.transform = "translate(-50%,-50%) scale(2.6)";
        cursor.style.background = "#ff41a0";

        if (cursorText) {
          cursorText.style.opacity = "1";
          cursorText.textContent = "View";
        }

      });

      link.addEventListener("mouseleave", () => {

        cursor.style.transform = "translate(-50%,-50%) scale(1)";
        cursor.style.background = "#fff";

        if (cursorText) {
          cursorText.style.opacity = "0";
          cursorText.textContent = "";
        }

      });

    });

    // header footer 기본 커서
    document.addEventListener("mouseover", (e) => {

      if (e.target.closest("#header, #footer")) {
        cursor.style.opacity = "0";
      } else {
        cursor.style.opacity = "1";
      }

    });

  }


  // 네비게이션
  $(".menu-btn").on("click", function (e) {
    e.preventDefault();
    $(".nav").addClass("active");
  });

  $(".nav-close").on("click", function (e) {
    e.preventDefault();
    $(".nav").removeClass("active");
  });

  $(document).on("click", function (e) {

    if (
      !$(e.target).closest(".nav").length &&
      !$(e.target).closest(".menu-btn").length
    ) {
      $(".nav").removeClass("active");
    }

  });

  $(".nav-title").on("click", function (e) {

    const $this = $(this);

    if ($this.next("ul").length === 0) return;

    e.preventDefault();

    $this.toggleClass("active");
    $this.next("ul").slideToggle(200);

    $this.parent().siblings().find("ul").slideUp(200);
    $this.parent().siblings().find(".nav-title").removeClass("active");

  });


  // 한 페이지씩 스크롤
  const header = document.getElementById("header");
  const footer = document.getElementById("footer");
  const headerH = () => (header ? header.offsetHeight : 52);

  const pages = [
    ...document.querySelectorAll(
      "#content > .ctt-1, #content > .ctt-2, #content > .ctt-3, #content > .ctt-4, #content > .ctt-5"
    ),
    footer,
  ].filter(Boolean);

  if (pages.length === 0) return;

  let locked = false;
  let pageIndex = 0;

  const isFooterVisible = () => {
    if (!footer) return false;

    const rect = footer.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > headerH();
  };

  const setActiveSection = () => {

    pages.forEach((el, i) => {
      el.classList.toggle("is-active", i === pageIndex);
    });

  };

  const innerState = {
    "ctt-2": { idx: 0, max: 3, ulSel: ".clt-img .clt-list", mode: "slide" },
    "ctt-3": { idx: 0, max: 2, ulSel: ".dct-img .dct-list", mode: "stack", onlyDown: true },
    "ctt-4": { idx: 0, max: 1, ulSel: ".rm-img .rm-list", mode: "slide" },
  };

  const getPageKey = (el) => {
    if (!el) return null;

    if (el.classList.contains("ctt-2")) return "ctt-2";
    if (el.classList.contains("ctt-3")) return "ctt-3";
    if (el.classList.contains("ctt-4")) return "ctt-4";

    return null;
  };

  const applyInner = (pageEl) => {

    const key = getPageKey(pageEl);
    if (!key) return false;

    const st = innerState[key];
    const ul = pageEl.querySelector(st.ulSel);
    if (!ul) return false;

    if (st.mode === "slide") {
      ul.style.transform = `translate3d(0, ${-st.idx * 100}%, 0)`;
      return true;
    }

    if (st.mode === "stack") {
      const items = ul.querySelectorAll("li");

      items.forEach((li, i) => {
        li.classList.toggle("show", i <= st.idx);
      });

      return true;
    }

    return false;
  };

  const canMoveInner = (pageEl, dir) => {

    const key = getPageKey(pageEl);
    if (!key) return false;

    const st = innerState[key];

    if (st.onlyDown && dir < 0) return false;
    if (dir > 0) return st.idx < st.max;

    return st.idx > 0;
  };

  const moveInner = (pageEl, dir) => {

    const key = getPageKey(pageEl);
    if (!key) return false;

    const st = innerState[key];

    if (st.onlyDown && dir < 0) return false;

    st.idx = Math.max(0, Math.min(st.max, st.idx + dir));

    return applyInner(pageEl);
  };

  const resetInner = (pageEl, dir) => {

    const key = getPageKey(pageEl);
    if (!key) return;

    const st = innerState[key];

    if (st.mode === "stack" && dir < 0) return;

    st.idx = dir < 0 ? st.max : 0;
    applyInner(pageEl);
  };

  const syncIndex = () => {

    const y = window.scrollY + headerH() + 1;

    let best = 0;
    let bestDist = Infinity;

    pages.forEach((el, i) => {

      const top = el.getBoundingClientRect().top + window.scrollY;
      const dist = Math.abs(top - y);

      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }

    });

    pageIndex = best;
  };

  const scrollToIndex = (i) => {

    const top =
      pages[i].getBoundingClientRect().top + window.scrollY - headerH();

    window.scrollTo({
      top,
      behavior: "smooth",
    });
  };

  const goToIndex = (i, dir) => {

    pageIndex = Math.max(0, Math.min(pages.length - 1, i));

    setActiveSection();
    scrollToIndex(pageIndex);

    setTimeout(() => {
      resetInner(pages[pageIndex], dir);
    }, 40);
  };

  const snapToCurrentTop = () => {
    setActiveSection();
    scrollToIndex(pageIndex);
  };

  const goPrevFromFooter = () => {
    if (!footer || locked) return;

    const footerIndex = pages.indexOf(footer);
    if (footerIndex <= 0) return;

    locked = true;
    goToIndex(footerIndex - 1, -1);

    setTimeout(() => {
      locked = false;
      syncIndex();
    }, 360);
  };

  const moveOneStep = (dir) => {

    const nav = document.querySelector(".nav");

    if (nav && nav.classList.contains("active")) return;
    if (locked) return;

    // footer 보일 때는 아래로는 자유 스크롤, 위로는 바로 이전 페이지
    if (isFooterVisible()) {
      if (dir < 0) {
        goPrevFromFooter();
      }
      return;
    }

    locked = true;

    syncIndex();

    const currentPage = pages[pageIndex];

    if (canMoveInner(currentPage, dir)) {

      moveInner(currentPage, dir);

      setTimeout(() => {
        locked = false;
      }, 250);

      return;
    }

    goToIndex(pageIndex + dir, dir);

    setTimeout(() => {
      locked = false;
      syncIndex();
    }, 360);
  };


  // 중간 걸침 자동 스냅
  let snapTimer = null;
  let lastScrollY = window.scrollY;
  let scrollDir = 1;

  window.addEventListener(
    "scroll",
    () => {

      if (locked) {
        lastScrollY = window.scrollY;
        return;
      }

      const nav = document.querySelector(".nav");

      if (nav && nav.classList.contains("active")) {
        lastScrollY = window.scrollY;
        return;
      }

      // footer가 보이면 자동 스냅 끄기
      if (isFooterVisible()) {
        clearTimeout(snapTimer);
        lastScrollY = window.scrollY;
        syncIndex();
        setActiveSection();
        return;
      }

      const now = window.scrollY;

      scrollDir = now >= lastScrollY ? 1 : -1;
      lastScrollY = now;

      clearTimeout(snapTimer);

      snapTimer = setTimeout(() => {

        if (locked) return;
        if (isFooterVisible()) return;

        const before = pageIndex;

        syncIndex();

        const target = pageIndex;

        locked = true;

        if (target !== before) {

          goToIndex(target, scrollDir);

          setTimeout(() => {
            locked = false;
          }, 360);

          return;
        }

        snapToCurrentTop();

        setTimeout(() => {
          locked = false;
        }, 280);

      }, 80);

    },
    { passive: true }
  );


  // PC 휠
  document.addEventListener(
    "wheel",
    (e) => {

      if (Math.abs(e.deltaY) < 20) return;

      if (isFooterVisible()) {
        // footer에서 아래로는 자유 스크롤
        if (e.deltaY > 0) return;

        // footer에서 위로는 한 번에 윗페이지
        e.preventDefault();
        goPrevFromFooter();
        return;
      }

      e.preventDefault();
      moveOneStep(e.deltaY > 0 ? 1 : -1);

    },
    { passive: false }
  );


  // 모바일 스와이프
  let startY = 0;
  let startX = 0;
  let tracking = false;

  window.addEventListener(
    "touchstart",
    (e) => {

      if (!e.touches || e.touches.length !== 1) return;

      tracking = true;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;

    },
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    (e) => {

      if (!tracking) return;

      // footer 보일 땐 기본 스크롤 허용
      if (isFooterVisible()) return;

      const dy = e.touches[0].clientY - startY;
      const dx = e.touches[0].clientX - startX;

      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8 && e.cancelable) {
        e.preventDefault();
      }

    },
    { passive: false }
  );

  window.addEventListener(
    "touchend",
    (e) => {

      if (!tracking) return;

      tracking = false;

      const endY =
        e.changedTouches && e.changedTouches[0]
          ? e.changedTouches[0].clientY
          : startY;

      const dy = endY - startY;

      if (Math.abs(dy) < 60) return;

      if (isFooterVisible()) {
        if (dy > 0) {
          goPrevFromFooter();
        }
        return;
      }

      moveOneStep(dy < 0 ? 1 : -1);

    },
    { passive: true }
  );


  setTimeout(() => {

    syncIndex();

    pages.forEach((p) => applyInner(p));

    setActiveSection();

  }, 0);


  // footer 마퀴
  const marqueeTrack = document.querySelector(".f-track");

  if (marqueeTrack && !marqueeTrack.dataset.marqueeInit) {

    marqueeTrack.dataset.marqueeInit = "true";

    marqueeTrack.innerHTML += marqueeTrack.innerHTML;

    const halfWidth = marqueeTrack.scrollWidth / 2;

    let pos = 0;
    const speed = 0.6;

    function marqueeLoop() {

      pos -= speed;

      if (pos <= -halfWidth) pos += halfWidth;

      marqueeTrack.style.transform = `translate3d(${pos}px, 0, 0)`;

      requestAnimationFrame(marqueeLoop);

    }

    marqueeLoop();

  }

});