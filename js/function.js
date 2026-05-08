// ===================== UTILITY FUNCTIONS =====================

function formatZero(input, slice) {
  let binaryString = input.toString();
  let formattedArrayHtml = [];
  let formattedArray = [];
  let groupSize = slice;
  while (binaryString.length % groupSize !== 0) {
    binaryString = "0" + binaryString;
  }
  for (let i = 0; i < binaryString.length; i += groupSize) {
    let group = binaryString.slice(i, i + groupSize);
    formattedArrayHtml.push(...group.split(""));
    formattedArray.push(...group.split(""));
    if (i + groupSize < binaryString.length) {
      formattedArrayHtml.push("&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;");
      formattedArray.push("");
    }
  }
  const newformattedHtml = formattedArrayHtml.map((e) =>
    e == "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"
      ? e
      : `<span class="g-s">${e}</span>`
  );
  return { newformattedHtml, formattedArray };
}

// Pad RIGHT (for fractional binary grouping)
function formatZeroRight(input, slice) {
  let binaryString = input.toString();
  let formattedArrayHtml = [];
  let formattedArray = [];
  let groupSize = slice;
  while (binaryString.length % groupSize !== 0) {
    binaryString = binaryString + "0";
  }
  for (let i = 0; i < binaryString.length; i += groupSize) {
    let group = binaryString.slice(i, i + groupSize);
    formattedArrayHtml.push(...group.split(""));
    formattedArray.push(...group.split(""));
    if (i + groupSize < binaryString.length) {
      formattedArrayHtml.push("&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;");
      formattedArray.push("");
    }
  }
  const newformattedHtml = formattedArrayHtml.map((e) =>
    e == "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"
      ? e
      : `<span class="g-s">${e}</span>`
  );
  return { newformattedHtml, formattedArray };
}

function formateNumsSpace(array) {
  const spanSpace = "<span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>";
  const hexToDecimal = { A: 10, B: 11, C: 12, D: 13, E: 14, F: 15 };
  const numsDecimalfillSpace = array
    .map((e) => `<span>${e}</span>${spanSpace}`)
    .join("")
    .slice(0, -spanSpace.length)
    .trim();
  const numsDecimalfill = array
    .map((e) => {
      const decimalValue = hexToDecimal[e] !== undefined ? hexToDecimal[e] : e;
      return `<span>${decimalValue}</span>${spanSpace}`;
    })
    .join("")
    .slice(0, -spanSpace.length)
    .trim();
  return { numsDecimalfill, numsDecimalfillSpace };
}

// ---- NEW FRACTION HELPERS ----

// Filter input allowing one '.' among valid digits
function filterWithDot(value, isValid) {
  let hasDot = false;
  return value.split("").filter((e) => {
    if (e === ".") {
      if (!hasDot) { hasDot = true; return true; }
      return false;
    }
    return isValid(e);
  });
}

// Split chars array on '.' → { intChars, fracChars, hasFrac }
function splitOnDot(chars) {
  const dotIdx = chars.indexOf(".");
  if (dotIdx < 0) return { intChars: [...chars], fracChars: [], hasFrac: false };
  return { intChars: chars.slice(0, dotIdx), fracChars: chars.slice(dotIdx + 1), hasFrac: true };
}

// Convert binary fraction string → decimal fraction (with steps)
function binFracToDecFrac(fracStr) {
  let result = 0;
  let steps = [];
  for (let i = 0; i < fracStr.length; i++) {
    const bit = parseInt(fracStr[i]);
    const val = bit * Math.pow(2, -(i + 1));
    result += val;
    steps.push({ bit, power: i + 1, val });
  }
  return { result, steps };
}

// Convert octal fraction string → decimal fraction (with steps)
function octFracToDecFrac(fracStr) {
  let result = 0;
  let steps = [];
  for (let i = 0; i < fracStr.length; i++) {
    const digit = parseInt(fracStr[i]);
    const val = digit * Math.pow(8, -(i + 1));
    result += val;
    steps.push({ digit, power: i + 1, val });
  }
  return { result, steps };
}

// Convert hex fraction string → decimal fraction (with steps)
function hexFracToDecFrac(fracStr) {
  let result = 0;
  let steps = [];
  for (let i = 0; i < fracStr.length; i++) {
    const digit = parseInt(fracStr[i], 16);
    const val = digit * Math.pow(16, -(i + 1));
    result += val;
    steps.push({ char: fracStr[i].toUpperCase(), digit, power: i + 1, val });
  }
  return { result, steps };
}

// decimal fraction → binary fraction string (with steps)
function decFracToBinStr(frac, maxDigits = 10) {
  let result = "";
  let steps = [];
  let f = frac;
  for (let i = 0; i < maxDigits && f > 1e-10; i++) {
    f *= 2;
    const bit = Math.floor(f);
    result += bit;
    steps.push({ mult: f.toFixed(4), bit, remaining: (f - bit).toFixed(4) });
    f -= bit;
  }
  return { result, steps };
}

// decimal fraction → octal fraction string (with steps)
function decFracToOctStr(frac, maxDigits = 10) {
  let result = "";
  let steps = [];
  let f = frac;
  for (let i = 0; i < maxDigits && f > 1e-10; i++) {
    f *= 8;
    const digit = Math.floor(f);
    result += digit;
    steps.push({ mult: f.toFixed(4), digit, remaining: (f - digit).toFixed(4) });
    f -= digit;
  }
  return { result, steps };
}

// decimal fraction → hex fraction string (with steps)
function decFracToHexStr(frac, maxDigits = 10) {
  let result = "";
  let steps = [];
  let f = frac;
  for (let i = 0; i < maxDigits && f > 1e-10; i++) {
    f *= 16;
    const digit = Math.floor(f);
    const digitChar = digit >= 10 ? String.fromCharCode(55 + digit) : digit.toString();
    result += digitChar;
    steps.push({ mult: f.toFixed(4), digit, digitChar, remaining: (f - digit).toFixed(4) });
    f -= digit;
  }
  return { result, steps };
}

// Convert integer n to fixed-width binary string
function toFixedBin(n, width) {
  let b = parseInt(n, 10).toString(2);
  while (b.length < width) b = "0" + b;
  return b;
}

// Build colored display for a number string (digits + optional dot)
function colorDigits(str, zeroClass = "zero-c", oneClass = "one-c") {
  return str.split("").map((e) =>
    e === "." ? `<span>.</span>` :
    e === "0" ? `<span class="${zeroClass}">${e}</span>` :
    `<span class="${oneClass}">${e}</span>`
  ).join("");
}

// Build frac table for decimal-to-base conversions
function buildFracTable(steps, multHeader, digitHeader) {
  let t = `<table><tr><th>Step</th><th>${multHeader}</th><th>${digitHeader}</th><th>Remaining</th></tr>`;
  steps.forEach((s, i) => {
    const d = s.digitChar !== undefined ? `${s.digit} (${s.digitChar})` : s.digit !== undefined ? s.digit : s.bit;
    t += `<tr><td>${i + 1}</td><td>${s.mult}</td><td>${d}</td><td>${s.remaining}</td></tr>`;
  });
  t += "</table>";
  return t;
}

// ===================== DECIMAL TO BINARY =====================

const input1 = document.getElementById("input");
const result = document.getElementById("result");

function extractBinary(n) {
  const binArrayColor = [];
  const binArray = [];
  const remData = [];
  const quoData = [];
  const divData = [];
  const dataCount = [];
  if (n == 0) {
    binArrayColor.push(0); binArray.push(0);
    divData.push(0); remData.push(0); quoData.push(0);
  } else {
    while (n > 0) {
      let rem = n % 2;
      binArrayColor.push(rem == 0
        ? `<span class="zero-c">${rem}</span>`
        : `<span class="one-c">${rem}</span>`);
      binArray.push(rem); remData.push(rem); quoData.push(n); divData.push(2);
      n = Math.floor(n / 2);
    }
  }
  const binArrayReversed = binArray.reverse().join("");
  const binArrayColorReversed = binArrayColor.reverse().join("");
  divData.pop(); remData.pop();
  divData.filter((e, i) => dataCount.push(i + 1 + "."));
  divData.push(""); remData.push(""); dataCount.push("");
  return { binArrayReversed, binArrayColorReversed, divData, quoData, remData, dataCount };
}

