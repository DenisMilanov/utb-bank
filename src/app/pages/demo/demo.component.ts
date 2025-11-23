import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import { HttpClient } from '@angular/common/http';
import { HttpClientModule } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CUSTOM_FONT } from '../../services/print-font.service';

interface Transaction {
  title: string;
  date: string;
  amount: number;
  currency?: string;
}

interface SavingsGoal {
  title: string;
  target: number;
  current: number;
}

interface Deposit {
  amount: number;
  months: number;
  interest: number;
  created: string;
}

interface Card {
  masked: string;
  limit: number;
  balance: number;
  type: string;
}

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './demo.component.html',
  styleUrl: './demo.component.scss'
})
export class DemoComponent {

  constructor(private http: HttpClient) { }

  // -----------------------------------------------------
  // USER DATA
  // -----------------------------------------------------
  user = {
    name: 'Demo Client',
    iban: 'BG55UTBK12345678901234',
    client: '0006421'
  };

  // -----------------------------------------------------
  // BALANCES
  // -----------------------------------------------------
  balances = signal([
    { currency: 'EUR', amount: 2350.00 },
    { currency: 'BGN', amount: 1220.50 },
    { currency: 'USD', amount: 480.20 }
  ]);

  // -----------------------------------------------------
  // CARDS
  // -----------------------------------------------------
  cards = signal<Card[]>([
    { masked: '**** **** **** 4212', limit: 2000, balance: 640, type: 'Debit' },
    { masked: '**** **** **** 9934', limit: 1500, balance: 1500, type: 'Credit' }
  ]);

  // -----------------------------------------------------
  // TRANSACTIONS
  // -----------------------------------------------------
  transactions = signal<Transaction[]>([
    { title: 'Заплата', date: '28.12.2025', amount: +1650.00 },
    { title: 'Плащане към eMAG', date: '22.12.2025', amount: -89.90 },
    { title: 'Плащане A1', date: '18.12.2025', amount: -29.99 },
    { title: 'POS Комисион', date: '18.12.2025', amount: -0.60 }
  ]);

  // -----------------------------------------------------
  // SAVINGS GOALS
  // -----------------------------------------------------
  goals = signal<SavingsGoal[]>([
    { title: 'Почивка в Гърция', target: 1200, current: 820 },
    { title: 'Нов лаптоп', target: 2000, current: 300 }
  ]);

  // -----------------------------------------------------
  // DEPOSITS
  // -----------------------------------------------------
  deposits = signal<Deposit[]>([
    { amount: 1000, months: 6, interest: 3.2, created: '10.01.2025' }
  ]);

  // -----------------------------------------------------
  // QUICK ACTIONS
  // -----------------------------------------------------
  quickActions = [
    { label: 'Извлечение', icon: '📄', action: 'statement' },
    { label: 'Превод', icon: '💸', action: 'transfer' },
    { label: 'Кредит', icon: '💰', action: 'loan' },
    { label: 'Спести', icon: '🎯', action: 'goal-add' },
    { label: 'Депозит', icon: '🏦', action: 'deposit' },
    { label: 'Плащане на сметка', icon: '💡', action: 'bill' }
  ];

  // -----------------------------------------------------
  // MODALS
  // -----------------------------------------------------
  activeModal = signal<string | null>(null);

  openModal(type: string) {
    if (type === 'statement') {
      this.generateStatementPDF();
      return;
    }

    this.activeModal.set(type);
  }


  closeModal() {
    this.activeModal.set(null);
  }

  // -----------------------------------------------------
  // TRANSFER
  // -----------------------------------------------------
  transfer = { to: '', iban: '', amount: 0 };

  confirmTransfer() {
    if (!this.transfer.to || !this.transfer.iban || this.transfer.amount <= 0) return;

    const list = this.balances();
    list[0].amount -= this.transfer.amount;
    this.balances.set([...list]);

    this.transactions.set([
      {
        title: `Превод към ${this.transfer.to}`,
        date: new Date().toLocaleDateString('bg-BG'),
        amount: -this.transfer.amount
      },
      ...this.transactions()
    ]);

    this.transfer = { to: '', iban: '', amount: 0 };
    this.closeModal();
  }

  // -----------------------------------------------------
  // LOAN
  // -----------------------------------------------------
  loan = { amount: 0, months: 0 };

