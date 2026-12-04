import type { StepperSelectionEvent } from '@angular/cdk/stepper';
import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { email, form, FormField, required } from '@angular/forms/signals';
import {
  DsyStepper as LegacyStepper,
  DsyStepperStep as LegacyStepperStep,
} from '@ngx-daisy/cdk/stepper';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/steps';

@Component({
  imports: [DsyStepper, DsyStepperStep, FormField],
  template: `
    <dsy-steps
      #stepper="dsyStepper"
      [linear]="linear()"
      [orientation]="orientation()"
      [(selectedIndex)]="index"
      (selectionChange)="selections.push($event)"
    >
      <dsy-step
        label="Workspace"
        [stepControl]="useReactiveControl() ? reactiveWorkspace : fields.workspace"
        [editable]="workspaceEditable()"
        (interacted)="fields.workspace().markAsTouched()"
      >
        <input aria-label="Workspace name" [formField]="fields.workspace" />
        <button type="button" (click)="stepper.next()">Next to contact</button>
      </dsy-step>
      <dsy-step label="Contact" [stepControl]="fields.contact" [optional]="contactOptional()">
        <input aria-label="Contact email" type="email" [formField]="fields.contact" />
        <button type="button" (click)="stepper.previous()">Back to workspace</button>
        <button type="button" (click)="stepper.next()">Next to review</button>
      </dsy-step>
      <dsy-step label="Review">
        <p>{{ details().workspace }} / {{ details().contact }}</p>
        <button type="button" (click)="stepper.reset()">Reset setup</button>
      </dsy-step>
    </dsy-steps>
  `,
})
class StepperHost {
  readonly linear = signal(true);
  readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
  readonly contactOptional = signal(false);
  readonly workspaceEditable = signal(true);
  readonly index = signal(0);
  readonly selections: StepperSelectionEvent[] = [];
  readonly details = signal({ workspace: '', contact: '' });
  readonly fields = form(this.details, (path) => {
    required(path.workspace);
    required(path.contact);
    email(path.contact);
  });
  readonly useReactiveControl = signal(false);
  readonly reactiveWorkspace = new FormControl('Atlas', { nonNullable: true });
}

@Component({
  imports: [DsyStepper],
  template: `<dsy-steps (selectionChange)="selections.push($event)" />`,
})
class EmptyStepperHost {
  readonly stepper = viewChild.required(DsyStepper);
  readonly selections: StepperSelectionEvent[] = [];
}

@Component({
  imports: [LegacyStepper, LegacyStepperStep],
  template: `
    <dsy-stepper #setup="dsyStepper">
      <dsy-stepper-step label="Start">
        <button type="button" (click)="setup.next()">Next</button>
      </dsy-stepper-step>
      <dsy-stepper-step label="Review">Review your setup</dsy-stepper-step>
    </dsy-stepper>
  `,
})
class LegacyStepperHost {}

async function renderStepper() {
  const fixture = TestBed.createComponent(StepperHost);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const headers = [...root.querySelectorAll<HTMLButtonElement>('button[role="tab"]')];
  const panels = headers.map((header) =>
    document.getElementById(header.getAttribute('aria-controls') ?? '')!,
  );
  const button = (label: string) =>
    [...root.querySelectorAll<HTMLButtonElement>('button')].find(
      (candidate) => candidate.textContent.trim() === label,
    )!;
  return {
    fixture,
    host: fixture.componentInstance,
    root,
    headers,
    panels,
    button,
    workspace: root.querySelector<HTMLInputElement>('[aria-label="Workspace name"]')!,
    contact: root.querySelector<HTMLInputElement>('[aria-label="Contact email"]')!,
  };
}