function decimalToBinary() {
  const value = input1.value.trim();
  const numValue = parseFloat(value);
  if (value.length > 0 && !isNaN(numValue)) {
    const intPart = Math.floor(numValue);
    const fracPart = numValue - intPart;
    const { binArrayReversed, binArrayColorReversed, divData, quoData, remData, dataCount } = extractBinary(intPart);
    const remDataReverse = [...remData].map((e) => e + " ").reverse().join("");
    let fracBinary = "", fracBinaryColor = "";
    let fracValue = fracPart, fracSteps = [];
    if (fracValue > 0) {
      const { result, steps } = decFracToBinStr(fracValue);
      fracBinary = result;
      fracSteps = steps;
      result.split("").forEach(b =>
        fracBinaryColor += b === "0"
          ? `<span class="zero-c">0</span>`
          : `<span class="one-c">1</span>`
      );
    }
    const fullBinary = fracBinary.length > 0 ? binArrayReversed + "." + fracBinary : binArrayReversed;
    const fullBinaryColor = fracBinaryColor.length > 0 ? binArrayColorReversed + "<span>.</span>" + fracBinaryColor : binArrayColorReversed;
    let tableContent = "<table><tr><th>Step</th><th>Divisor</th><th>Quotient</th><th>Remainder</th></tr>";
    for (let i = 0; i < remData.length; i++) {
      tableContent += `<tr><td>${dataCount[i]}</td><td>${divData[i]}</td><td>${quoData[i]}</td><td>${remData[i]}</td></tr>`;
    }
    tableContent += "</table>";
    let fracTableContent = fracSteps.length > 0 ? buildFracTable(fracSteps, "Fraction × 2", "Integer Bit") : "";
    let filteredContent = "";
    if (intPart >= 2 || fracSteps.length > 0) {
      filteredContent = `${tableContent}<p class="show-num">Integer part: last quotient <b>1</b> followed by remainders bottom to top <b>${remDataReverse}</b></p>`;
      if (fracTableContent) filteredContent += `<p class="show-num">Fractional part — multiply by 2, take integer bit:</p>${fracTableContent}`;
    } else {
      filteredContent = `<p class="message">No Need to Conversion Steps</p>`;
    }
    result.innerHTML = `
      <div class="numbers">${fullBinaryColor}</div>
      <div class="table-container">
        <p class="head">Decimal Number:</p>
        <div class="number">${numValue}</div>
        <p class="head pad">In Binary Conversion:</p>
        <div class="number">${fullBinary}</div>
      </div>
      <div class="table-container">
        <p class="head">Conversion in base:</p>
        <div class="base"><p>(${numValue})<sub>10</sub> = (${fullBinary})<sub>2</sub></p></div>
      </div>
      <div class="table-container">
        <p class="head">Conversion Steps:</p>
        ${filteredContent}
      </div>`;
  } else {
    result.innerHTML = "";
  }
}
input1.addEventListener("input", decimalToBinary);

// ===================== BINARY TO DECIMAL =====================

const input2 = document.getElementById("input2");
const result2 = document.getElementById("result2");

function extractDecimal(nums) {
  let deciNum = 0;
  const calData = [];
  for (let i = nums.length - 1; i >= 0; i--) {
    const val = parseInt(nums[nums.length - 1 - i], 2) * Math.pow(2, i);
    deciNum += val;
    calData.push(val);
  }
  const coloredDeciNum = [];
  [deciNum].join("").split("").forEach((e) => {
    coloredDeciNum.push(e == "0"
      ? `<span class="zero-c">${e}</span>`
      : `<span class="one-c">${e}</span>`);
  });
  return { deciNum, coloredDeciNum, calData };
}

