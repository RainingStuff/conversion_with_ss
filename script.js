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
    let inputVal = input.value;

    if (inputVal === "") return;

    // Get the original length and cursor position BEFORE formatting
    const originalLen = inputVal.length;
    const caretPos = input.selectionStart;

    // Check for decimal
    if (inputVal.indexOf(".") >= 0) {
        const decimalPos = inputVal.indexOf(".");
        let leftSide = inputVal.substring(0, decimalPos);
        let rightSide = inputVal.substring(decimalPos);

        // Remove non-digits from both sides
        leftSide = leftSide.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        rightSide = rightSide.replace(/\D/g, "");

        // Limit decimal to 2 digits
        rightSide = rightSide.substring(0, 2);

        inputVal = "$" + leftSide + "." + rightSide;
    } else {
        // No decimal - add commas to whole number
        inputVal = inputVal.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        inputVal = "$" + inputVal;
    }

    // Enforce max 1,000,000
    const numVal = parseFloat(inputVal.replace(/[$,]/g, ""));
    if (numVal > 1_000_000) {
        inputVal = "$1,000,000";
    }

    input.value = inputVal;

    // Calculate new cursor position based on length change
    const updatedLen = inputVal.length;
    const newCaretPos = updatedLen - originalLen + caretPos;
    input.setSelectionRange(newCaretPos, newCaretPos);
}

const calculateBtn = document.getElementById("calculate-btn");

function getNumericValue(input) {
    // Remove $ and commas, parse as float
    return parseFloat(input.value.replace(/[$,]/g, "")) || 0;
}

calculateBtn.addEventListener("click", () => {
    const ssIncome = getNumericValue(ssIncomeInput);
    const otherOrdinaryIncome = getNumericValue(otherOrdinaryInput);
    const targetTaxableIncome = getNumericValue(targetTaxableInput);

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
