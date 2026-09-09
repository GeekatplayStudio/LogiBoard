// Async Exponential Backoff & Retry Controller
let currentAttempts = 0;
const maxAllowedRetries = 5;
const baseDelayMs = 200;

async function executeNetworkCallWithRetry() {
    let success = false;
    while (!success && currentAttempts < maxAllowedRetries) {
        currentAttempts++;
        const currentDelay = baseDelayMs * Math.pow(2, currentAttempts - 1);
        await new Promise((resolve) => setTimeout(resolve, currentDelay));

        // Check condition
        if (currentAttempts >= 3) {
            success = true;
            console.log(`Connection established successfully on attempt ${currentAttempts}`);
        } else {
            console.log(`Attempt ${currentAttempts} failed. Backing off for ${currentDelay}ms...`);
        }
    }
}

executeNetworkCallWithRetry();