function binaryToDecimal() {
  const value = input2.value;
  const filtered = filterWithDot(value, (e) => e === "0" || e === "1");
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);

  // Remove leading zeros from integer part
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();

  input2.value = hasFrac
    ? [...intChars, ".", ...fracChars].join("")
    : intChars.join("");

  if (value.length === 0) { result2.innerHTML = ""; return; }

  const nums = intChars;
  const fracNums = fracChars;

  // Validate
  const allValid = [...nums, ...fracNums].every(e => e === "0" || e === "1");
  if (!allValid || (nums.length === 0 && fracNums.length === 0)) {
    result2.innerHTML = `<div class="table-container"><p class="message">Enter combination of 0 and 1 only:</p></div>`;
    return;
  }

  const intNums = nums.length > 0 ? nums : ["0"];
  const data = extractDecimal(intNums);
  const intDecimal = data.deciNum;
  const calData = data.calData;

  let fracDecimal = 0, fracSteps = [];
  if (fracNums.length > 0) {
    const fr = binFracToDecFrac(fracNums);
    fracDecimal = fr.result;
    fracSteps = fr.steps;
  }

  const totalDecimal = parseFloat((intDecimal + fracDecimal).toPrecision(10));
  const displayDecimal = totalDecimal.toString();
  const fullBinaryDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const coloredDecimalResult = displayDecimal.split("").map((e) =>
    e === "." ? `<span>.</span>` :
    e === "0" ? `<span class="zero-c">${e}</span>` :
    `<span class="one-c">${e}</span>`
  );

  // Build steps table
  const numsReversed = intNums.slice().reverse();
  let tableContent = "<table><tr><th>Step</th><th>Conversion</th><th>Power</th></tr>";
  for (let i = numsReversed.length - 1; i >= 0; i--) {
    tableContent += `<tr><td>${numsReversed.length - i}.</td><td><span>${numsReversed[i]}</span> × <span>2<sup>${i}</sup></span></td><td>${i}</td></tr>`;
  }
  if (fracNums.length > 0) {
    for (let i = 0; i < fracNums.length; i++) {
      tableContent += `<tr><td>${numsReversed.length + i + 1}.</td><td><span>${fracNums[i]}</span> × <span>2<sup>-${i+1}</sup></span></td><td>-${i+1}</td></tr>`;
    }
  }
  tableContent += "</table>";

  // Para content
  let paraContent = `<div class="solve"><p class="num">${fullBinaryDisplay}</p><div class="cal-con"><p class="cal">`;
  for (let i = numsReversed.length - 1; i >= 0; i--) {
    paraContent += `<span class="n">${numsReversed[i]}</span> × <span>2<sup>${i}</sup></span>`;
    if (i !== 0 || fracNums.length > 0) paraContent += " + ";
  }
  for (let i = 0; i < fracNums.length; i++) {
    paraContent += `<span class="n">${fracNums[i]}</span> × <span>2<sup>-${i+1}</sup></span>`;
    if (i !== fracNums.length - 1) paraContent += " + ";
  }
  paraContent += `<p class="cal-2">`;
  const allVals = [...calData, ...fracSteps.map(s => s.val)];
  allVals.forEach((v, j) => {
    paraContent += `<span>${v}</span>`;
    if (j !== allVals.length - 1) paraContent += " + ";
  });
  paraContent += `</p><p class="cal-2">${displayDecimal}</p>
    <p class="cal-3">(${fullBinaryDisplay})<sub>2</sub> = (${displayDecimal})<sub>10</sub></p></div></div>`;

  let filteredContent = "";
  if (fullBinaryDisplay.length > 1) {
    filteredContent = `${tableContent}<p class="head pad">Solution:</p>${paraContent}`;
  } else {
    filteredContent = `<p class="message">No Need To Conversion Steps</p>`;
  }

  result2.innerHTML = `
    <p class="numbers">${coloredDecimalResult.join("")}</p>
    <div class="table-container">
      <p class="head">Binary Number:</p>
      <div class="number">${fullBinaryDisplay}</div>
      <p class="head pad">In Decimal Conversion:</p>
      <div class="number">${displayDecimal}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullBinaryDisplay})<sub>2</sub> = (${displayDecimal})<sub>10</sub></p></div>
    </div>
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input2.addEventListener("input", binaryToDecimal);

// ===================== DECIMAL TO OCTAL =====================

const input3 = document.getElementById("input3");
const result3 = document.getElementById("result3");

function extractOcta(n) {
  const octArrayColor = [], octArray = [], remData = [], quoData = [], divData = [], dataCount = [];
  if (n == 0) {
    octArrayColor.push(0); octArray.push(0); divData.push(0); remData.push(0); quoData.push(0);
  } else {
    while (n > 0) {
      let rem = n % 8;
      octArrayColor.push(rem == 0
        ? `<span class="zero-c">${rem}</span>`
        : `<span class="one-c">${rem}</span>`);
      octArray.push(rem); remData.push(rem); quoData.push(n); divData.push(8);
      n = Math.floor(n / 8);
    }
  }
  const octArrayReversed = octArray.reverse().join("");
  const octArrayColorReversed = octArrayColor.reverse().join("");
  divData.pop(); remData.pop();
  divData.filter((e, i) => dataCount.push(i + 1 + "."));
  divData.push(""); remData.push(""); dataCount.push("");
  return { octArrayReversed, octArrayColorReversed, divData, quoData, remData, dataCount };
}

function decimalToOcta() {
  const value = input3.value.trim();
  const numValue = parseFloat(value);
  if (value.length > 0 && !isNaN(numValue)) {
    const intPart = Math.floor(numValue);
    const fracPart = numValue - intPart;
    const { octArrayReversed, octArrayColorReversed, divData, quoData, remData, dataCount } = extractOcta(intPart);
    const remDataReverse = [...remData].map((e) => e + " ").reverse().join("");
    let fracOctal = "", fracOctalColor = "", fracValue = fracPart, fracSteps = [];
    if (fracValue > 0) {
      const { result, steps } = decFracToOctStr(fracValue);
      fracOctal = result; fracSteps = steps;
      result.split("").forEach(d =>
        fracOctalColor += d === "0"
          ? `<span class="zero-c">0</span>`
          : `<span class="one-c">${d}</span>`
      );
    }
    const fullOctal = fracOctal.length > 0 ? octArrayReversed + "." + fracOctal : octArrayReversed;
    const fullOctalColor = fracOctalColor.length > 0 ? octArrayColorReversed + "<span>.</span>" + fracOctalColor : octArrayColorReversed;
    let tableContent = "<table><tr><th>Step</th><th>Divisor</th><th>Quotient</th><th>Remainder</th></tr>";
    for (let i = 0; i < remData.length; i++) {
      tableContent += `<tr><td>${dataCount[i]}</td><td>${divData[i]}</td><td>${quoData[i]}</td><td>${remData[i]}</td></tr>`;
    }
    tableContent += "</table>";
    let fracTableContent = fracSteps.length > 0 ? buildFracTable(fracSteps, "Fraction × 8", "Integer Digit") : "";
    let filteredContent = "";
    if (intPart > 7 || fracSteps.length > 0) {
      filteredContent = `${tableContent}<p class="show-num">Integer part: last quotient <b>1</b> and remainder <b>${remDataReverse}</b></p>`;
      if (fracTableContent) filteredContent += `<p class="show-num">Fractional part — multiply by 8, take integer digit:</p>${fracTableContent}`;
    } else {
      filteredContent = `<p class="message">No Need to Conversion Steps</p>`;
    }
    result3.innerHTML = `
      <div class="numbers">${fullOctalColor}</div>
      <div class="table-container">
        <p class="head">Decimal Number:</p>
        <div class="number">${numValue}</div>
        <p class="head pad">In Octal Conversion:</p>
        <div class="number">${fullOctal}</div>
      </div>
      <div class="table-container">
        <p class="head">Conversion in base:</p>
        <div class="base"><p>(${numValue})<sub>10</sub> = (${fullOctal})<sub>8</sub></p></div>
      </div>
      <div class="table-container">
        <p class="head">Conversion Steps:</p>
        ${filteredContent}
      </div>`;
  } else {
    result3.innerHTML = "";
  }
}
input3.addEventListener("input", decimalToOcta);

// ===================== OCTAL TO DECIMAL =====================

const input5 = document.getElementById("input5");
const result5 = document.getElementById("result5");

function extractOctaDecimal(nums) {
  let deciNum = 0;
  let calData = [];
  for (let i = nums.length - 1; i >= 0; i--) {
    const val = parseInt(nums[nums.length - 1 - i], 8) * Math.pow(8, i);
    deciNum += val;
    calData.push(val);
  }
  const coloredDeciNum = [];
  [deciNum].join("").split("").forEach((e) => {
    coloredDeciNum.push(e == "0"
      ? `<span class="zero-c">${e}</span>`
      : `<span class="one-c">${e}</span>`);
  });
  return { deciNum, coloredDeciNum, calData };
}

function octaToDecimal() {
  const value = input5.value;
  const filtered = filterWithDot(value, (e) => e >= "0" && e <= "7");
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();
  input5.value = hasFrac ? [...intChars, ".", ...fracChars].join("") : intChars.join("");

  if (value.length === 0) { result5.innerHTML = ""; return; }
  const nums = intChars;
  const fracNums = fracChars;
  const allValid = [...nums, ...fracNums].every(e => e >= "0" && e <= "7");
  if (!allValid || (nums.length === 0 && fracNums.length === 0)) {
    result5.innerHTML = `<div class="table-container"><p class="message">Enter octal digits (0-7) only:</p></div>`;
    return;
  }

  const intNums = nums.length > 0 ? nums : ["0"];
  const data = extractOctaDecimal(intNums);
  const intDecimal = data.deciNum;
  const calData = data.calData;

  let fracDecimal = 0, fracSteps = [];
  if (fracNums.length > 0) {
    const fr = octFracToDecFrac(fracNums);
    fracDecimal = fr.result;
    fracSteps = fr.steps;
  }

  const totalDecimal = parseFloat((intDecimal + fracDecimal).toPrecision(10));
  const displayDecimal = totalDecimal.toString();
  const fullOctalDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const coloredDecimalResult = displayDecimal.split("").map((e) =>
    e === "." ? `<span>.</span>` :
    e === "0" ? `<span class="zero-c">${e}</span>` :
    `<span class="one-c">${e}</span>`
  );

  const numsReversed = intNums.slice().reverse();
  let tableContent = "<table><tr><th>Step</th><th>Conversion</th><th>Power</th></tr>";
  for (let i = numsReversed.length - 1; i >= 0; i--) {
    tableContent += `<tr><td>${numsReversed.length - i}.</td><td><span>${numsReversed[i]}</span> × <span>8<sup>${i}</sup></span></td><td>${i}</td></tr>`;
  }
  for (let i = 0; i < fracNums.length; i++) {
    tableContent += `<tr><td>${numsReversed.length + i + 1}.</td><td><span>${fracNums[i]}</span> × <span>8<sup>-${i+1}</sup></span></td><td>-${i+1}</td></tr>`;
  }
  tableContent += "</table>";

  let paraContent = `<div class="solve"><p class="num">${fullOctalDisplay}</p><div class="cal-con"><p class="cal">`;
  for (let i = numsReversed.length - 1; i >= 0; i--) {
    paraContent += `<span class="n">${numsReversed[i]}</span> × <span>8<sup>${i}</sup></span>`;
    if (i !== 0 || fracNums.length > 0) paraContent += " + ";
  }
  for (let i = 0; i < fracNums.length; i++) {
    paraContent += `<span class="n">${fracNums[i]}</span> × <span>8<sup>-${i+1}</sup></span>`;
    if (i !== fracNums.length - 1) paraContent += " + ";
  }
  paraContent += `<p class="cal-2">`;
  const allVals = [...calData, ...fracSteps.map(s => s.val)];
  allVals.forEach((v, j) => { paraContent += `<span>${v}</span>`; if (j !== allVals.length - 1) paraContent += " + "; });
  paraContent += ` = &nbsp;<span>${displayDecimal}</span></p>
    <p class="cal-3">(${fullOctalDisplay})<sub>8</sub> = (${displayDecimal})<sub>10</sub></p></div></div>`;

  let filteredContent = "";
  if (fullOctalDisplay.length > 1) {
    filteredContent = `${tableContent}<p class="head pad">Solution:</p>${paraContent}`;
  } else {
    filteredContent = `<p class="message">No Need To Conversion Steps</p>`;
  }

  result5.innerHTML = `
    <p class="numbers">${coloredDecimalResult.join("")}</p>
    <div class="table-container">
      <p class="head">Octal Digit:</p>
      <div class="number">${fullOctalDisplay}</div>
      <p class="head pad">In Decimal Conversion:</p>
      <div class="number">${displayDecimal}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullOctalDisplay})<sub>8</sub> = (${displayDecimal})<sub>10</sub></p></div>
    </div>
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input5.addEventListener("input", octaToDecimal);

// ===================== DECIMAL TO HEXADECIMAL =====================

const input6 = document.getElementById("input6");
const result6 = document.getElementById("result6");

