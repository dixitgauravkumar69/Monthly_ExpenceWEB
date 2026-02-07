import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {

  salary = 0;
  savings = 0;

  title = '';
  amount = 0;
  category = 'Food';
  date = '';

  currentMonth = new Date().getMonth() + 1;
  currentYear = new Date().getFullYear();

  lastMonth = this.currentMonth;
  lastYear = this.currentYear;

  expenses: any[] = [];
  monthExpenses: any[] = [];
  savingsHistory: any[] = [];

  totalExpense = 0;
  remaining = 0;

  chart: any;

  ngOnInit() {
    this.salary = JSON.parse(localStorage.getItem('salary') || '0');
    this.expenses = JSON.parse(localStorage.getItem('expenses') || '[]');
    this.savings = JSON.parse(localStorage.getItem('savings') || '0');
    this.savingsHistory = JSON.parse(localStorage.getItem('savingsHistory') || '[]');

    const savedMonth = JSON.parse(localStorage.getItem('lastMonth') || '0');
    const savedYear = JSON.parse(localStorage.getItem('lastYear') || '0');

    if (savedMonth && (savedMonth !== this.currentMonth || savedYear !== this.currentYear)) {
      this.autoSavePreviousMonth(savedMonth, savedYear);
    }

    this.lastMonth = this.currentMonth;
    this.lastYear = this.currentYear;

    localStorage.setItem('lastMonth', JSON.stringify(this.lastMonth));
    localStorage.setItem('lastYear', JSON.stringify(this.lastYear));

    this.filterMonth();
  }

  saveSalary() {
    localStorage.setItem('salary', JSON.stringify(this.salary));
    this.calculate();
  }

  addExpense() {
    if (!this.title || !this.amount || !this.date) return;

    this.expenses.push({
      title: this.title,
      amount: this.amount,
      category: this.category,
      date: this.date,
      month: this.currentMonth,
      year: this.currentYear
    });

    localStorage.setItem('expenses', JSON.stringify(this.expenses));

    this.title = '';
    this.amount = 0;
    this.date = '';

    this.filterMonth();
  }

  deleteExpense(i: number) {
    let index = this.expenses.indexOf(this.monthExpenses[i]);
    this.expenses.splice(index, 1);
    localStorage.setItem('expenses', JSON.stringify(this.expenses));
    this.filterMonth();
  }

  filterMonth() {
    this.monthExpenses = this.expenses.filter(e =>
      e.month === this.currentMonth && e.year === this.currentYear
    );
    this.calculate();
    this.drawChart();
  }

  calculate() {
    this.totalExpense = this.monthExpenses.reduce((s, e) => s + e.amount, 0);
    this.remaining = this.salary - this.totalExpense;
  }

  autoSavePreviousMonth(month: number, year: number) {
    const prevExpenses = this.expenses.filter(e => e.month === month && e.year === year);
    const spent = prevExpenses.reduce((s, e) => s + e.amount, 0);
    const saved = this.salary - spent;

    if (saved > 0) {
      this.savings += saved;

      this.savingsHistory.push({
        month,
        year,
        savedAmount: saved
      });

      localStorage.setItem('savings', JSON.stringify(this.savings));
      localStorage.setItem('savingsHistory', JSON.stringify(this.savingsHistory));
    }
  }

  drawChart() {
    let dataMap: any = {};
    this.monthExpenses.forEach(e => {
      dataMap[e.category] = (dataMap[e.category] || 0) + e.amount;
    });

    if (this.chart) this.chart.destroy();

    this.chart = new Chart('pieChart', {
      type: 'pie',
      data: {
        labels: Object.keys(dataMap),
        datasets: [{
          data: Object.values(dataMap)
        }]
      }
    });
  }

  statusClass() {
    return this.totalExpense > this.salary * 0.85 ? 'danger' : 'safe';
  }

  getUsagePercent() {
    if (!this.salary) return 0;
    return Math.min((this.totalExpense / this.salary) * 100, 100);
  }

  getProgressColor() {
    let p = this.getUsagePercent();
    if (p < 60) return 'green';
    if (p < 85) return 'orange';
    return 'red';
  }
}
