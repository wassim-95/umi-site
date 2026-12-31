import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  readonly brands = [
    { name: 'Dell', file: 'dell.svg', height: 'h-14' },
    { name: 'HP', file: 'hp.svg', height: 'h-14' },
    { name: 'Lenovo', file: 'lenovo.svg', height: 'h-7' },
    { name: 'ASUS', file: 'asus.svg', height: 'h-6' },
    { name: 'GIGABYTE', file: 'gigabyte.svg', height: 'h-5' },
    { name: 'MSI', file: 'msi.svg', height: 'h-7' },
    { name: 'Epson', file: 'epson.svg', height: 'h-7' },
    { name: 'Dahua Technology', file: 'dahua.svg', height: 'h-10' },
    { name: 'Hikvision', file: 'hikvision.svg', height: 'h-5' },
    { name: 'ZKTeco', file: 'zkteco.png', height: 'h-7' },
  ];
}