function extractHexa(n) {
  const hexArrayColor = [], hexArray = [], remData = [], quoData = [], divData = [], dataCount = [];
  if (n == 0) {
    hexArrayColor.push(0); hexArray.push(0); divData.push(0); remData.push(0); quoData.push(0);
  } else {
    while (n > 0) {
      let rem = n % 16;
      if (rem < 10) {
        hexArrayColor.push(`<span class="one-c">${rem}</span>`);
        hexArray.push(rem);
      } else {
        let hexChar = String.fromCharCode(55 + rem);
        hexArrayColor.push(`<span class="zero-c">${hexChar}</span>`);
        hexArray.push(hexChar);
      }
      remData.push(rem); quoData.push(n); divData.push(16);
      n = Math.floor(n / 16);
    }
  }
  const hexArrayReversed = hexArray.reverse().join("");
  const hexArrayColorReversed = hexArrayColor.reverse().join("");
  divData.pop(); remData.pop();
  divData.filter((e, i) => dataCount.push(i + 1 + "."));
  divData.push(""); remData.push(""); dataCount.push("");
  return { hexArrayReversed, hexArrayColorReversed, divData, quoData, remData, dataCount };
}

function decimalToHexa() {
  const value = input6.value.trim();
  const numValue = parseFloat(value);
  if (value.length > 0 && !isNaN(numValue)) {
    const intPart = Math.floor(numValue);
    const fracPart = numValue - intPart;
    const { hexArrayReversed, hexArrayColorReversed, divData, quoData, remData, dataCount } = extractHexa(intPart);
    let fracHex = "", fracHexColor = "", fracValue = fracPart, fracSteps = [];
    if (fracValue > 0) {
      const { result, steps } = decFracToHexStr(fracValue);
      fracHex = result; fracSteps = steps;
      result.split("").forEach(d => {
        const isAlpha = isNaN(parseInt(d));
        fracHexColor += isAlpha
          ? `<span class="zero-c">${d}</span>`
          : `<span class="one-c">${d}</span>`;
      });
    }
    const fullHexa = fracHex.length > 0 ? hexArrayReversed + "." + fracHex : hexArrayReversed;
    const fullHexaColor = fracHexColor.length > 0 ? hexArrayColorReversed + "<span>.</span>" + fracHexColor : hexArrayColorReversed;
    if (value == 0) input6.value = "0"; else input6.value = numValue;

    let tableContent = "<table><tr><th>Step</th><th>Divisor</th><th>Quotient</th><th>Remainder</th></tr>";
    for (let i = 0; i < remData.length; i++) {
      tableContent += `<tr><td>${dataCount[i]}</td><td>${divData[i]}</td><td>${quoData[i]}</td><td>${remData[i]}</td></tr>`;
    }
    tableContent += "</table>";
    let fracTableContent = fracSteps.length > 0 ? buildFracTable(fracSteps, "Fraction × 16", "Integer Digit") : "";

    const showHexWithNum = [];
    const remDataCopy = [...remData].reverse();
    remDataCopy.shift();
    let chartContent = "";
    let flag = false;
    remDataCopy.forEach((e) => {
      if ([10, 11, 12, 13, 14, 15].includes(e)) {
        flag = true;
        chartContent = `<div class="table-container"><p class="head">Chart:</p><table>
          <tr><th>Decimal</th><th>In Hexadecimal</th></tr>
          <tr><td>10</td><td>A</td></tr><tr><td>11</td><td>B</td></tr>
          <tr><td>12</td><td>C</td></tr><tr><td>13</td><td>D</td></tr>
          <tr><td>14</td><td>E</td></tr><tr><td>15</td><td>F</td></tr>
          </table></div>`;
        const chars = ["","A","B","C","D","E","F"];
        const label = e >= 10 ? `${e}=${chars[e-9]}` : e;
        showHexWithNum.push(`&nbsp;<span class="rem-no">${label}</span>&nbsp;`);
      } else {
        showHexWithNum.push(`&nbsp;<span class="rem-no-1">${e}</span>&nbsp;`);
      }
    });
    if (flag) showHexWithNum.push(" follow chart value mentioned above");

    let filteredContent = "";
    if (intPart > 15 || fracSteps.length > 0) {
      filteredContent = `${tableContent}<p class="show-num">Integer part: last quotient <b>1</b> and remainder ${showHexWithNum.join("")}: <span class="s-n">${hexArrayReversed}</span></p>`;
      if (fracTableContent) filteredContent += `<p class="show-num">Fractional part — multiply by 16, take integer digit:</p>${fracTableContent}`;
    } else {
      filteredContent = `<p class="message">No Need to Conversion Steps</p>`;
    }
    result6.innerHTML = `
      <div class="numbers">${fullHexaColor}</div>
      <div class="table-container">
        <p class="head">Decimal Number:</p>
        <div class="number">${numValue}</div>
        <p class="head pad">In Hexadecimal Conversion:</p>
        <div class="number">${fullHexa}</div>
      </div>
      ${chartContent}
      <div class="table-container">
        <p class="head">Conversion in base:</p>
        <div class="base"><p>(${numValue})<sub>10</sub> = (${fullHexa})<sub>16</sub></p></div>
      </div>
      <div class="table-container">
        <p class="head">Conversion Steps:</p>
        ${filteredContent}
      </div>`;
  } else {
    result6.innerHTML = "";
  }
}
input6.addEventListener("input", decimalToHexa);

// ===================== HEXADECIMAL TO DECIMAL =====================

const input7 = document.getElementById("input7");
const result7 = document.getElementById("result7");

function extractHexaDecimal(nums) {
  let deciNum = 0;
  const calData = [];
  for (let i = nums.length - 1; i >= 0; i--) {
    const val = parseInt(nums[nums.length - 1 - i], 16) * Math.pow(16, i);
    deciNum += val;
    calData.push(val);
  }
  let coloredDeciNum = [];
  [deciNum].join("").split("").forEach((e) => {
    coloredDeciNum.push(e == "0"
      ? `<span class="zero-c">${e}</span>`
      : `<span class="one-c">${e}</span>`);
  });
  return { deciNum, coloredDeciNum, calData };
}

