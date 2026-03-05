import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { injectContentFiles } from '@analogjs/content';
import { DocumentationAttributes } from '../pages/dokumentation/[slug].page';

interface DocLink {
    slug: string;
    title: string;
    order: number;
}

@Component({
    selector: 'app-docs-navigation',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive],
    template: `
    <nav class="docs-nav">
      <h2 class="docs-nav-title">Dokumentation</h2>
      <ul class="docs-nav-list">
        @let docLinks = post$;
        @for (doc of docLinks; track doc.slug) {
          <li class="docs-nav-item">
            <a 
              [routerLink]="['/dokumentation', doc.slug]"
              routerLinkActive="active"
              [class.active]="currentSlug === doc.slug"
              class="docs-nav-link">
              {{ doc?.attributes?.title }}
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
    styles: [`
    .docs-nav {
      position: sticky;
      top: 1rem;
    }

    .docs-nav-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: #1a1a1a;
    }

    .docs-nav-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .docs-nav-item {
      margin-bottom: 0.25rem;
    }

    .docs-nav-link {
      display: block;
      padding: 0.5rem 1rem;
      color: #4a5568;
      text-decoration: none;
      border-radius: 0.375rem;
      transition: all 0.2s;
      font-size: 0.95rem;
    }

    .docs-nav-link:hover {
      background-color: #f7fafc;
      color: #2d3748;
    }

    .docs-nav-link.active {
      background-color: #e6f2ff;
      color: #2563eb;
      font-weight: 500;
    }
  `]
})
export class DocsNavigationComponent {
    @Input() currentSlug: string = 'index';

    readonly post$ = injectContentFiles<DocumentationAttributes>(content => content.filename.includes('documentation')).sort((a, b) => a.attributes.order - b.attributes.order)

    // docLinks: DocLink[] = [
    //     { slug: 'index', title: 'Übersicht', order: 1 },
    //     { slug: 'datenmodell', title: 'Datenmodell', order: 2 },
    //     { slug: 'api', title: 'API Dokumentation', order: 3 },
    //     { slug: 'filter', title: 'Filter & Suche', order: 4 },
    //     { slug: 'statistiken', title: 'Statistiken erklärt', order: 5 },
    // ];
}
