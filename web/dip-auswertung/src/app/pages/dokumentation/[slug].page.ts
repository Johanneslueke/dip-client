import { Component, ViewEncapsulation } from '@angular/core';
import { injectContent, MarkdownComponent, MarkdownRouteComponent } from '@analogjs/content';
import { AsyncPipe } from '@angular/common';
import { DocsNavigationComponent } from '../../components/docs-navigation.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { injectActivatedRoute } from '@analogjs/router';
import { map } from 'rxjs/operators';

export interface DocumentationAttributes {
    title: string;
    description?: string;
    order: number;
}

@Component({
    selector: 'app-dokumentation-page',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    imports: [AsyncPipe, DocsNavigationComponent, MarkdownComponent, MarkdownRouteComponent],
    template: `
    <div class="docs-container">
      <div class="docs-layout">
        <aside class="docs-sidebar">
          <app-docs-navigation [currentSlug]="slug()"></app-docs-navigation>
        </aside>
        
        <main class="docs-content">
        @if (post$ | async; as post) {
          <article class="markdown-content">
            <header class="docs-header">
              <!-- <h1>{{ post.attributes.title }}</h1> -->
              @if (post.attributes.description) {
                <p class="docs-description">{{ post.attributes.description }}</p>
              }
            </header>
            <analog-markdown [content]="post.content"></analog-markdown>
            <analog-markdown-route></analog-markdown-route>
          </article>
        } @else {
          <div class="loading">
            <p>Lade Dokumentation...</p>
          </div>
        }
        </main>
      </div>
    </div>
  `,
    styleUrl: './[slug].page.css',
})
export default class DokumentationSlugPageComponent {
    private route = injectActivatedRoute();

    readonly post$ = injectContent<DocumentationAttributes>({
        param: 'slug',
        subdirectory: 'documentation',
    });

    readonly slug = toSignal(
        this.route.paramMap.pipe(
            map(params => params.get('slug') || 'index')
        ),
        { initialValue: 'index' }
    );
}
