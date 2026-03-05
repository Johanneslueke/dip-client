import { Component } from '@angular/core';

@Component({
    selector: 'app-test',
    standalone: true,
    template: `
    <div style="padding: 2rem;">
      <h1>Test Page</h1>
      <p>If you see this, routing works!</p>
    </div>
  `,
})
export default class TestPage { }
