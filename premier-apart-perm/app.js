const apartments = {
  ost: {
    title: "У ТРК «Семья»", address: "ул. Николая Островского, 52",
    info: "Квартира рядом с ТРК «Семья» и парком Горького. Есть кухня, Wi-Fi, кондиционер и рабочая зона.",
    url: "https://travel.yandex.ru/hotels/perm/premer-apart-kvartira-riadom-s-trk-semia-i-parkom-gorkogo/"
  },
  push: {
    title: "У парка Горького", address: "ул. Пушкина, 6",
    info: "Евродвушка до четырёх гостей. Отдельная спальня, кухня-гостиная, Wi-Fi и кондиционер.",
    url: "https://travel.yandex.ru/hotels/perm/premer-apart-kvartira-v-tsentre-permi-u-parka-gorkogo/"
  },
  nik: {
    title: "У Пермских моторов", address: "ул. Никулина, 8",
    info: "Квартира рядом с ОДК, Пермскими моторами и манежем «Пермь Великая». Даты можно уточнить у владельца.",
    url: "https://t.me/+79523331373", action: "Уточнить даты у владельца ↗"
  }
};
const filters = document.querySelectorAll("[data-filter]");
const rooms = document.querySelectorAll("article[data-tags]");
const search = document.querySelector("#search");
const dialog = document.querySelector("#room");
let activeFilter = "all";

const bookingForm = document.querySelector("#booking-form");
const arrival = bookingForm.elements.arrival;
const departure = bookingForm.elements.departure;
const guests = bookingForm.elements.guests;
const selection = document.querySelector("#booking-selection");
const roomTrip = document.querySelector("#room-trip");
const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
});
const today = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Yekaterinburg"
}).format(new Date());

function nextDay(value) {
  const date = new Date(value + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function syncDates() {
  departure.min = nextDay(arrival.validity.valid && arrival.value ? arrival.value : today);
}

arrival.min = today;
syncDates();
bookingForm.addEventListener("change", event => {
  syncDates();
  if (event.target === arrival && departure.value < departure.min) departure.value = "";
});
bookingForm.addEventListener("submit", event => {
  event.preventDefault();
  const dates = [arrival.value, departure.value].map(date => dateFormat.format(new Date(date)));
  const guestLabel = guests.selectedOptions[0].textContent;
  selection.textContent = "Ваши даты: " + dates.join(" — ") + " · " + guestLabel;
  selection.hidden = false;
  const catalog = document.querySelector("#apartments");
  catalog.focus({ preventScroll: true });
  catalog.scrollIntoView();
});

function updateRooms() {
  const query = search.value.toLocaleLowerCase("ru").trim().replace(/[,\.]/g, "");
  let visible = 0;
  for (const room of rooms) {
    const matchesFilter = activeFilter === "all" || room.dataset.tags.split(" ").includes(activeFilter);
    const matchesSearch = query.split(/\s+/).every(word => room.dataset.address.includes(word) || room.textContent.toLocaleLowerCase("ru").includes(word));
    room.hidden = !matchesFilter || !matchesSearch;
    if (!room.hidden) visible++;
  }
  document.querySelector("#empty").hidden = visible > 0;
}

for (const button of filters) {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    for (const filter of filters) filter.setAttribute("aria-pressed", String(filter === button));
    updateRooms();
  });
}
search.addEventListener("input", updateRooms);

for (const trigger of document.querySelectorAll("[data-room]")) {
  trigger.addEventListener("click", () => {
    const apartment = apartments[trigger.dataset.room];
    document.querySelector("#room-title").textContent = apartment.title;
    document.querySelector("#room-address").textContent = apartment.address;
    document.querySelector("#room-info").textContent = apartment.info;
    const booking = document.querySelector("#room-book");
    booking.href = apartment.url;
    booking.textContent = apartment.action || "Проверить даты и цены ↗";
    roomTrip.textContent = selection.textContent;
    roomTrip.hidden = selection.hidden;
    dialog.showModal();
  });
}
