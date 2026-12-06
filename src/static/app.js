document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const emailInput = document.getElementById("email");
  const submitBtn = document.getElementById("submit-btn");
  const messageDiv = document.getElementById("message");
  const searchInput = document.getElementById("search-input");
  const categoryFilters = document.getElementById("category-filters");
  const statClubs = document.getElementById("stat-clubs");
  const statMembers = document.getElementById("stat-members");
  const statSpots = document.getElementById("stat-spots");

  let allActivities = {};
  let activeCategory = "All";
  let searchQuery = "";
  let messageTimer = null;

  function showMessage(text, type) {
    if (messageTimer) {
      clearTimeout(messageTimer);
      messageTimer = null;
    }
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;

    messageTimer = setTimeout(() => {
      messageDiv.classList.add("hidden");
      messageTimer = null;
    }, 6000);
  }

  function updateSummaryStats(activities) {
    const entries = Object.values(activities);
    const clubCount = entries.length;
    const totalMembers = entries.reduce(
      (sum, item) => sum + item.participants.length,
      0
    );
    const totalOpenSpots = entries.reduce(
      (sum, item) => sum + Math.max(0, item.max_participants - item.participants.length),
      0
    );

    statClubs.textContent = String(clubCount);
    statMembers.textContent = String(totalMembers);
    statSpots.textContent = String(totalOpenSpots);
  }

  function renderCategoryFilters(activities) {
    const categories = ["All"];
    Object.values(activities).forEach((details) => {
      const cat = details.category || "General";
      if (!categories.includes(cat)) {
        categories.push(cat);
      }
    });

    if (!categories.includes(activeCategory)) {
      activeCategory = "All";
    }

    categoryFilters.textContent = "";
    categories.forEach((category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-chip${category === activeCategory ? " active" : ""}`;
      btn.dataset.category = category;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", category === activeCategory ? "true" : "false");
      btn.textContent = category;

      btn.addEventListener("click", () => {
        activeCategory = category;
        renderCategoryFilters(allActivities);
        renderActivities();
      });

      categoryFilters.appendChild(btn);
    });
  }

  function populateClubDropdown(activities, preferredSelection) {
    const previousValue =
      preferredSelection !== undefined ? preferredSelection : activitySelect.value;

    activitySelect.textContent = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "-- Choose a club --";
    activitySelect.appendChild(placeholder);

    Object.entries(activities).forEach(([name, details]) => {
      const spotsLeft = Math.max(0, details.max_participants - details.participants.length);
      const option = document.createElement("option");
      option.value = name;
      option.textContent =
        spotsLeft > 0 ? `${name} (${spotsLeft} spots left)` : `${name} (Full)`;
      option.disabled = spotsLeft === 0;
      activitySelect.appendChild(option);
    });

    if (previousValue && activities[previousValue]) {
      const targetOption = Array.from(activitySelect.options).find(
        (opt) => opt.value === previousValue && !opt.disabled
      );
      if (targetOption) {
        activitySelect.value = previousValue;
      }
    }
  }

  function highlightSelectedCard() {
    const selectedName = activitySelect.value;
    const cards = activitiesList.querySelectorAll(".activity-card");
    cards.forEach((card) => {
      card.classList.toggle("selected", card.dataset.activity === selectedName);
    });
  }

  function createMetaItem(label, value) {
    const wrapper = document.createElement("div");
    wrapper.className = "meta-item";

    const labelEl = document.createElement("span");
    labelEl.className = "meta-label";
    labelEl.textContent = label;

    const valueEl = document.createElement("span");
    valueEl.className = "meta-value";
    valueEl.textContent = value;

    wrapper.appendChild(labelEl);
    wrapper.appendChild(valueEl);
    return wrapper;
  }

  function renderActivities() {
    activitiesList.textContent = "";

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredEntries = Object.entries(allActivities).filter(([name, details]) => {
      const category = details.category || "General";
      if (activeCategory !== "All" && category !== activeCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const searchable = [
        name,
        category,
        details.description || "",
        details.schedule || "",
        details.location || "",
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    });

    if (filteredEntries.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No clubs match your current filter. Try another category or keyword.";
      activitiesList.appendChild(empty);
      return;
    }

    filteredEntries.forEach(([name, details]) => {
      const card = document.createElement("article");
      card.className = "activity-card";
      card.dataset.activity = name;

      const enrolled = details.participants.length;
      const capacity = details.max_participants;
      const spotsLeft = Math.max(0, capacity - enrolled);
      const fillPercent = capacity > 0 ? Math.min(100, Math.round((enrolled / capacity) * 100)) : 0;

      // Card top row: category + availability badge
      const topRow = document.createElement("div");
      topRow.className = "card-top";

      const categoryBadge = document.createElement("span");
      const categoryName = details.category || "General";
      categoryBadge.className = "category-badge";
      categoryBadge.dataset.category = categoryName;
      categoryBadge.textContent = categoryName;

      const availabilityBadge = document.createElement("span");
      let statusClass = "open";
      let statusText = `${spotsLeft} spots left`;
      if (spotsLeft === 0) {
        statusClass = "full";
        statusText = "Full";
      } else if (spotsLeft <= 4) {
        statusClass = "low";
        statusText = `Only ${spotsLeft} left`;
      }
      availabilityBadge.className = `availability-badge ${statusClass}`;
      availabilityBadge.textContent = statusText;

      topRow.appendChild(categoryBadge);
      topRow.appendChild(availabilityBadge);

      // Club title & description
      const heading = document.createElement("h3");
      heading.textContent = name;

      const description = document.createElement("p");
      description.className = "activity-description";
      description.textContent = details.description;

      // Schedule & location block
      const meta = document.createElement("div");
      meta.className = "activity-meta";
      meta.appendChild(createMetaItem("Schedule", details.schedule));
      if (details.location) {
        meta.appendChild(createMetaItem("Location", details.location));
      }

      // Capacity bar
      const capacityRow = document.createElement("div");
      capacityRow.className = "capacity-row";

      const enrolledText = document.createElement("span");
      enrolledText.textContent = `${enrolled} of ${capacity} enrolled`;

      const percentText = document.createElement("span");
      percentText.textContent = `${fillPercent}% full`;

      capacityRow.appendChild(enrolledText);
      capacityRow.appendChild(percentText);

      const progressTrack = document.createElement("div");
      progressTrack.className = "progress-track";
      const progressFill = document.createElement("div");
      progressFill.className = `progress-fill${spotsLeft === 0 ? " full" : ""}`;
      progressFill.style.width = `${fillPercent}%`;
      progressTrack.appendChild(progressFill);

      // Footer: current participants + quick select button
      const footer = document.createElement("div");
      footer.className = "card-footer";

      const participantsBlock = document.createElement("div");
      participantsBlock.className = "participants-block";

      const participantsTitle = document.createElement("p");
      participantsTitle.className = "participants-title";
      participantsTitle.textContent = `Current Members (${enrolled})`;
      participantsBlock.appendChild(participantsTitle);

      if (enrolled > 0) {
        const list = document.createElement("ul");
        list.className = "participants-list";
        details.participants.forEach((memberEmail) => {
          const li = document.createElement("li");
          li.className = "participant-chip";
          li.textContent = memberEmail;
          list.appendChild(li);
        });
        participantsBlock.appendChild(list);
      } else {
        const emptyRoster = document.createElement("p");
        emptyRoster.className = "empty-roster";
        emptyRoster.textContent = "Be the first to join this club.";
        participantsBlock.appendChild(emptyRoster);
      }

      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "select-club-btn";
      selectBtn.disabled = spotsLeft === 0;
      selectBtn.textContent = spotsLeft === 0 ? "Session Full" : "Select Club";
      selectBtn.addEventListener("click", () => {
        activitySelect.value = name;
        highlightSelectedCard();
        emailInput.focus();
        signupForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });

      footer.appendChild(participantsBlock);
      footer.appendChild(selectBtn);

      card.appendChild(topRow);
      card.appendChild(heading);
      card.appendChild(description);
      card.appendChild(meta);
      card.appendChild(capacityRow);
      card.appendChild(progressTrack);
      card.appendChild(footer);

      activitiesList.appendChild(card);
    });

    highlightSelectedCard();
  }

  async function fetchActivities(preferredSelection) {
    try {
      const response = await fetch("/activities", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      allActivities = await response.json();

      updateSummaryStats(allActivities);
      renderCategoryFilters(allActivities);
      populateClubDropdown(allActivities, preferredSelection);
      renderActivities();
    } catch (error) {
      activitiesList.textContent = "";
      const errMsg = document.createElement("p");
      errMsg.className = "empty-state";
      errMsg.textContent = "Failed to load campus clubs. Please refresh the page.";
      activitiesList.appendChild(errMsg);
      console.error("Error fetching activities:", error);
    }
  }

  searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    renderActivities();
  });

  activitySelect.addEventListener("change", () => {
    highlightSelectedCard();
  });

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const activity = activitySelect.value;

    if (!email) {
      showMessage("Please enter your university email address.", "error");
      emailInput.focus();
      return;
    }

    if (!activity) {
      showMessage("Please select a club from the list.", "error");
      activitySelect.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        showMessage(result.message, "success");
        signupForm.reset();
        await fetchActivities("");
      } else {
        showMessage(result.detail || "Unable to complete registration.", "error");
      }
    } catch (error) {
      showMessage("Network error while submitting registration. Please try again.", "error");
      console.error("Error signing up:", error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Confirm Registration";
    }
  });

  fetchActivities("");
});
