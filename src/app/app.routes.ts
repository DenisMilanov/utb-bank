import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { AboutComponent } from './pages/about/about.component';
import { ServicesComponent } from './pages/services/services.component';
import { TeamComponent } from './pages/team/team.component';
import { ContactsComponent } from './pages/contacts/contacts.component';
import { SnimkiComponent } from './pages/snimki/snimki.component';
import { DemoComponent } from './pages/demo/demo.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Начало - Кредит Корпорейшън Банк' },
  { path: 'za-nas', component: AboutComponent, title: 'За нас - Кредит Корпорейшън Банк' },
  { path: 'uslugi', component: ServicesComponent, title: 'Услуги - Кредит Корпорейшън Банк' },
  { path: 'ekip', component: TeamComponent, title: 'Екип - Кредит Корпорейшън Банк' },
  { path: 'kontakti', component: ContactsComponent, title: 'Контакти - Кредит Корпорейшън Банк' },
  { path: 'snimki', component: SnimkiComponent, title: 'Снимки - Кредит Корпорейшън Банк' },
  { path: 'demo', component: DemoComponent, title: 'Демо - Кредит Корпорейшън Банк' },
  { path: '**', redirectTo: '' }
];