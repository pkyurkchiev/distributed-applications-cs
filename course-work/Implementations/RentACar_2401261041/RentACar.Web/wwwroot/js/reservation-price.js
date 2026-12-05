// Изчислява прогнозната цена на резервацията директно в браузъра.
// Окончателната цена винаги се изчислява и записва от сървъра (ReservationRules.CalculateTotal).
(function () {
    const carSelect = document.getElementById("CarId");
    const customerSelect = document.getElementById("CustomerId");
    const startInput = document.getElementById("StartDate");
    const endInput = document.getElementById("EndDate");
    const output = document.getElementById("pricePreview");
    if (!carSelect || !customerSelect || !startInput || !endInput || !output) return;

    function update() {
        const carOption = carSelect.selectedOptions[0];
        const customerOption = customerSelect.selectedOptions[0];
        const price = parseFloat(carOption?.dataset.price ?? "");
        const discount = parseFloat(customerOption?.dataset.discount ?? "0") || 0;
        const start = new Date(startInput.value);
        const end = new Date(endInput.value);

        if (isNaN(price) || isNaN(start) || isNaN(end)) {
            output.textContent = "—";
            return;
        }

        const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
        if (days < 1) {
            output.textContent = "Крайната дата трябва да е след началната";
            return;
        }

        const total = price * days * (1 - discount / 100);
        output.textContent = `${total.toFixed(2)} € (${days} дни × ${price.toFixed(2)} €` +
            (discount > 0 ? `, −${discount}%` : "") + ")";
    }

    [carSelect, customerSelect, startInput, endInput].forEach(el => el.addEventListener("change", update));
    update();
})();
