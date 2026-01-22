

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

    console.log("SS Income:", ssIncome);
    console.log("Other Ordinary Income:", otherOrdinaryIncome);
    console.log("Target Taxable Income:", targetTaxableIncome);
    
    console.log("Filing Status:", filingStatusSelect.value);

    //convert to cents
    // const ssIncomeCents = Math.round(ssIncome * 100);
    // const otherOrdinaryIncomeCents = Math.round(otherOrdinaryIncome * 100);
    // const targetTaxableIncomeCents = Math.round(targetTaxableIncome * 100);

    // console.log("SS Income Cents:", ssIncomeCents);
    // console.log("Other Ordinary Income Cents:", otherOrdinaryIncomeCents);
    // console.log("Target Taxable Income Cents:", targetTaxableIncomeCents);

    let high = 1000000;
    // let highCents  = Math.round(high * 100);

    let low = 0;

    let result = 0;

    let ssTaxableAmount;

    let itteration = 0;

    while (low <= high) {
        let mid = Math.floor((low + high) / 2);

        console.log("\n\nLoop Itteration:", itteration++);
        console.log("mid:", mid);


        const provisionalIncome = getProvisionalIncome(ssIncome, otherOrdinaryIncome + mid);
        console.log("Provisional Income:", provisionalIncome);

        if (filingStatusSelect.value === "married-filing-jointly") {
            ssTaxableAmount = getTaxableAmountMFJ(ssIncome, provisionalIncome);
            console.log("Married Filing Jointly, SS Taxable Amount = ", ssTaxableAmount);
        }
        else {
            ssTaxableAmount = getTaxableAmountSingle(ssIncome, provisionalIncome);
            console.log("Single Filer, SS Taxable Amount = ", ssTaxableAmount);
        }

        const totalTaxableAmount = ssTaxableAmount + otherOrdinaryIncome + mid;
        console.log("Total Taxable Amount = ", totalTaxableAmount);

        if (totalTaxableAmount > targetTaxableIncome) {
            console.log("Total Taxable Amount is Above Target Income");
            high = mid - 1
            console.log("Set new high to ", high);
        }
        else {
            result = mid;
            low = mid + 1;
            console.log("We have our result of ", result);
        }
    }

    // Dynamically add text to the div
    // resultDiv.textContent = `Total Income: $${total.toLocaleString()}`;
});

function getProvisionalIncome(ssIncome, taxableIncome) {
    let provisionalIncome = taxableIncome + (0.5 * ssIncome);
    return provisionalIncome;
}

function getTaxableAmount(ssIncome, provisionalIncome, lowerBound, upperBound) {
    let taxableAmount = 0;

    console.log(`\tgetTaxableAmount: provisionalIncome = ${provisionalIncome}, lowerBound = ${lowerBound}, upperBound = ${upperBound}`);


    if (provisionalIncome <= lowerBound) {
        console.log("\tProvisional Income below Lower Bound, set Taxable Amount to 0");
        taxableAmount = 0;
    }
    else if (provisionalIncome <= upperBound) {
        console.log("\tProvisional Income between Lower Bound and Upper Bound");
        taxableAmount = .5 * (provisionalIncome - lowerBound);
        console.log("\tTaxable Amount first Calculation = ", taxableAmount);
        if (taxableAmount > (ssIncome * .5)) {
            taxableAmount = ssIncome * .5;
            console.log("\tTaxable Amount Greater Than 50% of Provisional Income, set to 50% of SS Income: ", taxableAmount);
        }
    }
    else {
        console.log("\tProvisional Income Above Upper Bound");
        let firstTierMax = (upperBound - lowerBound) * .5;
        console.log("\tDefault 50% Value is ", firstTierMax);
        taxableAmount = firstTierMax + (provisionalIncome - upperBound) * .85;
        console.log("\tTaxable Amount first Calculation = ", taxableAmount);
        if (taxableAmount > (ssIncome * .85)) {
            taxableAmount = ssIncome * .85;
            console.log("\tTaxable Amount Greater Than 85% of Provisional Income, set to 85% of SS Income: ", taxableAmount);
        }
    }
    console.log("\treturn ", taxableAmount);
    return taxableAmount;
}

function getTaxableAmountMFJ(ssIncome, provisionalIncome) {
    return getTaxableAmount(ssIncome, provisionalIncome, 32000, 44000);
}

function getTaxableAmountSingle(ssIncome, provisionalIncome) {
    return getTaxableAmount(ssIncome, provisionalIncome, 25000, 34000);
}