function HexaToDecimal() {
  const value = input7.value;
  const filtered = filterWithDot(value.toUpperCase(), (e) => /[0-9A-F]/.test(e));
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();
  input7.value = hasFrac ? [...intChars, ".", ...fracChars].join("") : intChars.join("");

  if (value.length === 0) { result7.innerHTML = ""; return; }
  const nums = intChars;
  const fracNums = fracChars;
  if (nums.length === 0 && fracNums.length === 0) { result7.innerHTML = ""; return; }

  const intNums = nums.length > 0 ? nums : ["0"];
  const data = extractHexaDecimal(intNums);
  const intDecimal = data.deciNum;
  const calData = data.calData;

  let fracDecimal = 0, fracSteps = [];
  if (fracNums.length > 0) {
    const fr = hexFracToDecFrac(fracNums);
    fracDecimal = fr.result;
    fracSteps = fr.steps;
  }

  const totalDecimal = parseFloat((intDecimal + fracDecimal).toPrecision(10));
  const displayDecimal = totalDecimal.toString();
  const fullHexDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const coloredDecimalResult = displayDecimal.split("").map((e) =>
    e === "." ? `<span>.</span>` :
    e === "0" ? `<span class="zero-c">${e}</span>` :
    `<span class="one-c">${e}</span>`
  );

  let chartContent = "";
  const numsDecVals = intNums.map(e => parseInt(e, 16));
  numsDecVals.forEach(e => {
    if ([10,11,12,13,14,15].includes(e)) {
      chartContent = `<div class="table-container"><p class="head">Chart:</p><table>
        <tr><th>Hexadecimal</th><th>In Decimal</th></tr>
        <tr><td>A</td><td>10</td></tr><tr><td>B</td><td>11</td></tr>
        <tr><td>C</td><td>12</td></tr><tr><td>D</td><td>13</td></tr>
        <tr><td>E</td><td>14</td></tr><tr><td>F</td><td>15</td></tr>
        </table></div>`;
    }
  });

  const numsReversed = intNums.map(e => parseInt(e, 16)).reverse();
  let tableContent = "<table><tr><th>Step</th><th>Conversion</th><th>Power</th></tr>";
  for (let i = numsReversed.length - 1; i >= 0; i--) {
    tableContent += `<tr><td>${numsReversed.length - i}.</td><td><span>${numsReversed[i]}</span> × <span>16<sup>${i}</sup></span></td><td>${i}</td></tr>`;
  }
  for (let i = 0; i < fracNums.length; i++) {
    const d = parseInt(fracNums[i], 16);
    tableContent += `<tr><td>${numsReversed.length + i + 1}.</td><td><span>${d}</span> × <span>16<sup>-${i+1}</sup></span></td><td>-${i+1}</td></tr>`;
  }
  tableContent += "</table>";

  let paraContent = `<div class="solve"><p class="num">${fullHexDisplay}</p><div class="cal-con"><p class="cal">`;
  for (let i = numsReversed.length - 1; i >= 0; i--) {
    paraContent += `<span class="n">${numsReversed[i]}</span> × <span>16<sup>${i}</sup></span>`;
    if (i !== 0 || fracNums.length > 0) paraContent += " + ";
  }
  for (let i = 0; i < fracNums.length; i++) {
    const d = parseInt(fracNums[i], 16);
    paraContent += `<span class="n">${d}</span> × <span>16<sup>-${i+1}</sup></span>`;
    if (i !== fracNums.length - 1) paraContent += " + ";
  }
  paraContent += `<p class="cal-2">`;
  const allVals = [...calData, ...fracSteps.map(s => s.val)];
  allVals.forEach((v, j) => { paraContent += `<span>${v}</span>`; if (j !== allVals.length - 1) paraContent += " + "; });
  paraContent += `</p><p class="cal-2"><b>${displayDecimal}</b></p>
    <p class="cal-3">(${fullHexDisplay})<sub>16</sub> = (${displayDecimal})<sub>10</sub></p></div></div>`;

  let filteredContent = "";
  if (fullHexDisplay.length > 1) {
    filteredContent = `${tableContent}<p class="head pad">Solution:</p>${paraContent}`;
  } else {
    filteredContent = `<p class="message">No Need To Conversion Steps</p>`;
  }

  result7.innerHTML = `
    <p class="numbers">${coloredDecimalResult.join("")}</p>
    <div class="table-container">
      <p class="head">Hexadecimal:</p>
      <div class="number">${fullHexDisplay}</div>
      <p class="head pad">In Decimal Conversion:</p>
      <div class="number">${displayDecimal}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullHexDisplay})<sub>16</sub> = (${displayDecimal})<sub>10</sub></p></div>
    </div>
    ${chartContent}
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input7.addEventListener("input", HexaToDecimal);

// ===================== OCTAL TO HEXADECIMAL =====================

const input8 = document.getElementById("input8");
const result8 = document.getElementById("result8");

function extractOctaToHexa(nums) {
  const decimalValue = extractOctaDecimal(nums).deciNum;
  const coloredHexValue = extractHexa(decimalValue).hexArrayColorReversed;
  const hexValue = extractHexa(decimalValue).hexArrayReversed;
  return { coloredHexValue, hexValue };
}

function octaToHexa() {
  const value = input8.value;
  const filtered = filterWithDot(value, (e) => e >= "0" && e <= "7");
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();
  input8.value = hasFrac ? [...intChars, ".", ...fracChars].join("") : intChars.join("");

  if (value.length === 0) { result8.innerHTML = ""; return; }
  const nums = intChars;
  const fracNums = fracChars;
  if (nums.length === 0 && fracNums.length === 0) { result8.innerHTML = ""; return; }

  // Integer part
  const { coloredHexValue, hexValue } = extractOctaToHexa(nums.length > 0 ? nums : ["0"]);

  // Fractional part: oct frac → dec frac → hex frac
  let fracHex = "", fracHexColor = "";
  let fracSteps = [];
  if (fracNums.length > 0) {
    const decFrac = octFracToDecFrac(fracNums).result;
    const { result, steps } = decFracToHexStr(decFrac);
    fracHex = result; fracSteps = steps;
    result.split("").forEach(d => {
      fracHexColor += isNaN(parseInt(d))
        ? `<span class="zero-c">${d}</span>`
        : `<span class="one-c">${d}</span>`;
    });
  }

  const fullHex = fracHex.length > 0 ? hexValue + "." + fracHex : hexValue;
  const fullHexColor = fracHexColor.length > 0 ? coloredHexValue + "<span>.</span>" + fracHexColor : coloredHexValue;
  const fullOctalDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const arrHexValue = fullHex.split("").filter(e => e !== ".");
  const octSpace = formateNumsSpace(nums.length > 0 ? nums : ["0"]).numsDecimalfillSpace;
  const octBinaryExtract = (nums.length > 0 ? nums : ["0"]).map(e => extractBinary(parseInt(e)).binArrayReversed);
  const setofThree = octBinaryExtract.map(e => formatZero(e, 3).newformattedHtml.join(""));
  const setofThree2 = octBinaryExtract.map(e => formatZero(e, 3).formattedArray.join(""));
  const setOfThreeSpace = formateNumsSpace(setofThree).numsDecimalfillSpace;
  const intBinStr = setofThree2.join("");
  const setOfFour = formatZero(intBinStr, 4);

  // Fractional binary steps
  let fracBinStr = "";
  if (fracNums.length > 0) {
    fracNums.forEach(d => {
      fracBinStr += toFixedBin(parseInt(d), 3);
    });
  }

  let chartContent = "";
  if (/[A-F]/.test(fullHex)) {
    chartContent = `<div class="table-container"><p class="head">Chart:</p><table>
      <tr><th>Decimal</th><th>Hex</th><th>Octal</th><th>Hex</th></tr>
      <tr><td>10</td><td>A</td><td>12</td><td>A</td></tr>
      <tr><td>11</td><td>B</td><td>13</td><td>B</td></tr>
      <tr><td>12</td><td>C</td><td>14</td><td>C</td></tr>
      <tr><td>13</td><td>D</td><td>15</td><td>D</td></tr>
      <tr><td>14</td><td>E</td><td>16</td><td>E</td></tr>
      <tr><td>15</td><td>F</td><td>17</td><td>F</td></tr>
      </table></div>`;
  }

  const { numsDecimalfill, numsDecimalfillSpace } = formateNumsSpace(hexValue.split(""));

  let fracTableContent = "";
  if (fracSteps.length > 0) {
    fracTableContent = `<div class="cal-head">Fractional Part (oct → dec → hex):</div>
      <div class="cal">Oct frac <b>.${fracNums.join("")}</b> → Decimal frac → Hex frac <b>.${fracHex}</b></div>`;
    fracTableContent += buildFracTable(fracSteps, "Fraction × 16", "Hex Digit");
  }

  let filteredContent = `
    <div class="solve">
      <p class="num-head">1. Octal Digits:</p>
      <p class="num">${fullOctalDisplay}</p>
      <div class="cal-con">
        <div class="cal-head">2. Split Integer Octal Digits:</div>
        <div class="cal">${octSpace}</div>
        <div class="cal-head">3. Convert Each to Binary (sets of 3):</div>
        <div class="cal">${setOfThreeSpace}</div>
        <div class="cal-head">4. Combine Binary Digits:</div>
        <div class="cal">${intBinStr}</div>
        <div class="cal-head">5. Group Binary into Sets of Four:</div>
        <div class="cal">${setOfFour.newformattedHtml.join("")}</div>
        <div class="cal-head">6. Convert Each Group to Decimal:</div>
        <div class="cal-2">${numsDecimalfill}</div>
        <div class="cal-head">7. Replace if >9 with Hex Character:</div>
        <div class="cal-2">${numsDecimalfillSpace}</div>
        ${fracTableContent ? `<div class="cal-head">8. Fractional Part:</div><div class="cal">${fracTableContent}</div>` : ""}
        <div class="cal-head">${fracTableContent ? "9" : "8"}. Conversion in base:</div>
        <div class="cal-3">(${fullOctalDisplay})<sub>8</sub> = (${fullHex})<sub>16</sub></div>
      </div>
    </div>`;

  result8.innerHTML = `
    <div class="numbers">${fullHexColor}</div>
    <div class="table-container">
      <p class="head">Octal Digit:</p>
      <div class="number">${fullOctalDisplay}</div>
      <p class="head pad">In Hexadecimal Conversion:</p>
      <div class="number">${fullHex}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullOctalDisplay})<sub>8</sub> = (${fullHex})<sub>16</sub></p></div>
    </div>
    ${chartContent}
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input8.addEventListener("input", octaToHexa);

