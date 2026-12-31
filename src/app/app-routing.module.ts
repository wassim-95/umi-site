import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { AboutComponent } from './pages/about/about.component';
import { ContactComponent } from './pages/contact/contact.component'; 
import { ServicesComponent } from './pages/services/services.component';

const routes: Routes = [
  { path: '', component: HomeComponent, title: 'UMI Sfax – Réseaux, vidéosurveillance et contrôle d’accès' },
  { path: 'services', component: ServicesComponent, title: 'Nos services réseaux et sécurité – UMI Sfax' },
  { path: 'a-propos', component: AboutComponent, title: 'À propos – UMI Sfax' },
  { path: 'contact', component: ContactComponent, title: 'Contact et devis – UMI Sfax' },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