  confirmLoan() {
    if (this.loan.amount <= 0 || this.loan.months <= 0) return;

    const list = this.balances();
    list[0].amount += this.loan.amount;
    this.balances.set([...list]);

    this.transactions.set([
      {
        title: 'Одобрен кредит',
        date: new Date().toLocaleDateString('bg-BG'),
        amount: this.loan.amount
      },
      ...this.transactions()
    ]);

    this.loan = { amount: 0, months: 0 };
    this.closeModal();
  }

  // -----------------------------------------------------
  // EXCHANGE
  // -----------------------------------------------------
  exchange = { from: 'EUR', to: 'BGN', amount: 0 };

  confirmExchange() {
    if (this.exchange.amount <= 0) return;

    const rates: any = {
      EUR: { BGN: 1.95583, USD: 1.07 },
      BGN: { EUR: 0.51129, USD: 0.55 },
      USD: { EUR: 0.93, BGN: 1.79 }
    };

    const list = this.balances();

    const fromAcc = list.find(b => b.currency === this.exchange.from)!;
    const toAcc = list.find(b => b.currency === this.exchange.to)!;

    const result = this.exchange.amount * rates[this.exchange.from][this.exchange.to];

    fromAcc.amount -= this.exchange.amount;
    toAcc.amount += result;

    this.balances.set([...list]);

    this.transactions.set([
      {
        title: `Обмяна ${this.exchange.from} → ${this.exchange.to}`,
        date: new Date().toLocaleDateString('bg-BG'),
        amount: 0
      },
      ...this.transactions()
    ]);

    this.exchange = { from: 'EUR', to: 'BGN', amount: 0 };
    this.closeModal();
  }

  // -----------------------------------------------------
  // DEPOSIT CREATION
  // -----------------------------------------------------
  newDeposit = { amount: 0, months: 1 };

  confirmDeposit() {
    if (this.newDeposit.amount <= 0 || this.newDeposit.months <= 0) return;

    const list = this.balances();
    list[0].amount -= this.newDeposit.amount;
    this.balances.set([...list]);

    const deposit: Deposit = {
      amount: this.newDeposit.amount,
      months: this.newDeposit.months,
      interest: 2.8,
      created: new Date().toLocaleDateString('bg-BG')
    };

    this.deposits.set([deposit, ...this.deposits()]);

    this.transactions.set([
      {
        title: `Нов депозит (${deposit.months} месеца)`,
        date: deposit.created,
        amount: -deposit.amount
      },
      ...this.transactions()
    ]);

    this.newDeposit = { amount: 0, months: 1 };
    this.closeModal();
  }

  // -----------------------------------------------------
  // SAVINGS GOAL
  // -----------------------------------------------------
  newGoal = { title: '', amount: 0 };

  confirmGoal() {
    if (!this.newGoal.title || this.newGoal.amount <= 0) return;

    this.goals.set([
      { title: this.newGoal.title, target: this.newGoal.amount, current: 0 },
      ...this.goals()
    ]);

    this.newGoal = { title: '', amount: 0 };
    this.closeModal();
  }

  // -----------------------------------------------------
  // ALWAYS-VISIBLE CURRENCY CALCULATOR
  // -----------------------------------------------------
  calc = {
    from: 'EUR',
    to: 'BGN',
    amount: 0,
    result: 0
  };

  rates: any = {
    EUR: { BGN: 1.95583, USD: 1.07 },
    BGN: { EUR: 0.51129, USD: 0.55 },
    USD: { EUR: 0.93, BGN: 1.79 }
  };

  // Function that updates automatically
  updateCalc() {
    if (this.calc.amount <= 0) {
      this.calc.result = 0;
      return;
    }

    this.calc.result =
      this.calc.amount * this.rates[this.calc.from][this.calc.to];
  }

  goalAdd = { title: '', amount: 0 };

  confirmGoalAdd() {
    if (!this.goalAdd.title || this.goalAdd.amount <= 0) return;

    const list = this.goals().map(g => {
      if (g.title === this.goalAdd.title) {
        return { ...g, current: g.current + this.goalAdd.amount };
      }
      return g;
    });

    this.goals.set(list);

    this.transactions.set([
      {
        title: `Добавено към цел: ${this.goalAdd.title}`,
        date: new Date().toLocaleDateString('bg-BG'),
        amount: -this.goalAdd.amount
      },
      ...this.transactions()
    ]);

    const balances = this.balances();
    balances[0].amount -= this.goalAdd.amount;
    this.balances.set([...balances]);

    this.goalAdd = { title: '', amount: 0 };
    this.closeModal();
  }

  bill = { service: 'A1', amount: 0 };

