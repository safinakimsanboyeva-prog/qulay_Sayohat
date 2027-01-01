
document.addEventListener("DOMContentLoaded", function () {

    // 1. SHAHARLARNI QIDIRISH

    const searchInput = document.getElementById("searchInput");
    const destinationList = document.getElementById("destinationList");
    const noResults = document.getElementById("noResults");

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


    // 2. SAYOHAT XARAJATLARI KALKULYATORI

    const city = document.getElementById("city");
    const people = document.getElementById("people");
    const days = document.getElementById("days");
    const calculateBtn = document.getElementById("calculateBtn");
    const result = document.getElementById("result");

    // Bir kishi uchun bir kunlik namunaviy xarajatlar (USD)
    const prices = {
        "Istanbul": 80,
        "Dubai": 130,
        "Paris": 120,
        "London": 140,
        "Tokyo": 110,
        "New York": 160
    };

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


    // 3. SAYOHAT FORMASINI PHP API BILAN BOG‘LASH

    const bookingForm = document.getElementById("bookingForm");
    const formMessage = document.getElementById("formMessage");
    const travelDate = document.getElementById("travelDate");

    // O‘tgan sanalarni tanlashni cheklash
    const today = new Date();
    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    travelDate.min = localDate;


    bookingForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (!bookingForm.reportValidity()) {
            return;
        }

        const submitButton = bookingForm.querySelector(
            'button[type="submit"]'
        );

        const formData = new FormData(bookingForm);

        const bookingData = {
            name: formData.get("name").trim(),
            email: formData.get("email").trim(),
            city: formData.get("city"),
            date: formData.get("date"),
            message: formData.get("message").trim()
        };

        submitButton.disabled = true;
        submitButton.textContent = "Yuborilmoqda...";

        formMessage.textContent = "";

        try {

            const response = await fetch("api.php", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(bookingData)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Ma'lumot yuborilmadi."
                );
            }

            formMessage.textContent = data.message;
            formMessage.style.color = "green";

            bookingForm.reset();

            travelDate.min = localDate;

        } catch (error) {

            formMessage.textContent =
                error.message ||
                "Server bilan bog‘lanishda xatolik yuz berdi.";

            formMessage.style.color = "red";

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Rejani yuborish";

        }

    });

});
