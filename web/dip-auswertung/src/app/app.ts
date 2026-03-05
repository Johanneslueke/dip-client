import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { HeaderComponent } from "./components/layout/header.component";

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, HeaderComponent],
  templateUrl: './app.html',
  styles: `


  `,
})
export class App {}
