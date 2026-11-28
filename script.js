// Simple calculator: validates input and handles common arithmetic safely.
const expressionDisplay = document.getElementById('expression');
const resultDisplay = document.getElementById('result');
const messageDisplay = document.getElementById('message');
const keys = document.getElementById('keys');

let expression = '';
let justCalculated = false;
const allowedExpression = /^[0-9+*/%.()\s-]+$/;

// Update the message under the keypad.
function setMessage(message, isError = false) {
  messageDisplay.textContent = message;
  messageDisplay.classList.toggle('error', isError);
}

// Show the current expression and preview a result when possible.
function render() {
  expressionDisplay.textContent = expression || 'Ready for a calculation';
  resultDisplay.textContent = expression ? preview(expression) : '0';
}

// Calculate only a restricted arithmetic expression; no arbitrary identifiers are allowed.
function evaluateExpression(value) {
  const cleaned = value.replace(/%/g, '/100');
  if (!cleaned || !allowedExpression.test(cleaned)) {
    throw new Error('Please enter a valid arithmetic expression.');
  }
  // The allowed-character check above blocks names, property access and other JavaScript.
  const answer = Function('"use strict"; return (' + cleaned + ')')();
  if (typeof answer !== 'number' || !Number.isFinite(answer)) {
    throw new Error('Cannot divide by zero or calculate this result.');
  }
  return Number.parseFloat(answer.toPrecision(12));
}

// Return a friendly preview, without interrupting typing of a partial expression.
function preview(value) {
  try {
    return String(evaluateExpression(value));
  } catch {
    return '…';
  }
}

// Reset the calculator display and state.
function clearCalculator() {
  expression = '';
  justCalculated = false;
  resultDisplay.textContent = '0';
  expressionDisplay.textContent = 'Ready for a calculation';
  setMessage('Cleared. Use the buttons or your keyboard.');
}

// Remove the last entered character.
function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  render();
  setMessage('Last character deleted.');
}

// Append a digit, decimal point or operator.
function appendValue(value) {
  if (justCalculated && /[0-9.]/.test(value)) expression = '';
  justCalculated = false;
  expression += value;
  render();
  setMessage('Keep going, then press equals.');
}

// Change the sign of the current number/result.
function toggleSign() {
  if (!expression) {
    expression = '-';
  } else if (justCalculated) {
    expression = String(-Number(resultDisplay.textContent));
  } else {
    // Wrap the full current expression to safely invert its result.
    expression = '-1*(' + expression + ')';
  }
  justCalculated = false;
  render();
  setMessage('Sign changed.');
}

// Evaluate and display the final answer with useful error handling.
function calculate() {
  try {
    const answer = evaluateExpression(expression);
    expressionDisplay.textContent = expression + ' =';
    resultDisplay.textContent = String(answer);
    expression = String(answer);
    justCalculated = true;
    setMessage('Calculation complete.');
  } catch (error) {
    setMessage(error.message || 'Invalid calculation. Please check the input.', true);
    resultDisplay.textContent = 'Error';
  }
}

// Handle clicks using one event listener for all keypad buttons.
keys.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'clear') return clearCalculator();
  if (action === 'delete') return deleteLast();
  if (action === 'sign') return toggleSign();
  if (action === 'calculate') return calculate();
  if (button.dataset.value) appendValue(button.dataset.value);
});

// Support keyboard input for easier testing.
document.addEventListener('keydown', (event) => {
  if (/^[0-9.+*/%-]$/.test(event.key)) {
    appendValue(event.key);
  } else if (event.key === 'Enter' || event.key === '=') {
    event.preventDefault();
    calculate();
  } else if (event.key === 'Backspace') {
    deleteLast();
  } else if (event.key === 'Escape') {
    clearCalculator();
  }
});
