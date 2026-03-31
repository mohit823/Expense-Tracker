// Expense Tracker Application
class ExpenseTracker {
  constructor() {
    this.expenses = [];
    this.loadFromLocalStorage();
    this.initElements();
    this.attachEvents();
    this.render();
  }

  initElements() {
    this.itemNameInput = document.getElementById('itemName');
    this.itemAmountInput = document.getElementById('itemAmount');
    this.addBtn = document.getElementById('addBtn');
    this.clearAllBtn = document.getElementById('clearAllBtn');
    this.totalAmountEl = document.getElementById('totalAmount');
    this.expenseListEl = document.getElementById('expenseList');
    this.emptyStateEl = document.getElementById('emptyState');
    this.expenseCountEl = document.getElementById('expenseCount');
  }

  attachEvents() {
    this.addBtn.addEventListener('click', () => this.addExpense());
    this.clearAllBtn.addEventListener('click', () => this.clearAllExpenses());
    
    // Enter key support
    this.itemNameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.addExpense();
    });
    this.itemAmountInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.addExpense();
    });
  }

  addExpense() {
    const name = this.itemNameInput.value.trim();
    const amount = parseFloat(this.itemAmountInput.value);

    // Validation
    if (!name) {
      this.showToast('Please enter an item name', 'error');
      return;
    }

    if (isNaN(amount) || amount <= 0) {
      this.showToast('Please enter a valid amount greater than 0', 'error');
      return;
    }

    // Check for duplicate name (optional warning)
    const existing = this.expenses.find(e => e.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      this.showToast(`Item "${name}" already exists. You can edit it instead.`, 'info');
    }

    // Create new expense
    const expense = {
      id: Date.now(),
      name: name,
      amount: amount,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: new Date().getTime()
    };

    this.expenses.push(expense);
    this.saveToLocalStorage();
    this.render();
    this.clearInputs();
    this.showToast(`Added "${name}" for ₹${amount.toFixed(2)}`, 'success');
  }

  deleteExpense(id) {
    const expenseToDelete = this.expenses.find(e => e.id === id);
    if (expenseToDelete) {
      this.expenses = this.expenses.filter(expense => expense.id !== id);
      this.saveToLocalStorage();
      this.render();
      this.showToast(`Removed "${expenseToDelete.name}"`, 'info');
    }
  }

  editExpense(id) {
    const expense = this.expenses.find(e => e.id === id);
    if (!expense) return;

    const newName = prompt('Edit expense name:', expense.name);
    if (newName !== null && newName.trim() !== '') {
      const newAmount = prompt('Edit expense amount (₹):', expense.amount);
      if (newAmount !== null && !isNaN(parseFloat(newAmount)) && parseFloat(newAmount) > 0) {
        const oldName = expense.name;
        expense.name = newName.trim();
        expense.amount = parseFloat(newAmount);
        expense.date = new Date().toLocaleDateString();
        expense.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        expense.timestamp = new Date().getTime();
        this.saveToLocalStorage();
        this.render();
        this.showToast(`Updated "${oldName}" → "${expense.name}"`, 'success');
      } else if (newAmount !== null) {
        this.showToast('Invalid amount! Expense not updated.', 'error');
      }
    }
  }

  clearAllExpenses() {
    if (this.expenses.length === 0) {
      this.showToast('No expenses to clear', 'info');
      return;
    }

    if (confirm('⚠️ Are you sure you want to clear ALL expenses? This action cannot be undone.')) {
      this.expenses = [];
      this.saveToLocalStorage();
      this.render();
      this.showToast('All expenses cleared successfully!', 'success');
    }
  }

  clearInputs() {
    this.itemNameInput.value = '';
    this.itemAmountInput.value = '';
    this.itemNameInput.focus();
  }

  getTotalAmount() {
    return this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  render() {
    // Update total
    const total = this.getTotalAmount();
    this.totalAmountEl.textContent = `₹${total.toFixed(2)}`;
    
    // Update expense count
    const count = this.expenses.length;
    this.expenseCountEl.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
    
    // Show/hide empty state
    if (count === 0) {
      this.emptyStateEl.classList.remove('hidden');
      this.expenseListEl.classList.add('hidden');
    } else {
      this.emptyStateEl.classList.add('hidden');
      this.expenseListEl.classList.remove('hidden');
    }
    
    // Render expense list
    this.renderExpenseList();
  }

  renderExpenseList() {
    if (this.expenses.length === 0) {
      this.expenseListEl.innerHTML = '';
      return;
    }
    
    // Sort by timestamp (newest first)
    const sortedExpenses = [...this.expenses].sort((a, b) => b.timestamp - a.timestamp);
    
    this.expenseListEl.innerHTML = sortedExpenses.map(expense => `
      <div class="expense-item" data-id="${expense.id}">
        <div class="expense-info">
          <div class="expense-name">
            <i class="fas fa-receipt"></i>
            ${this.escapeHtml(expense.name)}
          </div>
          <div class="expense-amount">₹${expense.amount.toFixed(2)}</div>
          <div class="expense-date">
            <i class="far fa-calendar-alt"></i> ${expense.date} at ${expense.time || ''}
          </div>
        </div>
        <div class="expense-actions">
          <button class="action-icon edit" onclick="window.expenseTracker.editExpense(${expense.id})">
            <i class="fas fa-pencil-alt"></i>
          </button>
          <button class="action-icon delete" onclick="window.expenseTracker.deleteExpense(${expense.id})">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>
    `).join('');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    
    let icon = '';
    switch(type) {
      case 'success':
        icon = '<i class="fas fa-check-circle"></i>';
        break;
      case 'error':
        icon = '<i class="fas fa-exclamation-circle"></i>';
        break;
      case 'info':
        icon = '<i class="fas fa-info-circle"></i>';
        break;
      default:
        icon = '<i class="fas fa-bell"></i>';
    }
    
    toast.innerHTML = `${icon}<span>${message}</span>`;
    toastContainer.appendChild(toast);
    
    // Auto remove after 2.5 seconds
    setTimeout(() => {
      toast.style.animation = 'slideOutRight 0.3s ease';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.remove();
        }
      }, 300);
    }, 2500);
  }

  saveToLocalStorage() {
    localStorage.setItem('expenseTrackerData', JSON.stringify(this.expenses));
  }

  loadFromLocalStorage() {
    const saved = localStorage.getItem('expenseTrackerData');
    if (saved) {
      try {
        this.expenses = JSON.parse(saved);
        // Ensure all expenses have time field for backward compatibility
        this.expenses = this.expenses.map(exp => ({
          ...exp,
          time: exp.time || new Date(exp.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
      } catch(e) {
        this.expenses = [];
      }
    }
    
    // Add sample data if no expenses exist
    if (this.expenses.length === 0) {
      const now = Date.now();
      this.expenses = [
        {
          id: now - 86400000,
          name: 'Morning Coffee',
          amount: 150,
          date: new Date(now - 86400000).toLocaleDateString(),
          time: '09:30 AM',
          timestamp: now - 86400000
        },
        {
          id: now - 172800000,
          name: 'Lunch with Team',
          amount: 350,
          date: new Date(now - 172800000).toLocaleDateString(),
          time: '01:15 PM',
          timestamp: now - 172800000
        },
        {
          id: now - 259200000,
          name: 'Movie Tickets',
          amount: 500,
          date: new Date(now - 259200000).toLocaleDateString(),
          time: '07:00 PM',
          timestamp: now - 259200000
        }
      ];
      this.saveToLocalStorage();
    }
  }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.expenseTracker = new ExpenseTracker();
});