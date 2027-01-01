
document.addEventListener("DOMContentLoaded", function () {

    // 1. SHAHARLARNI QIDIRISH

    const searchInput = document.getElementById("searchInput");
    const destinationList = document.getElementById("destinationList");
    const noResults = document.getElementById("noResults");

    if (searchInput && destinationList && noResults) {
        searchInput.addEventListener("input", function () {
            const searchText = searchInput.value
                .trim()
                .toLocaleLowerCase("uz");

            const cards = destinationList.querySelectorAll(
                ".destination-card"
            );

            let found = 0;

            cards.forEach(function (card) {
                const text = card.textContent.toLocaleLowerCase("uz");
                const matches = text.includes(searchText);

                card.hidden = !matches;

                if (matches) {
                    found++;
                }
            });

            noResults.hidden = found !== 0;
        });
    }


    // 2. SAYOHAT XARAJATLARI KALKULYATORI

    const city = document.getElementById("city");
    const people = document.getElementById("people");
    const days = document.getElementById("days");
    const calculateBtn = document.getElementById("calculateBtn");
    const result = document.getElementById("result");

    const prices = {
        "Istanbul": 80,
        "Dubai": 130,
        "Paris": 120,
        "London": 140,
        "Tokyo": 110,
        "New York": 160
    };

    if (calculateBtn && city && people && days && result) {
        calculateBtn.addEventListener("click", function () {

            const selectedCity = city.value;
            const personCount = Number(people.value);
            const dayCount = Number(days.value);

            if (
                !selectedCity ||
                !Number.isInteger(personCount) ||
                !Number.isInteger(dayCount) ||
                personCount < 1 ||
                personCount > 20 ||
                dayCount < 1 ||
                dayCount > 90
            ) {
                result.textContent =
                    "Iltimos, ma'lumotlarni to‘g‘ri kiriting.";
                return;
            }

            const dailyPrice = prices[selectedCity];

            if (!dailyPrice) {
                result.textContent = "Yo‘nalishni tanlang.";
                return;
            }

            const total = dailyPrice * personCount * dayCount;

            const formattedTotal = new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD"
            }).format(total);

            result.textContent =
                "Yo‘nalish: " + selectedCity +
                " | Sayohatchilar: " + personCount +
                " | Kunlar: " + dayCount +
                " | Umumiy xarajat: " + formattedTotal;
        });
    }


    // 3. SAYOHAT FORMASI

    const bookingForm = document.getElementById("bookingForm");
    const formMessage = document.getElementById("formMessage");
    const travelDate = document.getElementById("travelDate");

    // Bugungi sanani aniqlash

    const today = new Date();

    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    if (travelDate) {
        travelDate.min = localDate;
    }

    // Formani yuborish

    if (bookingForm && formMessage) {
        bookingForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (!bookingForm.reportValidity()) {
                return;
            }

            const name = bookingForm.elements["name"].value.trim();
            const email = bookingForm.elements["email"].value.trim();
            const selectedCity = bookingForm.elements["city"].value;
            const date = bookingForm.elements["date"].value;
            const message = bookingForm.elements["message"].value.trim();

            if (!name || !email || !selectedCity || !date) {
                formMessage.textContent =
                    "Iltimos, barcha kerakli maydonlarni to‘ldiring.";

                formMessage.style.color = "red";
                return;
            }

            // Ma'lumotlarni brauzerda vaqtincha saqlash

            const bookingData = {
                name: name,
                email: email,
                city: selectedCity,
                date: date,
                message: message
            };

            try {
                const savedBookings = JSON.parse(
                    localStorage.getItem("travelBookings") || "[]"
                );

                savedBookings.push(bookingData);

                localStorage.setItem(
                    "travelBookings",
                    JSON.stringify(savedBookings)
                );

                formMessage.textContent =
                    "Sayohat rejangiz muvaffaqiyatli qabul qilindi! Rahmat.";

                formMessage.style.color = "green";

                bookingForm.reset();

                if (travelDate) {
                    travelDate.min = localDate;
                }

            } catch (error) {
                formMessage.textContent =
                    "Ma'lumotni saqlashda xatolik yuz berdi.";

                formMessage.style.color = "red";
            }
        });
    }

});
