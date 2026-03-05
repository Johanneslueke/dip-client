import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { marked } from 'marked';

export interface DocContent {
    title: string;
    description?: string;
    order: number;
    html: string;
    raw: string;
}

@Injectable({
    providedIn: 'root'
})
export class DocumentationService {
    private http = inject(HttpClient);

    private parseFrontmatter(content: string): { attributes: any; markdown: string } {
        const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
        const match = content.match(frontmatterRegex);

        if (!match) {
            return { attributes: {}, markdown: content };
        }

        const [, frontmatter, markdown] = match;
        const attributes: any = {};

        frontmatter.split('\n').forEach(line => {
            const colonIndex = line.indexOf(':');
            if (colonIndex > -1) {
                const key = line.substring(0, colonIndex).trim();
                let value: any = line.substring(colonIndex + 1).trim();

                // Remove quotes
                if ((value.startsWith('"') && value.endsWith('"')) ||
                    (value.startsWith("'") && value.endsWith("'"))) {
                    value = value.slice(1, -1);
                }

                // Parse numbers
                if (!isNaN(Number(value))) {
                    value = Number(value);
                }

                attributes[key] = value;
            }
        });

        return { attributes, markdown };
    }

    getDocumentation(slug: string): Observable<DocContent> {
        return this.http.get(`/src/content/documentation/${slug}.md`, {
            responseType: 'text'
        }).pipe(
            map(content => {
                const { attributes, markdown } = this.parseFrontmatter(content);
                return {
                    title: attributes.title || 'Untitled',
                    description: attributes.description,
                    order: attributes.order || 0,
                    html: marked.parse(markdown) as string,
                    raw: markdown
                };
            }),
            catchError(error => {
                console.error('Error loading documentation:', error);
                return of({
                    title: 'Not Found',
                    description: 'The requested documentation page could not be found.',
                    order: 0,
                    html: '<p>Documentation not found.</p>',
                    raw: ''
                });
            })
        );
    }
}
