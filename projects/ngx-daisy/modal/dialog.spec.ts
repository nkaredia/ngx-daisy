import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  InjectionToken,
  ViewContainerRef,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideDaisyUI } from '@ngx-daisy/cdk/config';
import { DsyDialog, DsyModalClose, injectDsyDialogRef } from '@ngx-daisy/cdk/modal';
import { firstValueFrom, type Observable } from 'rxjs';
import { expectTypeOf } from 'vitest';

interface EditProjectData {
  projectId: number;
  title: string;
  onDestroy?: () => void;
}

interface EditProjectResult {
  projectId: number;
  saved: boolean;
}

const project = { projectId: 15, title: 'Billing dashboard' };
const saved = { projectId: project.projectId, saved: true };
const PROJECT_SCOPE = new InjectionToken<string>('Project scope');

@Component({
  imports: [DsyModalClose],
  template: `
    <h2>Edit {{ dialog.data.title }}</h2>
    <p>{{ projectScope }}</p>
    <button type="button" data-save-project (click)="save()">Save project</button>
    <button type="button" data-cancel-project dsyModalClose>Cancel</button>
    <button type="button" data-legacy-cancel dsyModalClose="cancel">Discard</button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class EditProjectDialog {
  readonly dialog = injectDsyDialogRef<EditProjectData, EditProjectResult>();
  protected readonly projectScope = inject(PROJECT_SCOPE, { optional: true });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.dialog.data.onDestroy?.());
  }

  protected save(): void {
    this.dialog.close({ projectId: this.dialog.data.projectId, saved: true });
  }
}

@Component({
  template: '<button type="button">Edit project</button>',
  providers: [{ provide: PROJECT_SCOPE, useValue: 'Project workspace' }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class DialogOwner {
  readonly viewContainerRef = inject(ViewContainerRef);
}

@Component({
  template: '<p>Already confirmed.</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class ImmediatelyClosedDialog {
  readonly dialog = injectDsyDialogRef<EditProjectData, EditProjectResult>();

  constructor() {
    this.dialog.close({ projectId: this.dialog.data.projectId, saved: true });
  }
}

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class FailingDialog {
  readonly dialog = injectDsyDialogRef<EditProjectData, EditProjectResult>();

  constructor() {
    throw new Error('Unable to create dialog content.');
  }
}

async function renderDialogOwner() {
  const fixture = TestBed.createComponent(DialogOwner);
  await fixture.whenStable();
  const owner = fixture.nativeElement as HTMLElement;
  const opener = owner.querySelector<HTMLButtonElement>('button')!;
  opener.focus();
  const service = TestBed.inject(DsyDialog);
  const config = { data: project, ariaLabel: 'Edit project', origin: opener };
  return { config, fixture, opener, owner, service };
}

function dialogPanel(label = 'Edit project'): HTMLElement | null {
  return document.querySelector(`[role="dialog"][aria-label="${label}"]`);
}

function pressEscape(): void {
  document.activeElement?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
  );
}

describe('DsyDialog', () => {
  it.each([
    { prefix: '', tailwindPrefix: '', buttonClass: 'btn' },
    { prefix: 'd-', tailwindPrefix: 'tw', buttonClass: 'tw:d-btn' },
  ])(
    'isolates the $buttonClass opener from buttons in the dialog',
    async ({ prefix, tailwindPrefix, buttonClass }) => {
      TestBed.configureTestingModule({ providers: [provideDaisyUI({ prefix, tailwindPrefix })] });
      const { config, fixture, opener, owner, service } = await renderDialogOwner();
      const color = `--${prefix}btn-color`;
      const rest = `--${prefix}btn-rest-fg`;
      owner.style.setProperty(rest, 'teal');
      opener.classList.add(buttonClass);
      opener.style.setProperty(color, 'blue');
      opener.style.setProperty(rest, 'purple');
      opener.style.setProperty('--color-primary', 'green');
      const ref = service.open(EditProjectDialog, config);
      await fixture.whenStable();
      const scope = dialogPanel()!.closest<HTMLElement>('dsy-dialog-host')!;
      expect(scope.style.getPropertyValue('--color-primary')).toBe('green');
      expect(scope.style.getPropertyValue(color)).toBe('');
      expect(scope.style.getPropertyValue(rest)).toBe('teal');
      ref.close();
      await fixture.whenStable();
    },
  );

  it('creates dialog content with typed data and delivers one result after disposal', async () => {
    const { config, fixture, opener, owner, service } = await renderDialogOwner();
    const onDestroy = vi.fn();
    const next = vi.fn();
    const complete = vi.fn();
    opener.style.setProperty('--color-base-100', 'rebeccapurple');
    opener.blur();
    const ref = service.open(EditProjectDialog, {
      ...config,
      data: { ...project, onDestroy },
      panelClass: 'project-dialog-panel',
      width: '56rem',
    });
    expectTypeOf(ref.data).toEqualTypeOf<EditProjectData>();
    expectTypeOf(ref.afterClosed()).toEqualTypeOf<Observable<EditProjectResult | undefined>>();
    expectTypeOf<Parameters<typeof ref.close>[0]>().toEqualTypeOf<EditProjectResult | undefined>();
    await fixture.whenStable();

    const panel = dialogPanel()!;
    ref.afterClosed().subscribe({
      next: (result) => next(result, panel.isConnected, onDestroy.mock.calls.length),
      complete,
    });
    const save = panel.querySelector<HTMLButtonElement>('button[data-save-project]')!;
    expect(panel.textContent).toContain('Edit Billing dashboard');
    expect(panel.getAttribute('aria-modal')).toBe('true');
    expect(panel.classList.contains('project-dialog-panel')).toBe(true);
    expect(panel.style.width).toBe('56rem');
    expect(panel.classList.contains('dsy-modal-sized')).toBe(true);
    expect(owner.contains(panel)).toBe(false);
    expect(owner.closest('[inert]')).not.toBeNull();
    expect(getComputedStyle(panel).getPropertyValue('--color-base-100')).toBe('rebeccapurple');
    expect(panel.contains(document.activeElement)).toBe(true);

    save.click();
    await fixture.whenStable();
    expect(await firstValueFrom(ref.afterClosed())).toEqual(saved);
    ref.close({ ...saved, saved: false });

    expect(next).toHaveBeenCalledExactlyOnceWith(saved, false, 1);
    expect(complete).toHaveBeenCalledOnce();
    expect(onDestroy).toHaveBeenCalledOnce();
    expect(panel.isConnected).toBe(false);
    expect(owner.closest('[inert]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it.each([
    ['Escape', null],
    ['backdrop', '.dsy-modal-backdrop'],
    ['bare modal close button', '[data-cancel-project]'],
    ['modal close button with an untyped value', '[data-legacy-cancel]'],
  ])('closes with no result via %s', async (_action, closeSelector) => {
    const { config, fixture, opener, service } = await renderDialogOwner();
    const ref = service.open(EditProjectDialog, config);
    await fixture.whenStable();
    const panel = dialogPanel()!;

    if (closeSelector) {
      panel.closest('dsy-modal')!.querySelector<HTMLButtonElement>(closeSelector)!.click();
    } else pressEscape();
    await fixture.whenStable();

    expect(await firstValueFrom(ref.afterClosed())).toBeUndefined();
    expect(panel.isConnected).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  it('keeps Escape and focus restoration working after the focused control is removed', async () => {
    const { config, fixture, opener, service } = await renderDialogOwner();
    service.open(EditProjectDialog, config);
    await fixture.whenStable();
    const panel = dialogPanel()!;
    const cancel = panel.querySelector<HTMLButtonElement>('[data-cancel-project]')!;
    expect(panel.classList.contains('dsy-modal-sized')).toBe(false);
    cancel.focus();
    cancel.remove();
    await Promise.resolve();
    expect(document.activeElement).toBe(panel);
    pressEscape();
    await fixture.whenStable();
    expect(panel.isConnected).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  it('honors disableClose for Escape and backdrop while allowing explicit close', async () => {
    const { config, fixture, service } = await renderDialogOwner();
    const ref = service.open(EditProjectDialog, { ...config, disableClose: true });
    const next = vi.fn();
    ref.afterClosed().subscribe(next);
    await fixture.whenStable();

    const panel = dialogPanel()!;
    const backdrop = panel
      .closest('dsy-modal')!
      .querySelector<HTMLButtonElement>('.dsy-modal-backdrop')!;
    expect(backdrop.disabled).toBe(true);
    pressEscape();
    backdrop.click();
    await fixture.whenStable();
    expect(dialogPanel()).toBe(panel);
    expect(next).not.toHaveBeenCalled();

    ref.close(saved);
    await fixture.whenStable();
    expect(await firstValueFrom(ref.afterClosed())).toEqual(saved);
    expect(next).toHaveBeenCalledExactlyOnceWith(saved);
  });

  it('closes the top dialog first and restores each opener in sequence', async () => {
    const { config, fixture, opener, service } = await renderDialogOwner();
    const parent = service.open(EditProjectDialog, config);
    await fixture.whenStable();
    const parentPanel = dialogPanel()!;
    const parentButton = parentPanel.querySelector<HTMLButtonElement>('button[data-save-project]')!;
    parentButton.focus();

    const child = service.open(EditProjectDialog, {
      data: config.data,
      ariaLabel: 'Confirm edit',
    });
    const childResult = firstValueFrom(child.afterClosed());
    await fixture.whenStable();
    const childPanel = dialogPanel('Confirm edit')!;
    expect(childPanel.contains(document.activeElement)).toBe(true);
    expect(parentPanel.closest('[inert]')).not.toBeNull();

    pressEscape();
    await fixture.whenStable();
    expect(await childResult).toBeUndefined();
    expect(childPanel.isConnected).toBe(false);
    expect(dialogPanel()).toBe(parentPanel);
    expect(parentPanel.closest('[inert]')).toBeNull();
    expect(document.activeElement).toBe(parentButton);

    pressEscape();
    await fixture.whenStable();
    expect(await firstValueFrom(parent.afterClosed())).toBeUndefined();
    expect(parentPanel.isConnected).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  it('uses the caller’s provider scope and disposes the dialog with its owner', async () => {
    const { config, fixture, service } = await renderDialogOwner();
    const onDestroy = vi.fn();
    const ref = service.open(EditProjectDialog, {
      ...config,
      data: { ...project, onDestroy },
      viewContainerRef: fixture.componentInstance.viewContainerRef,
    });
    const result = firstValueFrom(ref.afterClosed());
    await fixture.whenStable();
    const panel = dialogPanel()!;
    expect(panel.textContent).toContain('Project workspace');

    fixture.destroy();

    expect(await result).toBeUndefined();
    expect(panel.isConnected).toBe(false);
    expect(onDestroy).toHaveBeenCalledOnce();
  });

  it('keeps the first result when closed before the first render', async () => {
    const { config, fixture, opener, service } = await renderDialogOwner();
    const originalElements = Array.from(document.body.children);
    const ref = service.open(EditProjectDialog, config);
    ref.close(saved);
    ref.close({ ...saved, saved: false });
    await fixture.whenStable();

    expect(await firstValueFrom(ref.afterClosed())).toEqual(saved);
    expect(Array.from(document.body.children)).toEqual(originalElements);
    expect(document.activeElement).toBe(opener);
  });

  it('accepts a result from the content constructor', async () => {
    const { config, fixture, opener, service } = await renderDialogOwner();
    const originalElements = Array.from(document.body.children);
    const ref = service.open(ImmediatelyClosedDialog, config);
    await fixture.whenStable();

    expect(await firstValueFrom(ref.afterClosed())).toEqual(saved);
    expect(Array.from(document.body.children)).toEqual(originalElements);
    expect(document.activeElement).toBe(opener);
  });

  it('cleans up a failed dialog without isolating the rest of the application', async () => {
    const { config, fixture, opener, owner, service } = await renderDialogOwner();
    const originalElements = Array.from(document.body.children);
    expect(() => service.open(FailingDialog, config)).toThrow('Unable to create dialog content.');
    await fixture.whenStable();

    expect(Array.from(document.body.children)).toEqual(originalElements);
    expect(owner.closest('[inert]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });
});
