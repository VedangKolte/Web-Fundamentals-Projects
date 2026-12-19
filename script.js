// ---------- Grab elements from the HTML ----------
const container  = document.getElementById("planContainer");
const searchBox  = document.getElementById("searchBox");
const sortSelect = document.getElementById("sortSelect");
const message    = document.getElementById("message");

let allPlans = [];   // all data loaded from plans.json (never changed)

// ---------- 1. Load data with fetch() + async/await ----------
async function loadPlans() {
  try {
    const response = await fetch("plans.json");
    if (!response.ok) throw new Error("File not found");
    allPlans = await response.json();
    updateDisplay();                       // show the cards
  } catch (error) {
    // Simple message if data cannot be loaded
    message.textContent = "Sorry, plans could not be loaded. Run the page with Live Server.";
  }
}

// ---------- 2. Search + sort, then display ----------
function updateDisplay() {
  const text = searchBox.value.toLowerCase().trim();

  // filter(): keep plans whose name OR support level contains the typed text
  let result = allPlans.filter(plan =>
    plan.name.toLowerCase().includes(text) ||
    plan.support.toLowerCase().includes(text)
  );

  // sort(): [...result] makes a copy so the original order is safe
  if (sortSelect.value === "price") {
    result = [...result].sort((a, b) => a.price - b.price);      // low to high
  } else if (sortSelect.value === "storage") {
    result = [...result].sort((a, b) => b.storage - a.storage);  // high to low
  }

  showCards(result);
}

// ---------- 3. Build the cards using the DOM ----------
function showCards(plans) {
  container.innerHTML = "";                       // clear old cards
  message.textContent = "";

  if (plans.length === 0) {
    message.textContent = "No records found";
    return;
  }

  // map() turns each plan object into a card element
  plans.map(plan => {
    const card = document.createElement("article");
    card.className = plan.popular ? "card popular" : "card";

    // each feature becomes an <li> inside a <ul>
    const featureItems = plan.features.map(f => `<li>${f}</li>`).join("");

    card.innerHTML = `
      ${plan.popular ? '<div class="badge">Most Popular</div>' : ""}
      <h2>${plan.name}</h2>
      <div class="price">₹${plan.price.toFixed(2)} <span>/ month</span></div>
      <p>Storage: ${plan.storage} GB</p>
      <p>Users: ${plan.users}</p>
      <p>Support: ${plan.support}</p>
      <ul class="features">${featureItems}</ul>
      <div class="yearly"></div>
    `;

    // CLICK: show / hide the feature list
    card.addEventListener("click", () => {
      card.querySelector(".features").classList.toggle("show");
    });

    // DOUBLE-CLICK: yearly price = monthly x 12 x 0.9 (10% discount)
    card.addEventListener("dblclick", () => {
      const yearly = plan.price * 12 * 0.9;
      const box = card.querySelector(".yearly");
      box.textContent = `Yearly price (10% off): ₹${yearly.toFixed(2)}`;
      box.classList.add("show");
    });

    container.appendChild(card);
  });
}

// ---------- 4. Events for search and sort ----------
searchBox.addEventListener("input", updateDisplay);     // runs while typing
sortSelect.addEventListener("change", updateDisplay);   // runs when dropdown changes

// ---------- Start the app ----------
loadPlans();