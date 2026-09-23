const avatar = document.getElementById("avatar");
const dropdown = document.getElementById("profileDropdown");
const nameInput = document.getElementById("nameInput");
const saveBtn = document.getElementById("saveName");

// set avatar letter on load
avatar.textContent = nameInput.value.trim().charAt(0).toUpperCase();

// toggle dropdown
avatar.addEventListener("click", () => {
  dropdown.style.display =
    dropdown.style.display === "block" ? "none" : "block";
});

// save name
saveBtn.addEventListener("click", () => {
  const newName = nameInput.value.trim();

  if (newName.length === 0) return;

  avatar.textContent = newName.charAt(0).toUpperCase();
  dropdown.style.display = "none";
});

const moreBtn = document.getElementById("moreBtn");
const moreDropdown = document.getElementById("moreDropdown");

moreBtn.addEventListener("click", () => {
  moreDropdown.style.display =
    moreDropdown.style.display === "block" ? "none" : "block";
});

const options = document.querySelectorAll(".qotw-options button");
const solution = document.getElementById("solution");

options.forEach(button => {
  button.addEventListener("click", () => {
    options.forEach(btn => btn.disabled = true);

    options.forEach(btn => {
      if (btn.dataset.correct === "true") {
        btn.classList.add("correct");
      }
    });

    if (button.dataset.correct === "false") {
      button.classList.add("wrong");
    }

    solution.style.display = "block";
  });
});
