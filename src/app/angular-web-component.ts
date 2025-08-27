import {ApplicationRef, ComponentRef, createComponent, NgZone} from '@angular/core';
import {AppComponent} from './app.component';
import {createApplication} from '@angular/platform-browser';
import {provideRouter, withHashLocation} from '@angular/router';
import {routes} from './app.routes';
import {APP_BASE_HREF} from '@angular/common';

let appRefPromise: Promise<ApplicationRef> | null = null;
const ensureApp = () => (appRefPromise ??= createApplication({
  providers: [
    (globalThis as any).ngZone ? { provide: NgZone, useValue: (globalThis as any).ngZone }: [],
    provideRouter(routes, withHashLocation()),
    { provide: APP_BASE_HREF, useValue: '/mfe1' },
  ]
}));

export class AngularWebComponent extends HTMLElement {
  private componentRef: ComponentRef<AppComponent> | null = null;
  private host?: HTMLDivElement;

  async connectedCallback() {
    // create host and append to DOM
    this.host ??= document.createElement('div');
    if (!this.host.isConnected) this.appendChild(this.host);

    // create application
    const appRef = await ensureApp();

    // create component
    if (!this.componentRef) {
      this.componentRef = createComponent(AppComponent, {
        environmentInjector: appRef.injector,
        hostElement: this.host
      })
    }

    // run change detection
    appRef.attachView(this.componentRef.hostView);
    this.componentRef.changeDetectorRef.detectChanges();
  }

  // IMPORTANT: don't destroy here; route reuse temporarily disconnets us
  disconnectedCallback() {
    // no-op
  }

  // call this for real teardown
  dispose() {
    this.componentRef?.destroy();
    this.componentRef = null;
    this.host?.remove();
    this.host = undefined;
  }
}

if (!customElements.get('mfe4-root')) {
  customElements.define('mfe4-root', AngularWebComponent);
}
