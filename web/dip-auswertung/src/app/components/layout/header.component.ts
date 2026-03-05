import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";

@Component({
  selector: "app-header",
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <div class="container">
        <a routerLink="/" class="logo">
          <!-- <img src="/assets/bundestag-logo.svg" alt="Bundestag" /> -->
          <span>DIP Analyse</span>
        </a>

        <nav class="nav">
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
          >
            Übersicht
          </a>
          <a routerLink="/gesetzgebung" routerLinkActive="active">
            Gesetzgebung
          </a>
          <a routerLink="/aktivitaeten" routerLinkActive="active">
            Aktivitäten
          </a>
          <a routerLink="/vorgaenge" routerLinkActive="active"> Vorgänge </a>
          <a routerLink="/dokumentation/index" routerLinkActive="active"> Dokumentation </a>
        </nav>
      </div>
    </header>
  `,
  styles: [
    `
      .header {
        background: #fff;
        border-bottom: 1px solid #e5e5e5;
        padding: 1rem 0;
        position: sticky;
        top: 0;
        z-index: 1000;
        width: 100vw;
      }

      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 1rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 1.25rem;
        font-weight: bold;
        color: #000;
        text-decoration: none;
      }

      .nav {
        display: flex;
        gap: 2rem;
      }

      .nav a {
        color: #666;
        text-decoration: none;
        transition: color 0.2s;
      }

      .nav a:hover {
        color: #000;
      }

      .nav a.active {
        color: #000;
        font-weight: 600;
        border-bottom: 2px solid #000;
      }
    `,
  ],
})
export class HeaderComponent { }