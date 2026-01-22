const lowerBoundMFJCents = 3200000;
const upperBoundMFJCents = 4400000;

const lowerBoundSingleCents = 2500000;
const upperBoundSingleCents = 3400000;

const ssIncomeInput = document.getElementById("ss-income");
const otherOrdinaryInput = document.getElementById("other-ordinary-income")
const targetTaxableInput = document.getElementById("target-taxable-income");
const filingStatusSelect = document.getElementById("filing-status");
const resultDiv = document.getElementById("result");

ssIncomeInput.addEventListener("input", handleDollarInput);
otherOrdinaryInput.addEventListener("input", handleDollarInput);
targetTaxableInput.addEventListener("input", handleDollarInput);

function handleDollarInput(event) {
    const input = event.target;

    // Remove everything except digits
    const digits = input.value.replace(/\D/g, "");

    if (digits === "") {
        input.value = "";
        return;
    }

    // Convert to number
    let number = Number(digits);

    if (number > 1_000_000) {
        number = 1_000_000;
    }

    // Format as USD
    input.value = number.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    });
}

const calculateBtn = document.getElementById("calculate-btn");

calculateBtn.addEventListener("click", () => {
    const ssIncome = Number(ssIncomeInput.value.replace(/\D/g, ""));
    const otherOrdinaryIncome = Number(otherOrdinaryInput.value.replace(/\D/g, ""));
    const targetTaxableIncome = Number(targetTaxableInput.value.replace(/\D/g, ""));

    //convert to cents
    const ssIncomeCents = Math.round(ssIncome * 100);
    const otherOrdinaryIncomeCents = Math.round(otherOrdinaryIncome * 100);
    const targetTaxableIncomeCents = Math.round(targetTaxableIncome * 100);

    let high = 1000000;
    let highCents  = Math.round(high * 100);
    let lowCents = 0;
    let resultCents = 0;

    const ssIncome50Percent = Math.round(ssIncomeCents * 0.5);
    const ssIncome85Percent = Math.round(ssIncomeCents * 0.85);

    while (lowCents <= highCents) {
        let midCents = Math.floor((lowCents + highCents) / 2);

        const provisionalIncomeCents = otherOrdinaryIncomeCents + midCents + ssIncome50Percent;

        let ssTaxableAmountCents;
        if (filingStatusSelect.value === "married-filing-jointly") {
            ssTaxableAmountCents = getTaxableAmountMFJ(ssIncome50Percent, ssIncome85Percent, provisionalIncomeCents);
        }
        else {
            ssTaxableAmountCents = getTaxableAmountSingle(ssIncome50Percent, ssIncome85Percent, provisionalIncomeCents);
        }

        const totalTaxableAmountCents = ssTaxableAmountCents + otherOrdinaryIncomeCents + midCents;

        if (totalTaxableAmountCents > targetTaxableIncomeCents) {
            highCents = midCents - 1
        }
        else {
            resultCents = midCents;
            lowCents = midCents + 1;
        }
    }

    // Dynamically add text to the div

    let formattedUSD = (resultCents / 100).toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
        });

    resultDiv.textContent = `Total Conversion Amount: ${formattedUSD}`;
});

function getTaxableAmount(ssIncome50Percent, ssIncome85Percent, provisionalIncomeCents, lowerBoundCents, upperBoundCents) {
    let taxableAmountCents = 0;
    
    if (provisionalIncomeCents <= lowerBoundCents) {
        taxableAmountCents = 0;
    }
    else if (provisionalIncomeCents <= upperBoundCents) {
        taxableAmountCents = Math.round(0.5 * (provisionalIncomeCents - lowerBoundCents));
        if (taxableAmountCents > ssIncome50Percent) {
            taxableAmountCents = ssIncome50Percent;
        }
    }
    else {
        let firstTierMax = Math.round(0.5 * (upperBoundCents - lowerBoundCents));
        taxableAmountCents = Math.round(firstTierMax + 0.85 * (provisionalIncomeCents - upperBoundCents));
        if (taxableAmountCents > ssIncome85Percent) {
            taxableAmountCents = ssIncome85Percent;
        }
    }
    return taxableAmountCents;
}

function getTaxableAmountMFJ(ssIncome50Percent, ssIncome85Percent, provisionalIncomeCents) {
    return getTaxableAmount(ssIncome50Percent, ssIncome85Percent, provisionalIncomeCents, lowerBoundMFJCents, upperBoundMFJCents);
}

function getTaxableAmountSingle(ssIncome50Percent, ssIncome85Percent, provisionalIncomeCents) {
    return getTaxableAmount(ssIncome50Percent, ssIncome85Percent, provisionalIncomeCents, lowerBoundSingleCents, upperBoundSingleCents);
}