  confirmBill() {
    if (this.bill.amount <= 0) return;

    const list = this.balances();
    list[0].amount -= this.bill.amount;
    this.balances.set([...list]);

    this.transactions.set([
      {
        title: `Платена сметка (${this.bill.service})`,
        date: new Date().toLocaleDateString('bg-BG'),
        amount: -this.bill.amount
      },
      ...this.transactions()
    ]);

    this.bill = { service: 'A1', amount: 0 };
    this.closeModal();
  }

  async generateStatementPDF() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });

    this.addCustomFont(doc);
    doc.setFont('Roboto');

    // Load logo as Blob
    const blob = await firstValueFrom(
      this.http.get('assets/utb-print-logo.png', { responseType: 'blob' })
    );

    const logoBase64 = await new Promise<string>(resolve => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });

    // --- LOAD IMAGE TO READ REAL SIZE ---
    const img = await new Promise<HTMLImageElement>(resolve => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.src = logoBase64;
    });

    // REAL proportions
    const realW = img.width;
    const realH = img.height;

    // Max width allowed on PDF
    const maxW = 75; // choose how big it may appear
    const scale = maxW / realW;

    const logoW = realW * scale;
    const logoH = realH * scale;

    const marginLeft = 40;
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 40;

    // --- DRAW LOGO with real proportions ---
    doc.addImage(logoBase64, 'PNG', marginLeft, y, logoW, logoH);

    // --- BANK INFO (right side) ---
    const rightX = pageWidth - 40;

    doc.setFontSize(12);
    doc.text('УТБ „Кредит Корпорейшън Банк“ АД', rightX, y + 5, { align: 'right' });
    doc.text('бул. „Витоша“ 91, 1408 София', rightX, y + 22, { align: 'right' });
    doc.text('Mail: unicredit99@abv.bg', rightX, y + 39, { align: 'right' });
    doc.text('Тел: 02 915 79 31', rightX, y + 56, { align: 'right' });

    // Move below the logo
    y += logoH + 35;

    // --- TITLE ---
    doc.setFontSize(18);
    doc.text('БАНКОВО ИЗВЛЕЧЕНИЕ', marginLeft, y);

    y += 15;
    doc.setDrawColor(87, 9, 31);
    doc.setLineWidth(2);
    doc.line(marginLeft, y, pageWidth - marginLeft, y);

    y += 30;

    // --- CLIENT INFO ---
    doc.setFontSize(13);
    doc.text(`Клиент: ${this.user.name}`, marginLeft, y); y += 18;
    doc.text(`IBAN: ${this.user.iban}`, marginLeft, y); y += 18;
    doc.text(`Клиент №: ${this.user.client}`, marginLeft, y); y += 18;
    doc.text(`Дата: ${new Date().toLocaleDateString('bg-BG')}`, marginLeft, y);

    y += 32;

    doc.setFontSize(15);
    doc.setTextColor(87, 9, 31);
    doc.text('Последни операции:', marginLeft, y);
    doc.setTextColor(0, 0, 0);

    y += 22;

    // --- TABLE HEADER ---
    doc.setFontSize(12);
    doc.setFillColor(240, 240, 240);
    doc.rect(marginLeft, y, pageWidth - 80, 24, 'F');

    doc.text('Дата', marginLeft + 10, y + 16);
    doc.text('Описание', marginLeft + 120, y + 16);
    doc.text('Сума', pageWidth - 120, y + 16);

    y += 30;
    doc.setFontSize(11);

    // --- TABLE ROWS ---
    this.transactions().forEach(t => {
      if (y > 780) {
        doc.addPage();
        doc.setFont('Roboto');
        y = 40;
      }

      doc.rect(marginLeft, y, pageWidth - 80, 24);

      doc.text(t.date, marginLeft + 10, y + 16);
      doc.text(t.title, marginLeft + 120, y + 16);

      const amt = `${t.amount > 0 ? '+' : ''}${t.amount} EUR`;
      doc.text(amt, pageWidth - 120, y + 16);

      y += 28;
    });

    // --- FOOTER: Page numbers ---
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      doc.setFontSize(10);
      doc.text(`Страница ${p} от ${pages}`, pageWidth / 2, 820, { align: 'center' });
    }

    doc.save('statement.pdf');
  }

  private addCustomFont(doc: jsPDF): void {
    doc.addFileToVFS('Roboto-normal.ttf', CUSTOM_FONT);
    doc.addFont('Roboto-normal.ttf', 'Roboto', 'normal');
  }

}