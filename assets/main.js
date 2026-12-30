/* 경력사원의 가성비 서재 — main.js
   - 홈: 카테고리 필터 탭 (URL의 ?cat= 값과 연동)
   - 글 페이지: 읽기 진행 바
*/
(function () {
  "use strict";

  /* ---------- 카테고리 필터 ---------- */
  var filterBar = document.querySelector("[data-filter-bar]");
  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-category]"));

  if (filterBar && cards.length) {
    var buttons = Array.prototype.slice.call(filterBar.querySelectorAll("[data-filter]"));
    var grid = document.querySelector("[data-post-grid]");
    var emptyState = document.querySelector("[data-empty-state]");
    var statusEl = document.querySelector("[data-filter-status]");

    var applyFilter = function (value, updateUrl) {
      var shown = 0;

      buttons.forEach(function (btn) {
        var active = btn.getAttribute("data-filter") === value;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      cards.forEach(function (card) {
        var match = value === "all" || card.getAttribute("data-category") === value;
        card.hidden = !match;
        if (match) shown += 1;
      });

      if (grid) grid.hidden = shown === 0;
      if (emptyState) emptyState.hidden = shown !== 0;
      if (emptyState && shown === 0) {
        var emptyTitle = emptyState.querySelector("[data-empty-title]");
        var emptyDesc = emptyState.querySelector("[data-empty-desc]");
        var isSoon = buttons.some(function (btn) {
          return btn.getAttribute("data-filter") === value && btn.classList.contains("is-soon");
        });
        if (isSoon) {
          if (emptyTitle) emptyTitle.textContent = value + " 책장은 준비 중이에요.";
          if (emptyDesc) emptyDesc.textContent = "곧 첫 글이 올라옵니다. 다른 책장을 먼저 둘러보세요.";
        } else {
          if (emptyTitle) emptyTitle.textContent = "이 책장에는 아직 글이 없어요.";
          if (emptyDesc) emptyDesc.textContent = "곧 첫 글이 올라옵니다. 다른 책장을 먼저 둘러보세요.";
        }
      }
      if (statusEl) {
        statusEl.textContent =
          value === "all"
            ? "전체 글 " + shown + "편"
            : shown === 0
            ? value + " · 준비 중"
            : value + " · 글 " + shown + "편";
      }

      if (updateUrl && window.history && window.history.replaceState && window.URL) {
        var url = new URL(window.location.href);
        if (value === "all") {
          url.searchParams.delete("cat");
        } else {
          url.searchParams.set("cat", value);
        }
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    };

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter"), true);
      });
    });

    var initial = null;
    try {
      initial = new URLSearchParams(window.location.search).get("cat");
    } catch (e) {
      initial = null;
    }

    var valid = buttons.some(function (btn) {
      return btn.getAttribute("data-filter") === initial;
    });

    applyFilter(valid ? initial : "all", false);
  }

  /* ---------- 읽기 진행 바 ---------- */
  var progress = document.querySelector("[data-progress]");
  if (progress) {
    var updateProgress = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  /* ---------- 그림 서재: 재료 필터 ---------- */
  var artBar = document.querySelector("[data-art-filter-bar]");
  var artItems = Array.prototype.slice.call(document.querySelectorAll("[data-art-item]"));

  if (artBar && artItems.length) {
    var artButtons = Array.prototype.slice.call(artBar.querySelectorAll("[data-art-filter]"));
    var artGrid = document.querySelector("[data-art-grid]");
    var artEmpty = document.querySelector("[data-art-empty]");
    var artStatus = document.querySelector("[data-art-status]");

    /* Close the gaps under shorter frames without changing DOM order. */
    var layoutArtMasonry = function () {
      if (!artGrid) return;
      var columns = window.getComputedStyle(artGrid).gridTemplateColumns || "";
      var count = columns.trim() ? columns.trim().split(/\s+/).length : 1;

      artItems.forEach(function (item) {
        item.style.gridRowEnd = "";
      });

      if (count < 2) {
        artGrid.classList.remove("is-masonry");
        return;
      }

      artGrid.classList.add("is-masonry");
      artItems.forEach(function (item) {
        if (item.hidden) return;
        var h = item.getBoundingClientRect().height;
        item.style.gridRowEnd = "span " + Math.max(1, Math.ceil((h + 40) / 8));
      });
    };

    var applyArtFilter = function (value) {
      var shown = 0;

      artButtons.forEach(function (btn) {
        var active = btn.getAttribute("data-art-filter") === value;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      artItems.forEach(function (item) {
        var match =
          value === "all" ||
          item.getAttribute("data-medium") === value ||
          item.getAttribute("data-series") === value;
        item.hidden = !match;
        if (match) shown += 1;
      });

      if (artGrid) artGrid.hidden = shown === 0;
      if (artEmpty) artEmpty.hidden = shown !== 0;
      if (artStatus) {
        var activeBtn = artButtons.filter(function (btn) {
          return btn.getAttribute("data-art-filter") === value;
        })[0];
        var label =
          activeBtn && activeBtn.getAttribute("data-art-label")
            ? activeBtn.getAttribute("data-art-label")
            : value;
        artStatus.textContent =
          value === "all" ? "전체 그림 " + shown + "점" : label + " · 그림 " + shown + "점";
      }

      layoutArtMasonry();
    };

    artButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyArtFilter(btn.getAttribute("data-art-filter"));
      });
    });

    var masonryTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(masonryTimer);
      masonryTimer = window.setTimeout(layoutArtMasonry, 120);
    });
    window.addEventListener("load", layoutArtMasonry);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(layoutArtMasonry);
    }

    applyArtFilter("all");
  }

  /* ---------- 그림 서재: 라이트박스 ---------- */
  var lightbox = document.querySelector("[data-lightbox]");

  if (lightbox && artItems.length) {
    var lbImg = lightbox.querySelector("[data-lightbox-img]");
    var lbMedium = lightbox.querySelector("[data-lightbox-medium]");
    var lbTitle = lightbox.querySelector("[data-lightbox-title]");
    var lbCaption = lightbox.querySelector("[data-lightbox-caption]");
    var lbCount = lightbox.querySelector("[data-lightbox-count]");
    var lbClose = lightbox.querySelector("[data-lightbox-close]");
    var lbPrev = lightbox.querySelector("[data-lightbox-prev]");
    var lbNext = lightbox.querySelector("[data-lightbox-next]");
    var currentList = [];
    var currentIndex = 0;
    var lastFocus = null;

    var renderLightbox = function () {
      var item = currentList[currentIndex];
      if (!item) return;

      lbImg.src = item.getAttribute("data-src") || "";
      lbImg.alt = item.getAttribute("data-alt") || "";

      var w = item.getAttribute("data-w");
      var h = item.getAttribute("data-h");
      if (w && h) {
        lbImg.setAttribute("width", w);
        lbImg.setAttribute("height", h);
      }

      lbTitle.textContent = item.getAttribute("data-title") || "";
      lbMedium.textContent = item.getAttribute("data-medium-label") || "";
      lbCaption.textContent = item.getAttribute("data-caption") || "";
      lbCount.textContent = currentIndex + 1 + " / " + currentList.length;

      var multi = currentList.length > 1;
      lbPrev.hidden = !multi;
      lbNext.hidden = !multi;
    };

    var openLightbox = function (item) {
      currentList = artItems.filter(function (it) {
        return !it.hidden;
      });
      currentIndex = currentList.indexOf(item);
      if (currentIndex < 0) {
        currentList = [item];
        currentIndex = 0;
      }
      lastFocus = document.activeElement;
      lightbox.hidden = false;
      document.body.classList.add("lightbox-open");
      renderLightbox();
      lbClose.focus();
    };

    var closeLightbox = function () {
      lightbox.hidden = true;
      document.body.classList.remove("lightbox-open");
      lbImg.removeAttribute("src");
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
    };

    var stepLightbox = function (delta) {
      if (currentList.length < 2) return;
      currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
      renderLightbox();
    };

    artItems.forEach(function (item) {
      var opener = item.querySelector("[data-art-open]");
      if (!opener) return;
      opener.addEventListener("click", function () {
        openLightbox(item);
      });
    });

    lbClose.addEventListener("click", closeLightbox);
    lbPrev.addEventListener("click", function () {
      stepLightbox(-1);
    });
    lbNext.addEventListener("click", function () {
      stepLightbox(1);
    });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      }
    });
  }
})();
