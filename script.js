
let users = JSON.parse(localStorage.getItem('users')) || {}; 
let loans = JSON.parse(localStorage.getItem('loans')) || []; 
let currentWallet = null; 
let currentStep = 1; 


const mockWeb3 = {
    sendTransaction: (from, to, value) => {
        console.log(`Blockchain Transaction: ${value} ETH from ${from} to ${to} (Simulated Smart Contract Disbursement)`);
        // Hackathon Tip: In real life, this would use Web3.js to send real crypto. For demo, it just logs!
        return Promise.resolve({ transactionHash: '0x' + Math.random().toString(16).substr(2, 64) });
    }
};

// Update Progress Flow: Changes the top progress bar. Like advancing levels in a game.
function updateProgress(step) {
    currentStep = step; // Update current step
    document.querySelectorAll('.step').forEach((el, index) => {
        el.classList.toggle('active', index + 1 <= step); // Highlights steps up to current
    });
}

// Connect Wallet Event: When user clicks "Connect Wallet". Simulates MetaMask (no real wallet needed for demo).
document.getElementById('connect-wallet').addEventListener('click', () => {
    currentWallet = '0x' + Math.random().toString(16).substr(2, 40); // Fake wallet address (random string)
    document.getElementById('wallet-status').textContent = `Connected: ${currentWallet}`; // Show connected status
    updateProgress(2); // Move to step 2

    // Register User: If new, add to "database". Like signing up for an account.
    if (!users[currentWallet]) {
        users[currentWallet] = { trustScore: 50, loans: [] }; // Start with base trust score
        localStorage.setItem('users', JSON.stringify(users)); // Save to browser storage
    }

    updateCreditScore(); // Refresh score
    updateDashboard(); // Refresh loans
});

// Update Credit Score: Calculates and shows AI score. Mock AI uses trust + random (like community data).
function updateCreditScore() {
    if (!currentWallet) return; // Do nothing if no wallet
    const user = users[currentWallet]; // Get user data
    const score = Math.min(100, user.trustScore + Math.floor(Math.random() * 30)); // Cap at 100, add randomness
    document.getElementById('score-bar').style.width = `${score}%`; // Animate bar to score %
    document.getElementById('score-text').textContent = `${score}/100`; // Update text
    updateProgress(3); // Move to step 3
}

// Submit Loan Form: Handles loan requests. Checks score, approves/rejects, simulates blockchain.
document.getElementById('loan-form').addEventListener('submit', (e) => {
    e.preventDefault(); // Stop page reload
    if (!currentWallet) {
        alert('Connect wallet first!'); // Error if no wallet
        return;
    }

    const amount = parseFloat(document.getElementById('loan-amount').value); // Get amount
    const purpose = document.getElementById('loan-purpose').value; // Get purpose
    if (!amount || !purpose) {
        alert('Fill all fields!'); // Error if empty
        return;
    }

    const creditScore = parseInt(document.getElementById('score-text').textContent.split('/')[0]); // Get current score
    const approved = creditScore > 60; // Approve if score > 60 (simple rule)

    // Create Loan Object: Like filling a form in a database.
    const loan = {
        id: loans.length + 1, // Unique ID
        walletAddress: currentWallet, // Link to user
        amount, // Loan amount
        purpose, // Why they need it
        creditScore, // Score at time of request
        approved, // True/False
        status: approved ? 'disbursed' : 'rejected', // Status text
        repayments: [], // Empty list for repayments
        tokensEarned: 0 // Start with 0 tokens
    };

    loans.push(loan); // Add to loans list
    users[currentWallet].loans.push(loan.id); // Link to user
    localStorage.setItem('loans', JSON.stringify(loans)); // Save loans
    localStorage.setItem('users', JSON.stringify(users)); // Save users

    if (approved) {
        // Simulate Blockchain: "Send" the loan (logs to console). Like a real smart contract!
        mockWeb3.sendTransaction('0xBankAccount', currentWallet, amount).then(() => {
            alert(`Loan approved! Disbursed via blockchain.`); // Success message
        });
    } else {
        alert('Loan rejected due to low credit score.'); // Rejection message
    }

    document.getElementById('loan-result').textContent = `Loan ${approved ? 'approved' : 'rejected'}. Credit Score: ${creditScore}`; // Show result
    updateProgress(4); // Move to step 4
    updateDashboard(); // Refresh dashboard
});

// Update Dashboard: Shows user's loans in a list. Like checking your bank statement.
function updateDashboard() {
    if (!currentWallet) return; // Do nothing if no wallet
    const loansList = document.getElementById('loans-list'); // Get the list container
    loansList.innerHTML = ''; // Clear old list

    const userLoans = loans.filter(l => l.walletAddress === currentWallet); // Get only this user's loans
    userLoans.forEach(loan => { // Loop through each loan
        const loanDiv = document.createElement('div'); // Create a new div for each loan
        loanDiv.innerHTML = `
            <p><strong>Loan ID:</strong> ${loan.id} | <strong>Amount:</strong> ${loan.amount} | <strong>Purpose:</strong> ${loan.purpose}</p>
            <p><strong>Status:</strong> ${loan.status} | <strong>Tokens Earned:</strong> ${loan.tokensEarned}</p>
            ${loan.approved ? `<button onclick="repayLoan(${loan.id})" class="btn-primary">Repay</button>` : ''}  // Repay button if approved
        `;
        loansList.appendChild(loanDiv); // Add to the page
    });
}

// Repay Loan Function: Handles repayments. Adds to loan data and gives tokens (gamification from Slide 7).
function repayLoan(loanId) {
    const amount = parseFloat(prompt('Enter repayment amount:')); // Ask user for amount (simple prompt)
    if (!amount) return; // Do nothing if canceled

    const loan = loans.find(l => l.id === loanId); // Find the loan by ID
    if (loan) {
        loan.repayments.push({ amount, date: new Date().toISOString() }); // Add repayment record
        loan.tokensEarned += 10; // Reward tokens (like earning points in a game)
        localStorage.setItem('loans', JSON.stringify(loans)); // Save changes
        alert(`Repayment recorded! Tokens earned: ${loan.tokensEarned}`); // Success message
        updateDashboard(); // Refresh to show updates
    }
}

// Initial Load: Runs when page loads. Sets up progress and loads any saved data.
updateProgress(1); // Start at step 1
updateCreditScore(); // Try to show score (if wallet connected)
updateDashboard(); // Try to show loans (if wallet connected)