// ===================== HEXADECIMAL TO OCTAL =====================

const input9 = document.getElementById("input9");
const result9 = document.getElementById("result9");

function extractHexaToOcta(nums) {
  const decimalValue = extractHexaDecimal(nums).deciNum;
  const octReversed = extractOcta(decimalValue).octArrayReversed;
  const octReversedColor = extractOcta(decimalValue).octArrayColorReversed;
  return { octReversed, octReversedColor };
}

function HexaToOcta() {
  const value = input9.value;
  const filtered = filterWithDot(value.toUpperCase(), (e) => /[0-9A-F]/.test(e));
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();
  input9.value = hasFrac ? [...intChars, ".", ...fracChars].join("") : intChars.join("");

  if (value.length === 0) { result9.innerHTML = ""; return; }
  const nums = intChars;
  const fracNums = fracChars;
  if (nums.length === 0 && fracNums.length === 0) { result9.innerHTML = ""; return; }

  const intNums = nums.length > 0 ? nums : ["0"];
  const { octReversed, octReversedColor } = extractHexaToOcta(intNums);

  // Fractional: hex frac → dec frac → oct frac
  let fracOct = "", fracOctColor = "", fracSteps = [];
  if (fracNums.length > 0) {
    const decFrac = hexFracToDecFrac(fracNums).result;
    const { result, steps } = decFracToOctStr(decFrac);
    fracOct = result; fracSteps = steps;
    result.split("").forEach(d => {
      fracOctColor += d === "0"
        ? `<span class="zero-c">0</span>`
        : `<span class="one-c">${d}</span>`;
    });
  }

  const fullOct = fracOct.length > 0 ? octReversed + "." + fracOct : octReversed;
  const fullOctColor = fracOctColor.length > 0 ? octReversedColor + "<span>.</span>" + fracOctColor : octReversedColor;
  const fullHexDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const hexSpace = formateNumsSpace(intNums).numsDecimalfillSpace;
  const hexInDecimal = extractHexaDecimal(intNums).deciNum;
  const binOfHexInt = extractBinary(hexInDecimal).binArrayReversed;
  const setOfFour = formatZero(binOfHexInt, 4);
  const setOfFour2 = setOfFour.formattedArray.join("");
  const setOfThree = formatZero(setOfFour2, 3);
  const arrOctValue = octReversed.split("");
  const { numsDecimalfillSpace } = formateNumsSpace(arrOctValue);

  let chartContent = "";
  if (intNums.some(e => /[A-F]/.test(e))) {
    chartContent = `<div class="table-container"><p class="head">Chart:</p><table>
      <tr><th>Hex</th><th>Binary</th><th>Decimal</th><th>Octal</th></tr>
      <tr><td>A</td><td>1010</td><td>10</td><td>12</td></tr>
      <tr><td>B</td><td>1011</td><td>11</td><td>13</td></tr>
      <tr><td>C</td><td>1100</td><td>12</td><td>14</td></tr>
      <tr><td>D</td><td>1101</td><td>13</td><td>15</td></tr>
      <tr><td>E</td><td>1110</td><td>14</td><td>16</td></tr>
      <tr><td>F</td><td>1111</td><td>15</td><td>17</td></tr>
      </table></div>`;
  }

  let fracTableContent = "";
  if (fracSteps.length > 0) {
    fracTableContent = buildFracTable(fracSteps, "Fraction × 8", "Octal Digit");
  }

  let filteredContent = `
    <div class="solve">
      <p class="num-head">1. Hexadecimal Digits:</p>
      <p class="num">${fullHexDisplay}</p>
      <div class="cal-con">
        <p class="cal-head">2. Split Hex Digits:</p>
        <p class="cal">${hexSpace}</p>
        <p class="cal-head">3. Convert Each to Binary (sets of 4):</p>
        <p class="cal">${setOfFour.newformattedHtml.join("")}</p>
        <p class="cal-head">4. Combine Binary Digits:</p>
        <p class="cal">${setOfFour2}</p>
        <p class="cal-head">5. Group Binary into Sets of Three:</p>
        <p class="cal">${setOfThree.newformattedHtml.join("")}</p>
        <p class="cal-head">6. Convert Each Group to Decimal:</p>
        <p class="cal-2">${numsDecimalfillSpace}</p>
        <p class="cal-head">7. Combine Octal Digits:</p>
        <p class="cal-2"><b>${octReversed}</b></p>
        ${fracTableContent ? `<p class="cal-head">8. Fractional Part (hex → dec → oct):</p><div>${fracTableContent}</div>` : ""}
        <p class="cal-head">${fracTableContent ? "9" : "8"}. Conversion in base:</p>
        <p class="cal-3">(${fullHexDisplay})<sub>16</sub> = (${fullOct})<sub>8</sub></p>
      </div>
    </div>`;

  result9.innerHTML = `
    <div class="numbers">${fullOctColor}</div>
    <div class="table-container">
      <p class="head">Hexadecimal Digit:</p>
      <div class="number">${fullHexDisplay}</div>
      <p class="head pad">In Octal Conversion:</p>
      <div class="number">${fullOct}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullHexDisplay})<sub>16</sub> = (${fullOct})<sub>8</sub></p></div>
    </div>
    ${chartContent}
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input9.addEventListener("input", HexaToOcta);

// ===================== BINARY TO OCTAL =====================

const input10 = document.getElementById("input10");
const result10 = document.getElementById("result10");

function binaryToOcta() {
  const value = input10.value;
  const filtered = filterWithDot(value, (e) => e === "0" || e === "1");
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();
  input10.value = hasFrac ? [...intChars, ".", ...fracChars].join("") : intChars.join("");

  if (value.length === 0) { result10.innerHTML = ""; return; }
  const nums = intChars;
  const fracNums = fracChars;
  if (nums.length === 0 && fracNums.length === 0) { result10.innerHTML = ""; return; }

  const intNums = nums.length > 0 ? nums : ["0"];
  const intDecimal = extractDecimal(intNums).deciNum;
  const { octArrayColorReversed, octArrayReversed } = extractOcta(intDecimal);

  // Fractional: binary frac bits → group in 3 (pad right) → octal digits
  let fracOct = "", fracOctColor = "";
  let fracBinGrouped = [];
  if (fracNums.length > 0) {
    const fStr = fracNums.join("");
    const { formattedArray } = formatZeroRight(fStr, 3);
    // formattedArray has the bits and "" separators; rebuild groups
    let tempStr = fStr;
    while (tempStr.length % 3 !== 0) tempStr += "0";
    for (let i = 0; i < tempStr.length; i += 3) {
      const group = tempStr.slice(i, i + 3);
      const octDigit = parseInt(group, 2);
      fracOct += octDigit;
      fracBinGrouped.push({ group, octDigit });
      fracOctColor += octDigit === 0
        ? `<span class="zero-c">0</span>`
        : `<span class="one-c">${octDigit}</span>`;
    }
  }

  const fullOct = fracOct.length > 0 ? octArrayReversed + "." + fracOct : octArrayReversed;
  const fullOctColor = fracOctColor.length > 0 ? octArrayColorReversed + "<span>.</span>" + fracOctColor : octArrayColorReversed;
  const fullBinDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const intBinStr = intNums.join("");
  const setOfThreeInt = formatZero(intBinStr, 3).newformattedHtml;
  const arrayOcta = octArrayReversed.split("");
  const { numsDecimalfillSpace } = formateNumsSpace(arrayOcta);

  let fracStepContent = "";
  if (fracBinGrouped.length > 0) {
    fracStepContent = `<p class="cal-head">Fractional Part — Group bits in 3 (pad right with 0):</p>
      <p class="cal">${fracBinGrouped.map(g => `<span class="g-s">${g.group.split("").join("</span><span class=\"g-s\">")}</span>`).join("&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;")}</p>
      <p class="cal-head">Convert each group to octal:</p>
      <p class="cal-2">${fracBinGrouped.map(g => g.octDigit).join(" . ")}</p>`;
  }

  let filteredContent = "";
  if (fullBinDisplay.length > 1) {
    filteredContent = `
      <div class="solve">
        <p class="num-head">1. Binary Digits:</p>
        <p class="num">${fullBinDisplay}</p>
        <div class="cal-con">
          <p class="cal-head">2. Group Integer Binary into Sets of Three (left-padded):</p>
          <p class="cal">${setOfThreeInt.join("")}</p>
          <p class="cal-head">3. Convert Each Group to Decimal (= Octal Digit):</p>
          <p class="cal-2">${numsDecimalfillSpace}</p>
          ${fracStepContent}
          <p class="cal-head">${fracStepContent ? "4" : "4"}. Combine Octal Digits:</p>
          <p class="cal-2"><b>${fullOct}</b></p>
          <p class="cal-head">5. Conversion in base:</p>
          <p class="cal-3">(${fullBinDisplay})<sub>2</sub> = (${fullOct})<sub>8</sub></p>
        </div>
      </div>`;
  } else {
    filteredContent = `<p class="message">No Need To Conversion Steps</p>`;
  }

  result10.innerHTML = `
    <p class="numbers">${fullOctColor}</p>
    <div class="table-container">
      <p class="head">Binary Digits:</p>
      <div class="number">${fullBinDisplay}</div>
      <p class="head pad">In Octal Conversion:</p>
      <div class="number">${fullOct}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullBinDisplay})<sub>2</sub> = (${fullOct})<sub>8</sub></p></div>
    </div>
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input10.addEventListener("input", binaryToOcta);