function enter(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function press(target: HTMLElement, key: string, keyCode: number): boolean {
  return target.dispatchEvent(
    new KeyboardEvent('keydown', { key, keyCode, bubbles: true, cancelable: true }),
  );
}

describe('DsyStepper', () => {
  it('supports the existing selectors and import as the same interactive components', async () => {
    expect(LegacyStepper).toBe(DsyStepper);
    expect(LegacyStepperStep).toBe(DsyStepperStep);
    const fixture = TestBed.createComponent(LegacyStepperHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;

    root.querySelector<HTMLButtonElement>('button:not([role])')!.click();
    await fixture.whenStable();

    expect(root.querySelector('[role="tabpanel"]:not([hidden])')?.textContent?.trim()).toBe(
      'Review your setup',
    );
  });

  it('links headers to panels and hides and isolates inactive panels', async () => {
    const { root, headers, panels } = await renderStepper();
    expect(root.querySelectorAll('[role="tablist"]')).toHaveLength(1);
    expect(headers.map((header) => header.textContent.trim())).toEqual([
      'Workspace',
      'Contact',
      'Review',
    ]);
    expect(headers.map((header) => header.tabIndex)).toEqual([0, -1, -1]);
    expect(headers.map((header) => header.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(new Set(panels.map((panel) => panel.id)).size).toBe(3);
    for (const [index, panel] of panels.entries()) {
      expect(panel.getAttribute('role')).toBe('tabpanel');
      expect(panel.getAttribute('aria-labelledby')).toBe(headers[index].id);
      expect(panel.hidden).toBe(index !== 0);
      expect(panel.hasAttribute('inert')).toBe(index !== 0);
    }
  });

  it('gates linear navigation with Signal Forms and keeps edits when going back', async () => {
    const { fixture, host, button, workspace, contact, panels } = await renderStepper();
    button('Next to contact').click();
    await fixture.whenStable();
    expect(host.index()).toBe(0);
    expect(host.fields.workspace().touched()).toBe(true);
    expect(host.selections).toEqual([]);

    enter(workspace, 'Atlas');
    await fixture.whenStable();
    button('Next to contact').click();
    await fixture.whenStable();
    expect(host.index()).toBe(1);
    expect(panels[0].hidden).toBe(true);
    expect(panels[1].hidden).toBe(false);

    enter(contact, 'incomplete');
    await fixture.whenStable();
    button('Next to review').click();
    await fixture.whenStable();
    expect(host.index()).toBe(1);

    enter(contact, 'admin@example.com');
    await fixture.whenStable();
    button('Back to workspace').click();
    await fixture.whenStable();
    expect(host.index()).toBe(0);
    expect(workspace.value).toBe('Atlas');
    expect(contact.value).toBe('admin@example.com');

    button('Next to contact').click();
    await fixture.whenStable();
    button('Next to review').click();
    await fixture.whenStable();
    expect(host.index()).toBe(2);
    expect(panels[2].textContent).toContain('Atlas / admin@example.com');
    expect(
      host.selections.map(({ selectedIndex, previouslySelectedIndex }) => [
        previouslySelectedIndex,
        selectedIndex,
      ]),
    ).toEqual([
      [0, 1],
      [1, 0],
      [0, 1],
      [1, 2],
    ]);

    button('Reset setup').click();
    await fixture.whenStable();
    expect(host.index()).toBe(0);
    expect(panels[0].hidden).toBe(false);
    expect(host.fields.workspace().touched()).toBe(false);
  });

  it('blocks advancing while the Reactive Forms step control is pending', async () => {
    const { fixture, host, button } = await renderStepper();
    host.useReactiveControl.set(true);
    host.reactiveWorkspace.markAsPending();
    await fixture.whenStable();
    button('Next to contact').click();
    await fixture.whenStable();
    expect(host.index()).toBe(0);
    expect(host.selections).toEqual([]);

    host.reactiveWorkspace.updateValueAndValidity();
    button('Next to contact').click();
    await fixture.whenStable();
    expect(host.index()).toBe(1);
    expect(host.selections.map((event) => event.selectedIndex)).toEqual([1]);
  });

  it('can skip an optional step and enforces the editable setting when returning', async () => {
    const { fixture, host, button, workspace, headers } = await renderStepper();
    host.contactOptional.set(true);
    host.workspaceEditable.set(false);
    enter(workspace, 'Atlas');
    await fixture.whenStable();
    button('Next to contact').click();
    await fixture.whenStable();
    expect(host.index()).toBe(1);
    expect(host.fields.contact().invalid()).toBe(true);

    button('Next to review').click();
    await fixture.whenStable();
    expect(host.index()).toBe(2);
    headers[0].click();
    await fixture.whenStable();
    expect(host.index()).toBe(2);
    expect(host.selections.map((event) => event.selectedIndex)).toEqual([1, 2]);
  });

  it('moves header focus with arrows and leaves activation to the native button', async () => {
    const { fixture, host, headers, panels } = await renderStepper();
    host.linear.set(false);
    await fixture.whenStable();
    headers[0].focus();
    press(headers[0], 'ArrowRight', 39);
    await fixture.whenStable();
    expect(document.activeElement).toBe(headers[1]);
    expect(host.index()).toBe(0);

    expect(press(headers[1], 'Enter', 13)).toBe(true);
    expect(host.selections).toEqual([]);
    headers[1].click();
    await fixture.whenStable();
    expect(host.index()).toBe(1);
    expect(host.selections.map((event) => event.selectedIndex)).toEqual([1]);
    expect(headers[1].getAttribute('aria-selected')).toBe('true');
    expect(panels[0].hidden).toBe(true);
    expect(panels[1].hidden).toBe(false);

    host.orientation.set('vertical');
    await fixture.whenStable();
    press(headers[1], 'ArrowDown', 40);
    await fixture.whenStable();
    expect(document.activeElement).toBe(headers[2]);
    expect(host.index()).toBe(1);
  });

  it('does not navigate or emit selection with no projected steps', async () => {
    const fixture = TestBed.createComponent(EmptyStepperHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const stepper = host.stepper();

    stepper.next();
    stepper.previous();
    stepper.reset();
    await fixture.whenStable();

    expect(stepper.selectedIndex).toBe(0);
    expect(host.selections).toEqual([]);
  });
});
