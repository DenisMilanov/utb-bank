import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-snimki',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './snimki.component.html',
  styleUrl: './snimki.component.scss'
})
export class SnimkiComponent {

  // Load images from assets
  images = [
    'assets/images/snimki/IMG_4335.jpeg',
    'assets/images/snimki/IMG-21f9392b9caf3a2b07379bcedfd815ff-V.jpg',
    'assets/images/snimki/IMG-38ba64bcafd5289b5cd57301ea71fa4b-V.jpg',
    'assets/images/snimki/IMG_4340.jpeg',
    'assets/images/snimki/IMG_4342.jpeg',
    'assets/images/snimki/IMG_4337.jpeg',
    'assets/images/snimki/IMG-114c85e0374ba5fc1cf47bef0d0e2baa-V.jpg',
    'assets/images/snimki/IMG_4345.jpeg',
    'assets/images/snimki/IMG_4344.jpeg'
  ];

  selected = signal<string | null>(null);

  open(img: string) {
    this.selected.set(img);
  }

  close() {
    this.selected.set(null);
  }
}