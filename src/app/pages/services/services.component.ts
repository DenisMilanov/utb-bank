import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { servicesFL, servicesYL, ServiceItem } from '../../services/services.data';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './services.component.html',
  styleUrl: './services.component.scss'
})
export class ServicesComponent {

  servicesFL = servicesFL;
  servicesYL = servicesYL;

  selected = signal<ServiceItem | null>(null);

  openModal(item: ServiceItem) {
    this.selected.set(item);
  }

  closeModal() {
    this.selected.set(null);
  }
}