// ===================== OCTAL TO BINARY =====================

const input11 = document.getElementById("input11");
const result11 = document.getElementById("result11");

function octaToBinary() {
  const value = input11.value;
  const filtered = filterWithDot(value, (e) => e >= "0" && e <= "7");
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();
  input11.value = hasFrac ? [...intChars, ".", ...fracChars].join("") : intChars.join("");

  if (value.length === 0) { result11.innerHTML = ""; return; }
  const nums = intChars;
  const fracNums = fracChars;
  if (nums.length === 0 && fracNums.length === 0) { result11.innerHTML = ""; return; }

  const intNums = nums.length > 0 ? nums : ["0"];
  const intDecimal = extractOctaDecimal(intNums).deciNum;
  const { binArrayReversed, binArrayColorReversed } = extractBinary(intDecimal);

  // Fractional: each octal digit → 3-bit binary
  let fracBin = "", fracBinColor = "";
  let fracGroups = [];
  if (fracNums.length > 0) {
    fracNums.forEach(d => {
      const bits = toFixedBin(parseInt(d), 3);
      fracBin += bits;
      fracGroups.push({ digit: d, bits });
      bits.split("").forEach(b => {
        fracBinColor += b === "0"
          ? `<span class="zero-c">0</span>`
          : `<span class="one-c">1</span>`;
      });
    });
    // Remove trailing zeros in fractional binary
    while (fracBin.endsWith("0")) fracBin = fracBin.slice(0, -1);
    while (fracBinColor.endsWith('</span>') && fracBin.length < fracGroups.reduce((a, g) => a + g.bits.length, 0)) {
      // rebuild color
    }
    // Rebuild fracBinColor without trailing zeros
    fracBinColor = fracBin.split("").map(b =>
      b === "0" ? `<span class="zero-c">0</span>` : `<span class="one-c">1</span>`
    ).join("");
  }

  const fullBin = fracBin.length > 0 ? binArrayReversed + "." + fracBin : binArrayReversed;
  const fullBinColor = fracBinColor.length > 0 ? binArrayColorReversed + "<span>.</span>" + fracBinColor : binArrayColorReversed;
  const fullOctDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const octInSpace = formateNumsSpace(intNums).numsDecimalfillSpace;
  const extractBinaryOfSplit = intNums.map(e => formatZero(extractBinary(parseInt(e)).binArrayReversed, 3).newformattedHtml.join(""));
  const extractBinaryOfSplitSpace = formateNumsSpace(extractBinaryOfSplit).numsDecimalfillSpace;

  let fracStepContent = "";
  if (fracGroups.length > 0) {
    fracStepContent = `<p class="cal-head">Fractional Part — Each octal digit → 3-bit binary:</p>
      <table><tr><th>Octal Digit</th><th>Binary (3 bits)</th></tr>
      ${fracGroups.map(g => `<tr><td>${g.digit}</td><td>${g.bits}</td></tr>`).join("")}
      </table>
      <p class="cal-head">Fractional Binary (trailing zeros removed):</p>
      <p class="cal-2">.${fracBin}</p>`;
  }

  let filteredContent = "";
  if (fullOctDisplay.length > 1) {
    filteredContent = `
      <div class="solve">
        <p class="num-head">1. Octal Digit:</p>
        <p class="num">${fullOctDisplay}</p>
        <div class="cal-con">
          <p class="cal-head">2. Split Integer Octal Digits:</p>
          <p class="cal">${octInSpace}</p>
          <p class="cal-head">3. Convert Each to Binary (3 bits, add zeros if needed):</p>
          <p class="cal">${extractBinaryOfSplitSpace}</p>
          <p class="cal-head">4. Combine Integer Binary Digits:</p>
          <p class="cal-2"><b>${binArrayReversed}</b></p>
          ${fracStepContent}
          <p class="cal-head">5. Conversion in base:</p>
          <p class="cal-3">(${fullOctDisplay})<sub>8</sub> = (${fullBin})<sub>2</sub></p>
        </div>
      </div>`;
  } else {
    filteredContent = `<p class="message">No Need To Conversion Steps</p>`;
  }

  result11.innerHTML = `
    <p class="numbers">${fullBinColor}</p>
    <div class="table-container">
      <p class="head">Octal Digit:</p>
      <div class="number">${fullOctDisplay}</div>
      <p class="head pad">In Binary:</p>
      <div class="number">${fullBin}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullOctDisplay})<sub>8</sub> = (${fullBin})<sub>2</sub></p></div>
    </div>
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input11.addEventListener("input", octaToBinary);

// ===================== BINARY TO HEXADECIMAL =====================

const input12 = document.getElementById("input12");
const result12 = document.getElementById("result12");

function binaryToHexa() {
  const value = input12.value;
  const filtered = filterWithDot(value, (e) => e === "0" || e === "1");
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();
  input12.value = hasFrac ? [...intChars, ".", ...fracChars].join("") : intChars.join("");

  if (value.length === 0) { result12.innerHTML = ""; return; }
  const nums = intChars;
  const fracNums = fracChars;
  if (nums.length === 0 && fracNums.length === 0) { result12.innerHTML = ""; return; }

  const intNums = nums.length > 0 ? nums : ["0"];
  const intDecimal = extractDecimal(intNums).deciNum;
  const { hexArrayColorReversed, hexArrayReversed } = extractHexa(intDecimal);

  // Fractional: group binary frac bits in 4 (pad right) → hex digits
  let fracHex = "", fracHexColor = "";
  let fracBinGrouped = [];
  if (fracNums.length > 0) {
    let fStr = fracNums.join("");
    while (fStr.length % 4 !== 0) fStr += "0";
    for (let i = 0; i < fStr.length; i += 4) {
      const group = fStr.slice(i, i + 4);
      const decVal = parseInt(group, 2);
      const hexDigit = decVal >= 10 ? String.fromCharCode(55 + decVal) : decVal.toString();
      fracHex += hexDigit;
      fracBinGrouped.push({ group, decVal, hexDigit });
      const isAlpha = isNaN(parseInt(hexDigit));
      fracHexColor += isAlpha
        ? `<span class="zero-c">${hexDigit}</span>`
        : `<span class="one-c">${hexDigit}</span>`;
    }
  }

  const fullHex = fracHex.length > 0 ? hexArrayReversed + "." + fracHex : hexArrayReversed;
  const fullHexColor = fracHexColor.length > 0 ? hexArrayColorReversed + "<span>.</span>" + fracHexColor : hexArrayColorReversed;
  const fullBinDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const arrayhex = hexArrayReversed.split("");
  const intBinStr = intNums.join("");
  const setOfFour = formatZero(intBinStr, 4).newformattedHtml;
  const { numsDecimalfill, numsDecimalfillSpace } = formateNumsSpace(arrayhex);

  let chartContent = "";
  if (/[A-F]/.test(fullHex)) {
    chartContent = `<div class="table-container"><p class="head">Chart:</p><table>
      <tr><th>Hex</th><th>Binary</th><th>Decimal</th></tr>
      <tr><td>A</td><td>1010</td><td>10</td></tr>
      <tr><td>B</td><td>1011</td><td>11</td></tr>
      <tr><td>C</td><td>1100</td><td>12</td></tr>
      <tr><td>D</td><td>1101</td><td>13</td></tr>
      <tr><td>E</td><td>1110</td><td>14</td></tr>
      <tr><td>F</td><td>1111</td><td>15</td></tr>
      </table></div>`;
  }

  let fracStepContent = "";
  if (fracBinGrouped.length > 0) {
    fracStepContent = `<p class="cal-head">Fractional Part — Group bits in 4 (pad right with 0):</p>
      <table><tr><th>Binary Group (4 bits)</th><th>Decimal</th><th>Hex Digit</th></tr>
      ${fracBinGrouped.map(g => `<tr><td>${g.group}</td><td>${g.decVal}</td><td>${g.hexDigit}</td></tr>`).join("")}
      </table>
      <p class="cal-head">Fractional Hex:</p>
      <p class="cal-2">.${fracHex}</p>`;
  }

  let filteredContent = "";
  if (fullBinDisplay.length > 1) {
    filteredContent = `
      <div class="solve">
        <p class="num-head">1. Binary Digit:</p>
        <p class="num">${fullBinDisplay}</p>
        <div class="cal-con">
          <p class="cal-head">2. Group Integer Binary into Sets of Four:</p>
          <p class="cal">${setOfFour.join("")}</p>
          <p class="cal-head">3. Convert Each Group to Decimal:</p>
          <p class="cal-2">${numsDecimalfill}</p>
          <p class="cal-head">4. Replace if >9 with Hex Character:</p>
          <p class="cal-2">${numsDecimalfillSpace}</p>
          ${fracStepContent}
          <p class="cal-head">5. Combine Hexadecimal Digits:</p>
          <p class="cal-2"><b>${fullHex}</b></p>
          <p class="cal-head">6. Conversion in base:</p>
          <p class="cal-3">(${fullBinDisplay})<sub>2</sub> = (${fullHex})<sub>16</sub></p>
        </div>
      </div>`;
  } else {
    filteredContent = `<p class="message">No Need to Conversion Steps</p>`;
  }

  result12.innerHTML = `
    <p class="numbers">${fullHexColor}</p>
    <div class="table-container">
      <p class="head">Binary Number:</p>
      <div class="number">${fullBinDisplay}</div>
      <p class="head pad">In Hexadecimal Conversion:</p>
      <div class="number">${fullHex}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullBinDisplay})<sub>2</sub> = (${fullHex})<sub>16</sub></p></div>
    </div>
    ${chartContent}
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input12.addEventListener("input", binaryToHexa);

