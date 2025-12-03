const moviesListElement = document.querySelector("#movies-list");
const searchInput = document.querySelector("#search");
const searchCheckbox = document.querySelector("#checkbox");

let isSearchTriggerEnabled = false;
let lastSearchValue = "";

const debounceTimeout = (() => {
  let timerId = null;
  return (cb, ms) => {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(cb, ms);
  };
})();

const getData = async (url) => {
  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data && data.Search) return data.Search;
    return [];
  } catch (error) {
    console.error("Помилка запиту:", error);
    return [];
  }
};

const addMoviesToList = ({
  Poster: poster,
  Title: title,
  Year: year,
  Type: type,
}) => {
  const item = document.createElement("div");
  item.classList.add("movie");

  const img = document.createElement("img");
  img.classList.add("movie__poster");
  img.src = /^(https?:\/\/)/i.test(poster)
    ? poster
    : "assets/img/no-image.jpg";
  img.alt = `${title} ${year}`;
  img.title = `${title} (${year})`;

  const info = document.createElement("div");
  info.classList.add("movie__info");

  const titleEl = document.createElement("h3");
  titleEl.classList.add("movie__title");
  titleEl.textContent = title;

  const typeEl = document.createElement("p");
  typeEl.classList.add("movie__type");
  typeEl.textContent = `Тип: ${type}`;

  const yearEl = document.createElement("p");
  yearEl.classList.add("movie__year");
  yearEl.textContent = `Рік випуску: ${year}`;

  info.append(titleEl, typeEl, yearEl);
  item.append(img, info);

  moviesListElement.prepend(item);
};

const clearMovieMarkup = () => {
  if (moviesListElement) moviesListElement.innerHTML = "";
};

const showNoMoviesMessage = () => {
  const message = document.createElement("div");
  message.classList.add("no-movies");
  message.textContent = "Фільми не знайдено";
  moviesListElement.append(message);
};

const inputSearchHandler = (e) => {
  debounceTimeout(async () => {
    const searchValue = e.target.value.trim();
    if (
      !searchValue ||
      searchValue.length < 4 ||
      searchValue === lastSearchValue
    )
      return;

    if (!isSearchTriggerEnabled) clearMovieMarkup();

    const movies = await getData(
      `https://www.omdbapi.com/?apikey=18b8609f&s=${searchValue}`
    );

    if (movies.length > 0) {
      movies.forEach(addMoviesToList);
    } else {
      showNoMoviesMessage();
    }

    searchInput.value = "";
    lastSearchValue = searchValue;
  }, 2000);
};

searchInput.addEventListener("input", inputSearchHandler);
searchCheckbox.addEventListener("change", (e) => {
  isSearchTriggerEnabled = e.target.checked;
});
