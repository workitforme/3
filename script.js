(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const epochImages = {
    rus: "https://commons.wikimedia.org/wiki/Special:FilePath/Viktor_Vasnetsov_-_%D0%91%D0%BE%D0%B3%D0%B0%D1%82%D1%8B%D1%80%D0%B8_-_Google_Art_Project.jpg?width=1400",
    ivan: "https://commons.wikimedia.org/wiki/Special:FilePath/Iv%C3%A1n_el_Terrible_y_su_hijo%2C_por_Ili%C3%A1_Repin.jpg?width=1200",
    empire: "https://commons.wikimedia.org/wiki/Special:FilePath/Serov_%E2%80%94_Peter_the_Great.jpg?width=1200",
    exam: "https://commons.wikimedia.org/wiki/Special:FilePath/Surikov_streltsi.jpg?width=1200",
  };

  const epochs = {
    rus: {
      period: "IX-XIII века",
      title: "Русь как стартовая система",
      text:
        "Собираем князей, центры власти, торговые пути, культуру и карту так, чтобы период не распадался на отдельные даты.",
      list: ["хронология и термины", "карты и направления", "причины и последствия"],
    },
    ivan: {
      period: "XVI-XVII века",
      title: "Царь, смута и власть",
      text:
        "Разбираем Ивана IV, реформы, опричнину, Смуту и первые Романовы через причинность, фигуры и последствия.",
      list: ["реформы и опричнина", "Смута и Земский собор", "династии и власть"],
    },
    empire: {
      period: "XVIII-XIX века",
      title: "Империя и реформы",
      text:
        "Связываем Петра I, дворцовые перевороты, войны, реформы Александра II и общественные движения в одну линию.",
      list: ["реформы", "войны и дипломатия", "общественные движения"],
    },
    exam: {
      period: "формат экзамена",
      title: "История становится ответом",
      text:
        "Переводим понимание эпох в задания: тест, карту, культуру, аргументы и вторую часть по критериям.",
      list: ["тестовая часть", "карта и культура", "письменный ответ"],
    },
  };

  const modules = {
    diagnostic: {
      title: "Диагностика",
      text:
        "На старте фиксируются факты, эпохи, карты, культура и письменные ответы. Дальше маршрут строится по реальным пробелам ученика.",
    },
    maps: {
      title: "Карты",
      text:
        "Границы, походы, регионы и формулировки отрабатываются отдельно, чтобы карта стала подсказкой, а не ловушкой.",
    },
    culture: {
      title: "Культура",
      text:
        "Памятники, авторы и стили привязываются к эпохам. Визуальные опоры помогают быстрее вспоминать контекст.",
    },
    writing: {
      title: "Вторая часть",
      text:
        "Письменные ответы тренируются по критериям: конкретика, причинность, аргументы, структура и аккуратная формулировка.",
    },
  };

  const events = (window.posterLandingEvents = window.posterLandingEvents || []);
  const track = (event, payload = {}) => {
    events.push({ event, payload, timestamp: new Date().toISOString() });
  };

  document.querySelectorAll("[data-analytics-event]").forEach((element) => {
    element.addEventListener("click", () => track(element.dataset.analyticsEvent));
  });

  const epochFrame = document.querySelector(".epoch-frame");
  const epochImage = document.getElementById("epoch-image");
  const epochPeriod = document.getElementById("epoch-period");
  const epochTitle = document.getElementById("epoch-title");
  const epochText = document.getElementById("epoch-text");
  const epochList = document.getElementById("epoch-list");
  const epochButtons = Array.from(document.querySelectorAll("[data-epoch]"));
  const epochKeys = epochButtons.map((button) => button.dataset.epoch);
  const autoRotateEpochs = false;
  let epochIndex = 0;
  let epochTimer = null;
  let epochImagesReady = false;

  function preloadImages(sources) {
    return Promise.all(
      sources.map(
        (src) =>
          new Promise((resolve) => {
            const image = new Image();
            image.onload = resolve;
            image.onerror = resolve;
            image.src = src;
          })
      )
    );
  }

  function setEpoch(key, userInitiated) {
    const epoch = epochs[key];
    if (!epoch) {
      return;
    }

    epochIndex = Math.max(0, epochKeys.indexOf(key));
    epochButtons.forEach((button) => {
      const active = button.dataset.epoch === key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });

    if (epochFrame) {
      epochFrame.classList.add("is-switching");
      window.setTimeout(() => epochFrame.classList.remove("is-switching"), 260);
    }

    if (epochImage && epochImage.getAttribute("src") !== epochImages[key]) {
      epochImage.src = epochImages[key];
    }
    if (epochPeriod) {
      epochPeriod.textContent = epoch.period;
    }
    if (epochTitle) {
      epochTitle.textContent = epoch.title;
    }
    if (epochText) {
      epochText.textContent = epoch.text;
    }
    if (epochList) {
      epochList.replaceChildren(
        ...epoch.list.map((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          return li;
        })
      );
    }

    if (userInitiated) {
      track("poster_epoch_change", { epoch: key });
    }
  }

  function startEpochRotation() {
    if (!autoRotateEpochs || !epochImagesReady || reduceMotion.matches || epochTimer || epochKeys.length === 0) {
      return;
    }

    epochTimer = window.setInterval(() => {
      const nextIndex = (epochIndex + 1) % epochKeys.length;
      setEpoch(epochKeys[nextIndex], false);
    }, 6200);
  }

  function stopEpochRotation() {
    if (epochTimer) {
      window.clearInterval(epochTimer);
      epochTimer = null;
    }
  }

  epochButtons.forEach((button) => {
    button.addEventListener("click", () => {
      stopEpochRotation();
      setEpoch(button.dataset.epoch, true);
    });
  });

  reduceMotion.addEventListener("change", () => {
    stopEpochRotation();
    startEpochRotation();
  });

  setEpoch("rus", false);
  preloadImages(Object.values(epochImages)).then(() => {
    epochImagesReady = true;
    startEpochRotation();
  });

  const moduleTitle = document.getElementById("module-title");
  const moduleText = document.getElementById("module-text");
  document.querySelectorAll("[data-module]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.module;
      document.querySelectorAll("[data-module]").forEach((item) => item.classList.toggle("is-active", item === button));
      if (moduleTitle) {
        moduleTitle.textContent = modules[key].title;
      }
      if (moduleText) {
        moduleText.textContent = modules[key].text;
      }
      track("poster_module_change", { module: key });
    });
  });

  const reviewCarousel = document.querySelector("[data-review-carousel]");
  const reviewTrack = document.querySelector("[data-review-track]");
  const reviewCards = Array.from(document.querySelectorAll("[data-review]"));
  const reviewDots = Array.from(document.querySelectorAll("[data-review-dot]"));
  const reviewPrev = document.querySelector("[data-review-prev]");
  const reviewNext = document.querySelector("[data-review-next]");
  let reviewIndex = 0;

  function setReview(index, userInitiated) {
    if (!reviewTrack || reviewCards.length === 0) {
      return;
    }

    reviewIndex = (index + reviewCards.length) % reviewCards.length;
    reviewTrack.style.transform = `translateX(-${reviewIndex * 100}%)`;

    reviewCards.forEach((card, cardIndex) => {
      const active = cardIndex === reviewIndex;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-hidden", String(!active));
    });

    reviewDots.forEach((dot, dotIndex) => {
      const active = dotIndex === reviewIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });

    if (userInitiated) {
      track("poster_review_change", { review: reviewIndex + 1 });
    }
  }

  if (reviewCarousel && reviewTrack && reviewCards.length > 0) {
    reviewPrev?.addEventListener("click", () => setReview(reviewIndex - 1, true));
    reviewNext?.addEventListener("click", () => setReview(reviewIndex + 1, true));
    reviewDots.forEach((dot, dotIndex) => {
      dot.addEventListener("click", () => setReview(dotIndex, true));
    });
    reviewCarousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setReview(reviewIndex - 1, true);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setReview(reviewIndex + 1, true);
      }
    });
    setReview(0, false);
  }

  const form = document.getElementById("lead-form");
  const status = document.getElementById("form-status");

  function validate(field) {
    const ok = field.type === "checkbox" ? field.checked : Boolean(field.value.trim());
    field.setAttribute("aria-invalid", String(!ok));
    return ok;
  }

  if (form && status) {
    Array.from(form.elements).forEach((field) => {
      if (!field.name) {
        return;
      }
      field.addEventListener("input", () => validate(field));
      field.addEventListener("change", () => validate(field));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = Array.from(form.elements).filter((field) => field.name);
      const valid = fields.map(validate).every(Boolean);

      if (!valid) {
        const first = fields.find((field) => field.getAttribute("aria-invalid") === "true");
        if (first) {
          first.focus();
        }
        status.classList.remove("is-visible");
        status.textContent = "";
        track("poster_form_error");
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      status.classList.add("is-visible");
      status.textContent = `${data.name}, заявка собрана: ${data.exam}. На реальном сайте здесь будет отправка в выбранный канал.`;
      form.reset();
      fields.forEach((field) => field.setAttribute("aria-invalid", "false"));
      track("poster_form_success", { exam: data.exam });
    });
  }
})();