// ===================== HEXADECIMAL TO BINARY =====================

const input15 = document.getElementById("input15");
const result15 = document.getElementById("result15");

function HexaToBinary() {
  const value = input15.value;
  const filtered = filterWithDot(value.toUpperCase(), (e) => /[0-9A-F]/.test(e));
  const { intChars, fracChars, hasFrac } = splitOnDot(filtered);
  while (intChars.length >= 2 && intChars[0] === "0") intChars.shift();
  input15.value = hasFrac ? [...intChars, ".", ...fracChars].join("") : intChars.join("");

  if (value.length === 0) { result15.innerHTML = ""; return; }
  const nums = intChars;
  const fracNums = fracChars;
  if (nums.length === 0 && fracNums.length === 0) { result15.innerHTML = ""; return; }

  const intNums = nums.length > 0 ? nums : ["0"];
  const intDecimal = extractHexaDecimal(intNums).deciNum;
  const { binArrayReversed, binArrayColorReversed } = extractBinary(intDecimal);

  // Fractional: each hex digit → 4-bit binary
  let fracBin = "", fracBinColor = "";
  let fracGroups = [];
  if (fracNums.length > 0) {
    fracNums.forEach(d => {
      const decVal = parseInt(d, 16);
      const bits = toFixedBin(decVal, 4);
      fracBin += bits;
      fracGroups.push({ char: d.toUpperCase(), decVal, bits });
    });
    // Remove trailing zeros
    while (fracBin.endsWith("0")) fracBin = fracBin.slice(0, -1);
    fracBinColor = fracBin.split("").map(b =>
      b === "0" ? `<span class="zero-c">0</span>` : `<span class="one-c">1</span>`
    ).join("");
  }

  const fullBin = fracBin.length > 0 ? binArrayReversed + "." + fracBin : binArrayReversed;
  const fullBinColor = fracBinColor.length > 0 ? binArrayColorReversed + "<span>.</span>" + fracBinColor : binArrayColorReversed;
  const fullHexDisplay = hasFrac ? nums.join("") + "." + fracNums.join("") : nums.join("");

  const hexInSpace = formateNumsSpace(intNums).numsDecimalfillSpace;
  const hexInDecimalFiltered = intNums.map(e => {
    const map = { A:"10",B:"11",C:"12",D:"13",E:"14",F:"15" };
    return map[e] || e;
  });
  const extractBinaryOfSplit = hexInDecimalFiltered.map(e =>
    formatZero(extractBinary(parseInt(e)).binArrayReversed, 4).newformattedHtml.join("")
  );
  const extractBinaryOfSplitSpace = formateNumsSpace(extractBinaryOfSplit).numsDecimalfillSpace;
  const hexInDecimalFilteredSpace = formateNumsSpace(hexInDecimalFiltered).numsDecimalfillSpace;

  let chartContent = "";
  if (intNums.some(e => /[A-F]/.test(e)) || fracNums.some(e => /[A-F]/.test(e))) {
    chartContent = `<div class="table-container"><p class="head">Chart:</p><table>
      <tr><th>Hex</th><th>Binary</th><th>Decimal</th></tr>
      <tr><td>A</td><td>1010</td><td>10</td></tr>
      <tr><td>B</td><td>1011</td><td>11</td></tr>
      <tr><td>C</td><td>1100</td><td>12</td></tr>
      <tr><td>D</td><td>1101</td><td>13</td></tr>
      <tr><td>E</td><td>1110</td><td>14</td></tr>
      <tr><td>F</td><td>1111</td><td>15</td></tr>
      </table></div>`;
  }

  let fracStepContent = "";
  if (fracGroups.length > 0) {
    fracStepContent = `<p class="cal-head">Fractional Part — Each hex digit → 4-bit binary:</p>
      <table><tr><th>Hex</th><th>Decimal</th><th>Binary (4 bits)</th></tr>
      ${fracGroups.map(g => `<tr><td>${g.char}</td><td>${g.decVal}</td><td>${g.bits}</td></tr>`).join("")}
      </table>
      <p class="cal-head">Fractional Binary (trailing zeros removed):</p>
      <p class="cal-2">.${fracBin}</p>`;
  }

  let filteredContent = "";
  if (fullHexDisplay.length > 1) {
    filteredContent = `
      <div class="solve">
        <p class="num-head">1. Hexadecimal Digit:</p>
        <p class="num">${fullHexDisplay}</p>
        <div class="cal-con">
          <p class="cal-head">2. Split Hex Digits:</p>
          <p class="cal">${hexInSpace}</p>
          <p class="cal-head">3. Replace Hex chars with Decimal values:</p>
          <p class="cal">${hexInDecimalFilteredSpace}</p>
          <p class="cal-head">4. Convert Each to Binary (4 bits):</p>
          <p class="cal">${extractBinaryOfSplitSpace}</p>
          <p class="cal-head">5. Combine Binary Digits:</p>
          <p class="cal-2"><b>${binArrayReversed}</b></p>
          ${fracStepContent}
          <p class="cal-head">6. Conversion in base:</p>
          <p class="cal-3">(${fullHexDisplay})<sub>16</sub> = (${fullBin})<sub>2</sub></p>
        </div>
      </div>`;
  } else {
    filteredContent = `<p class="message">No Need to Conversion Steps</p>`;
  }

  result15.innerHTML = `
    <p class="numbers">${fullBinColor}</p>
    <div class="table-container">
      <p class="head">Hexadecimal:</p>
      <div class="number">${fullHexDisplay}</div>
      <p class="head pad">In Binary:</p>
      <div class="number">${fullBin}</div>
    </div>
    <div class="table-container">
      <p class="head">Conversion in base:</p>
      <div class="base"><p>(${fullHexDisplay})<sub>16</sub> = (${fullBin})<sub>2</sub></p></div>
    </div>
    ${chartContent}
    <div class="table-container">
      <p class="head">Conversion Steps:</p>
      ${filteredContent}
    </div>`;
}
input15.addEventListener("input", HexaToBinary);